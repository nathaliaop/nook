import type { ReadingComprehensionQuestion } from "../graded-reading-types";

export const FR_CORE_COMPREHENSION: Record<string, ReadingComprehensionQuestion[][]> = {
  // =========================================================================
  // 1. Le chat des toits de Lyon (4 chapters × 2 questions)
  // =========================================================================
  "fr-book-chat-toits": [
    // Chapitre 1 : Le visiteur du crépuscule
    [
      {
        question: "Que fait le chat roux lors de ses visites quotidiennes à la tombée du soir ?",
        options: [
          "Il se faufile dans la cuisine pour chercher du lait tiède et des restes.",
          "Il s’installe près de sa tasse de thé à la menthe et dort jusqu’à minuit.",
          "Il reste sur le rebord pendant quinze minutes pour profiter de la douceur du soir, sans vouloir entrer.",
          "Il gratte à la vitre jusqu’à ce que Camille lui ouvre le couloir.",
        ],
        correctIndex: 2,
        explanation:
          "The passage notes « Il ne demande jamais à entrer. Il profite simplement de la chaleur du soir pendant un quart d’heure ».",
        explanationPt:
          "O texto diz « Il ne demande jamais à entrer. Il profite simplement de la chaleur du soir pendant un quart d’heure ».",
      },
      {
        question: "Pourquoi Camille ne bouge-t-elle pas du tout quand le chat apparaît pour la première fois ?",
        options: [
          "Elle ne veut pas lui faire peur afin qu’il reste sur le rebord de la fenêtre.",
          "Elle essaie de lire un nom effacé sur son ruban bleu.",
          "Elle a peur qu’il renverse sa tasse de thé près de la fenêtre ouverte.",
          "Elle ne sait pas s’il appartient à un voisin de l’étage inférieur.",
        ],
        correctIndex: 0,
        explanation:
          "Camille holds back so she will not scare him away: « Camille reste immobile pour ne pas l’effrayer ».",
        explanationPt:
          "Camille se contém para não espantá-lo: « Camille reste immobile pour ne pas l’effrayer ».",
      },
    ],
    // Chapitre 2 : Le petit mot plié
    [
      {
        question: "Qu’est-ce qui inquiète Camille tout au long du samedi avant le retour du chat ?",
        options: [
          "Elle regrette d’avoir indiqué à un inconnu l’étage où elle habite.",
          "Elle craint que le chat soit surpris par un orage près du marché.",
          "Elle pense que le propriétaire va garder le chat à l’intérieur après avoir lu son mot.",
          "Elle a peur d’avoir semblé trop curieuse ou que son billet plié soit tombé dans une gouttière.",
        ],
        correctIndex: 3,
        explanation:
          "The text states « Elle craint un peu d’avoir paru indiscrète, ou que le papier soit tombé dans une gouttière en chemin ».",
        explanationPt:
          "O texto relata « Elle craint un peu d’avoir paru indiscrète, ou que le papier soit tombé dans une gouttière en chemin ».",
      },
      {
        question: "Quel avertissement amusant « J. » ajoute-t-il dans sa réponse à l’encre verte ?",
        options: [
          "De ne pas détacher le ruban bleu de Safran, car c’est le seul collier qu’il accepte.",
          "De ne pas donner de fromage à Safran, car il ne dit pas la vérité sur son régime.",
          "De ne pas laisser les volets ouverts, car il adore entrer dans les cuisines.",
          "De ne pas l’appeler par son nom avant la fin de sa promenade du soir sur les toits.",
        ],
        correctIndex: 1,
        explanation:
          "The reply jokes directly: « Ne lui donnez pas de fromage, il ment sur son régime ».",
        explanationPt:
          "A resposta brinca diretamente: « Ne lui donnez pas de fromage, il ment sur son régime ».",
      },
    ],
    // Chapitre 3 : Correspondance sur les tuiles
    [
      {
        question: "Que confie Camille à « J. » au sujet de son récent déménagement à Lyon ?",
        options: [
          "Elle s’y est installée pour un travail d’illustratrice et éprouvait un peu de solitude.",
          "Elle est venue étudier l’architecture et dessiner la basilique de Fourvière.",
          "Elle compte rentrer chez elle dès la fin de son contrat temporaire en hiver.",
          "Elle a ouvert un petit atelier après avoir quitté un emploi dans un salon de thé d’une autre ville.",
        ],
        correctIndex: 0,
        explanation:
          "She admits she arrived « pour un nouveau poste d’illustratrice et qu’elle se sentait un peu seule dans cette grande ville ».",
        explanationPt:
          "Ela admite que chegou « pour un nouveau poste d’illustratrice et qu’elle se sentait un peu seule dans cette grande ville ».",
      },
      {
        question: "Comment « J. » propose-t-il à Camille de se rencontrer en personne ?",
        options: [
          "En lui envoyant un plan précis de l’escalier qui mène au balcon d’en face.",
          "En glissant des feuilles de thé à la cannelle avec la recette manuscrite du gâteau aux poires.",
          "En rédigeant une invitation officielle signée de son nom complet et de son numéro d’appartement.",
          "En dessinant une théière bien chaude avec deux tasses et en lui proposant de prendre le thé dimanche.",
        ],
        correctIndex: 3,
        explanation:
          "The thicker note shows « une théière fumante entourée de deux tasses » and asks « Et si nous quittions les toits pour un vrai thé ? »",
        explanationPt:
          "O papel mais grosso traz « une théière fumante entourée de deux tasses » e pergunta « Et si nous quittions les toits pour un vrai thé ? »",
      },
    ],
    // Chapitre 4 : Un thé au-dessus de la ville
    [
      {
        question: "Quel objet familier Camille remarque-t-elle déjà exposé chez Jeanne ?",
        options: [
          "Ses petits mots pliés, accrochés avec soin près d’une carte du Rhône à l’aquarelle.",
          "Son dessin de Safran au crayon bleu, appuyé contre une théière en céramique.",
          "Une photo encadrée de Safran posée près de la couronne de lavande séchée.",
          "Une pile de livres illustrés auxquels Camille avait participé avant son arrivée à Lyon.",
        ],
        correctIndex: 1,
        explanation:
          "Alongside Jeanne’s watercolors sits « le croquis au crayon bleu de Camille, déjà posé contre une théière en céramique ».",
        explanationPt:
          "Junto às aquarelas de Jeanne está « le croquis au crayon bleu de Camille, déjà posé contre une théière en céramique ».",
      },
      {
        question: "Que montre la scène finale à propos de la nouvelle vie de Camille à Lyon ?",
        options: [
          "Elle décide d’adopter elle aussi un chat des toits pour lui tenir compagnie.",
          "Elle espère que Jeanne lui apprendra à peindre des fleurs à l’aquarelle.",
          "Elle a enfin le sentiment d’être véritablement chez elle dans cette ville.",
          "Elle est soulagée que Safran n’ait plus à transporter de courrier sur les toits.",
        ],
        correctIndex: 2,
        explanation:
          "The story concludes: « Pour la première fois depuis son arrivée, Camille se sent vraiment chez elle à Lyon ».",
        explanationPt:
          "A história termina com: « Pour la première fois depuis son arrivée, Camille se sent vraiment chez elle à Lyon ».",
      },
    ],
  ],

  // =========================================================================
  // 2. La librairie du passage couvert (4 chapters × 2 questions)
  // =========================================================================
  "fr-book-libraire": [
    // Chapitre 1 : L’averse d’octobre
    [
      {
        question: "Pourquoi Léo entre-t-il dans ce passage couvert qu’il n’avait jamais remarqué auparavant ?",
        options: [
          "Un collègue lui a conseillé une librairie d’occasion cachée près d’un salon de thé.",
          "Il est surpris par une forte averse sans parapluie et cherche à s’abriter.",
          "Il souhaite prendre un raccourci plus calme loin des Grands Boulevards pour rentrer chez lui.",
          "Il est attiré par le son d’une clochette en laiton près de la vitrine d’un relieur.",
        ],
        correctIndex: 1,
        explanation:
          "Leaving work « Privé de parapluie et déjà trempé jusqu’aux épaules », Léo rushes beneath the passage’s arch.",
        explanationPt:
          "Ao sair do trabalho « Privé de parapluie et déjà trempé jusqu’aux épaules », Léo corre para debaixo do arco da galeria.",
      },
      {
        question: "Qu’est-ce qui captive tellement Léo qu’il en oublie l’orage dehors ?",
        options: [
          "Une longue discussion avec le libraire aux lunettes rondes sur d’anciens récits de voyage.",
          "Un recueil de poésie rare rangé tout en haut des étagères montant jusqu’au plafond.",
          "Le bruit doux de la pluie qui frappe la grande verrière du passage.",
          "Les petits cartons couleur crème dépassant de presque chaque livre et portant une phrase à l’encre bleue.",
        ],
        correctIndex: 3,
        explanation:
          "Léo reads « une mince fiche de papier crème » with « une unique phrase manuscrite à l’encre bleue », « oubliant totalement l’orage ».",
        explanationPt:
          "Léo lê « une mince fiche de papier crème » com « une unique phrase manuscrite à l’encre bleue », « oubliant totalement l’orage ».",
      },
    ],
    // Chapitre 2 : La phrase glissée entre deux pages
    [
      {
        question: "Pourquoi la fiche glissée dans le roman de poche usé laisse-t-elle Léo immobile ?",
        options: [
          "Elle évoque un vieil horloger des bords de Loire que sa famille connaissait autrefois.",
          "L’écriture bleue penchée lui rappelle celle d’un collègue de son bureau.",
          "Son message fait écho à son hésitation, depuis des mois, à abandonner son métier de comptable.",
          "Elle prévient les lecteurs qu’il ne faut pas attendre un chef-d’œuvre célèbre de ce livre abîmé.",
        ],
        correctIndex: 2,
        explanation:
          "The card speaks to someone who « hésite encore à changer de vie », and « depuis des mois, il songe à quitter son poste de comptable ».",
        explanationPt:
          "A ficha fala a quem « hésite encore à changer de vie », e « depuis des mois, il songe à quitter son poste de comptable ».",
      },
      {
        question: "Que révèle monsieur Vasseur lorsque Léo lui demande qui rédige ces mots ?",
        options: [
          "Il explique qu’il n’a plus la patience de le faire et laisse entendre qu’une complice fidèle s’en charge.",
          "Il avoue écrire une phrase pour chaque ouvrage en triant les livraisons du soir.",
          "Il précise que les clients habitués sont invités à glisser des marque-pages dans les romans d’occasion.",
          "Il affirme que l’ancien propriétaire de la boutique a laissé ces fiches dans le stock il y a longtemps.",
        ],
        correctIndex: 0,
        explanation:
          "Smiling into his beard, the bookseller says « Disons que la boutique a une complice très fidèle ».",
        explanationPt:
          "Sorrindo na barba, o livreiro diz « Disons que la boutique a une complice très fidèle ».",
      },
    ],
    // Chapitre 3 : Une réponse sur papier crème
    [
      {
        question: "Pourquoi Léo apporte-t-il à la librairie son recueil de nouvelles préféré sur les artisans de montagne ?",
        options: [
          "Il veut faire de la place dans sa bibliothèque avant de changer de métier.",
          "Monsieur Vasseur lui a demandé des livres d’occasion sur les savoir-faire traditionnels.",
          "Il espère l’échanger contre un autre roman du même auteur.",
          "Il souhaite rendre ce geste à son tour en y laissant une recommandation et un mot de remerciement.",
        ],
        correctIndex: 3,
        explanation:
          "After finishing the novel, « Léo éprouve le besoin de rendre la pareille » with his own slip and a P.S. of thanks.",
        explanationPt:
          "Depois de terminar o romance, « Léo éprouve le besoin de rendre la pareille » com sua própria ficha e um P.S. de agradecimento.",
      },
      {
        question: "Que voit Léo lorsqu’il jette un dernier regard à travers la vitrine embuée de la boutique ?",
        options: [
          "Monsieur Vasseur qui place son recueil donné en évidence dans la vitrine.",
          "Une jeune femme en manteau vert sapin qui parcourt sa fiche et se met à sourire.",
          "Un passant pressé qui achète le livre de nouvelles sans remarquer la carte.",
          "Un client qui rapporte le roman sur l’horloger avec un nouveau billet à l’intérieur.",
        ],
        correctIndex: 1,
        explanation:
          "Through the glass, the woman in a pine-green coat « saisit le recueil que Léo vient de déposer, lit la fiche… et éclate d’un sourire silencieux ».",
        explanationPt:
          "Pelo vidro, a jovem de casaco verde-pinheiro « saisit le recueil que Léo vient de déposer, lit la fiche… et éclate d’un sourire silencieux ».",
      },
    ],
    // Chapitre 4 : L’écriture à l’encre bleue
    [
      {
        question: "Qui est Clara et pourquoi glisse-t-elle des messages manuscrits dans les livres de la boutique ?",
        options: [
          "C’est la nièce de monsieur Vasseur, et elle lit les nouveautés pour orienter les lecteurs indécis.",
          "C’est une relieuse de la boutique voisine qui classe les éditions rares le samedi matin.",
          "C’est une habituée du salon de thé qui échange des résumés contre des romans d’occasion.",
          "C’est une éditrice qui recueille les avis des lecteurs pour une maison parisienne indépendante.",
        ],
        correctIndex: 0,
        explanation:
          "Clara explains she is « la nièce de Monsieur Vasseur » who reads arrivals « pour laisser une petite boussole aux lecteurs égarés ».",
        explanationPt:
          "Clara explica ser « la nièce de Monsieur Vasseur » e ler as novidades « pour laisser une petite boussole aux lecteurs égarés ».",
      },
      {
        question: "Quel geste concret prouve que Léo a commencé à concrétiser son envie de changer de voie ?",
        options: [
          "Il a quitté la comptabilité et proposé de tenir L’Encre Grise le samedi.",
          "Il a réservé un billet de train pour le week-end afin de visiter d’anciens ateliers d’horlogerie sur la Loire.",
          "Il s’est inscrit la veille à des cours du soir d’ébénisterie.",
          "Il a commencé à écrire à l’encre bleue des nouvelles sur les passages couverts parisiens.",
        ],
        correctIndex: 2,
        explanation:
          "Over tea, Léo tells Clara « qu’il s’est inscrit la veille à un atelier d’ébénisterie du soir ».",
        explanationPt:
          "Durante o chá, Léo conta a Clara « qu’il s’est inscrit la veille à un atelier d’ébénisterie du soir ».",
      },
    ],
  ],

  // =========================================================================
  // 3. Trois cartes postales de Bretagne (3 chapters × 2 questions)
  // =========================================================================
  "fr-book-lettres": [
    // Chapitre 1 : La boîte du grenier
    [
      {
        question: "Quel détail prouve que les trois cartes postales de juillet 1978 n’ont jamais été postées ?",
        options: [
          "Elles sont encore enfermées dans une enveloppe sans adresse attachée par une ficelle.",
          "Leur verso comporte des croquis au fusain à la place d’une adresse postale.",
          "Le nom du phare de la pointe du Grouin n’y a pas été inscrit.",
          "Il n’y a de timbre sur aucune des trois cartes.",
        ],
        correctIndex: 3,
        explanation:
          "The passage explicitly notes: « Aucune ne porte de timbre : elles n’ont jamais été envoyées ».",
        explanationPt:
          "O texto observa explicitamente: « Aucune ne porte de timbre : elles n’ont jamais été envoyées ».",
      },
      {
        question: "Selon la mère d’Inès, pourquoi Odette n’a-t-elle peut-être jamais envoyé ces cartes postales ?",
        options: [
          "Solène a quitté la maison du phare avant la fin de l’été.",
          "Odette a dû partir travailler à Rennes plus tôt que prévu et n’a sans doute plus osé les poster ensuite.",
          "Les deux amies ont perdu contact après qu’une violente tempête a interrompu le ferry.",
          "Odette a oublié l’endroit où elle avait caché la boîte à biscuits en fer dans le grenier.",
        ],
        correctIndex: 1,
        explanation:
          "Her mother says « Odette a dû partir travailler à Rennes beaucoup plus tôt que prévu. Elle n’a peut-être jamais osé envoyer ces mots après coup ».",
        explanationPt:
          "A mãe explica: « Odette a dû partir travailler à Rennes beaucoup plus tôt que prévu. Elle n’a peut-être jamais osé envoyer ces mots après coup ».",
      },
    ],
    // Chapitre 2 : Le sentier des douaniers
    [
      {
        question: "Quels deux lieux évoqués sur les deux premières cartes d’Odette Inès retrouve-t-elle sur le sentier ?",
        options: [
          "Une petite crique de galets avec un abri dans la roche et un banc de pierre au sommet d’une pointe.",
          "Un embarcadère en bois à marée basse et une ancienne maison des douanes en granit.",
          "Une baie de sable parsemée de bateaux blancs et une tour en ruine au-dessus des mouettes.",
          "Une digue de port abritée et une colline herbeuse près d’une chapelle de village.",
        ],
        correctIndex: 0,
        explanation:
          "Inès reaches « une anse étroite, bordée de galets lisses » with « l’abri naturel creusé dans la falaise », then « le banc de pierre » atop a headland.",
        explanationPt:
          "Inès chega a « une anse étroite, bordée de galets lisses » com « l’abri naturel creusé dans la falaise », e depois ao « banc de pierre » no alto do promontório.",
      },
      {
        question: "Quelle promesse solennelle Odette a-t-elle ajoutée sur la deuxième carte postale ?",
        options: [
          "D’envoyer ses dessins au fusain de la baie dès son installation à Rennes.",
          "De revenir chaque mois de juillet pour observer les tempêtes depuis la falaise.",
          "De revenir la retrouver un jour de vent fort si elle partait sans lui dire au revoir.",
          "Que Solène conserve la boîte en fer et le billet de ferry jusqu’à leurs retrouvailles.",
        ],
        correctIndex: 2,
        explanation:
          "Odette wrote: « Si je pars sans te dire au revoir, garde ce phare pour nous deux, je reviendrai te trouver un jour de grand vent ».",
        explanationPt:
          "Odette escreveu: « Si je pars sans te dire au revoir, garde ce phare pour nous deux, je reviendrai te trouver un jour de grand vent ».",
      },
    ],
    // Chapitre 3 : La maison au bout de la pointe
    [
      {
        question: "Comment Solène réagit-elle en reconnaissant l’écriture d’Odette sur les cartes postales ?",
        options: [
          "Elle rit doucement et explique qu’elle avait déjà eu des nouvelles d’Odette depuis Rennes.",
          "Elle hésite devant le portail, ne sachant pas si Inès est vraiment la petite-fille d’Odette.",
          "Elle reste sans voix sous le coup de l’émotion et avoue avoir longtemps cru qu’Odette l’avait oubliée.",
          "Elle s’excuse d’avoir repeint l’ancienne cale en bois près de la crique.",
        ],
        correctIndex: 2,
        explanation:
          "Solène « reste muette un long moment » and whispers « J’ai cru pendant des années qu’elle m’avait oubliée en partant à la ville ».",
        explanationPt:
          "Solène « reste muette un long moment » e sussurra « J’ai cru pendant des années qu’elle m’avait oubliée en partant à la ville ».",
      },
      {
        question: "Quelle conclusion paisible Inès tire-t-elle sur le chemin du retour au crépuscule ?",
        options: [
          "Même après quarante ans, les promesses faites par grand vent finissent toujours par atteindre leur but.",
          "Elle devrait fouiller à nouveau le grenier de sa grand-mère pour retrouver les réponses de Solène.",
          "Les traditions bretonnes comme le cidre tiède et le far aux pruneaux n’ont pas changé depuis 1978.",
          "Elle invitera Solène à Saint-Malo afin que sa mère entende les souvenirs du phare.",
        ],
        correctIndex: 0,
        explanation:
          "Inès thinks that « même quarante ans plus tard, les promesses d’un jour de grand vent finissent toujours par arriver à bon port ».",
        explanationPt:
          "Inès pensa que « même quarante ans plus tard, les promesses d’un jour de grand vent finissent toujours par arriver à bon port ».",
      },
    ],
  ],

  // =========================================================================
  // 4. Le matin à la boulangerie (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-boulangerie": [
    [
      {
        question: "Quel indice visuel laisse deviner que la première fournée de pain vient de sortir du four ?",
        options: [
          "Une ardoise sur le trottoir qui annonce des croissants et de la brioche chauds.",
          "Une fine couche de buée qui recouvre les vitres de la boulangerie.",
          "Une longue file d’habitués qui attendent dehors avant sept heures et quart.",
          "La boulangère qui ouvre les volets en bois pour laisser l’odeur gagner la place.",
        ],
        correctIndex: 1,
        explanation:
          "The narrator notices « Les vitres de la boulangerie sont couvertes d’un peu de buée, comme un signe discret que la première fournée vient tout juste de sortir du four ».",
        explanationPt:
          "O narrador nota que « Les vitres de la boulangerie sont couvertes d’un peu de buée, comme un signe discret que la première fournée vient tout juste de sortir du four ».",
      },
      {
        question: "Quel détail montre le mieux l’ambiance chaleureuse de quartier dans la boulangerie ?",
        options: [
          "Les voisins prennent leur temps autour d’un café près de la vitrine.",
          "Les clients dans la file discutent des nouvelles du quartier avant de payer.",
          "La boulangère met des viennoiseries de côté pour les habitués qui se réveillent tard.",
          "La boulangère connaît déjà par cœur ce que préfèrent presque tous ses clients.",
        ],
        correctIndex: 3,
        explanation:
          "The text highlights « la boulangère connaît les préférences de presque tout le monde », such as croissants for the third-floor neighbor and sliced brioche for Madame Leroy.",
        explanationPt:
          "O texto destaca que « la boulangère connaît les préférences de presque tout le monde », como os croissants do vizinho do terceiro andar e o brioche fatiado da senhora Leroy.",
      },
      {
        question: "Qu’arrive-t-il au quignon croustillant de la baguette sur le chemin du retour ?",
        options: [
          "Le narrateur le casse et le mange avant même d’arriver devant chez lui.",
          "Le narrateur le garde précieusement pour le tremper dans son café à la maison.",
          "Le narrateur le partage avec un voisin croisé au coin de la rue.",
          "Le narrateur le laisse bien emballé pour que la croûte reste dorée.",
        ],
        correctIndex: 0,
        explanation:
          "The narrator admits: « Avant même d’arriver devant ma porte, je casse doucement le quignon, ce petit bout croustillant qui ne survit jamais au trajet ».",
        explanationPt:
          "O narrador confessa: « Avant même d’arriver devant ma porte, je casse doucement le quignon, ce petit bout croustillant qui ne survit jamais au trajet ».",
      },
    ],
  ],

  // =========================================================================
  // 5. Le marché du samedi matin (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-marche": [
    [
      {
        question: "Quelle remarque amusée le narrateur fait-il à propos des courses au marché du samedi ?",
        options: [
          "Les commerçants écrivent les prix à la craie alors que les habitués lisent rarement les ardoises.",
          "La plupart des gens arrivent à huit heures mais attendent onze heures pour acheter du fromage.",
          "On arrive avec une toute petite liste, tout en sachant presque à coup sûr qu’on achètera deux fois plus.",
          "Tout le monde vient avec un panier en osier même si les vendeurs emballent tout dans du papier.",
        ],
        correctIndex: 2,
        explanation:
          "The opening notes you come with « une liste très courte, et la certitude presque absolue d’acheter deux fois plus que prévu ».",
        explanationPt:
          "A abertura comenta que se vai com « une liste très courte, et la certitude presque absolue d’acheter deux fois plus que prévu ».",
      },
      {
        question: "Que se passe-t-il chaque fois que le narrateur s’arrête devant le camion du fromager ?",
        options: [
          "Le fromager lui tend tout de suite une fine tranche de comté affiné dix-huit mois au bout de son couteau.",
          "Il lui conseille d’associer des pêches très sucrées avec du fromage de chèvre frais dans du papier ciré.",
          "Il emballe déjà son morceau habituel avant même de lui demander quel fromage il souhaite.",
          "Il propose aux passants de deviner l’âge du comté avant d’en goûter le parfum de noisette.",
        ],
        correctIndex: 0,
        explanation:
          "Before the narrator even chooses, « il coupe une fine lamelle de comté affiné et me la tend au bout de son couteau ».",
        explanationPt:
          "Antes mesmo de o narrador escolher, « il coupe une fine lamelle de comté affiné et me la tend au bout de son couteau ».",
      },
      {
        question: "Comment le narrateur termine-t-il sa matinée au marché vers onze heures ?",
        options: [
          "En repassant au stand de légumes pour prendre du basilic frais et des fraises.",
          "En rentrant vite chez lui pour déposer son lourd panier en osier dans la cuisine.",
          "En invitant des voisins de passage à déjeuner tôt le week-end.",
          "En savourant un expresso pendant un quart d’heure à la terrasse du café en face de la place.",
        ],
        correctIndex: 3,
        explanation:
          "Before heading home to cook, the narrator says « je m’accorde un quart d’heure à la terrasse du café d’en face » with an espresso.",
        explanationPt:
          "Antes de voltar para cozinhar, o narrador diz « je m’accorde un quart d’heure à la terrasse du café d’en face » com um expresso.",
      },
    ],
  ],

  // =========================================================================
  // 6. Les boîtes vertes de la Seine (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-bouquiniste": [
    [
      {
        question: "Selon le texte, quel est le meilleur état d’esprit pour parcourir les boîtes des bouquinistes ?",
        options: [
          "Se promener sans but précis afin de laisser place aux belles trouvailles imprévues.",
          "Apporter une liste d’éditions rares précises pour comparer les prix le long du quai.",
          "Arriver dès l’ouverture des cadenas pour dénicher en premier d’anciennes affiches de cinéma.",
          "Ne s’intéresser qu’aux livres reliés du XIXe siècle plutôt qu’aux éditions de poche.",
        ],
        correctIndex: 0,
        explanation:
          "The author explains: « On ne vient pas ici avec une idée trop précise. Tout le plaisir consiste justement à chiner au hasard ».",
        explanationPt:
          "O autor explica: « On ne vient pas ici avec une idée trop précise. Tout le plaisir consiste justement à chiner au hasard ».",
      },
      {
        question: "Comment les bouquinistes peuvent-ils aider si l’on cherche un ouvrage épuisé ?",
        options: [
          "Ils peuvent commander une réédition chez un éditeur indépendant sous une semaine.",
          "Ils consultent un carnet d’inventaire commun conservé le long du parapet en pierre.",
          "Ils savent souvent quel confrère, quelques ponts plus loin, le conserve dans une boîte précise.",
          "Ils échangent des titres avec les péniches qui récupèrent des livres dans tout Paris.",
        ],
        correctIndex: 2,
        explanation:
          "The passage notes « ils savent souvent quel collègue, deux ponts plus loin, le garde au fond de sa troisième boîte ».",
        explanationPt:
          "O texto destaca que « ils savent souvent quel collègue, deux ponts plus loin, le garde au fond de sa troisième boîte ».",
      },
      {
        question: "Qu’est-ce que l’auteur appelle la « magie discrète » des quais de la Seine ?",
        options: [
          "La peinture vert foncé si particulière, appelée « vert wagon », qui recouvre chaque boîte.",
          "Permettre à des récits oubliés de revivre entre les mains d’un nouveau lecteur.",
          "Admirer la lumière dorée de fin d’après-midi sur Notre-Dame pendant que passent les péniches.",
          "Découvrir des gravures de collection très chères cachées derrière de simples livres de poche.",
        ],
        correctIndex: 1,
        explanation:
          "The closing line defines this magic as « offrir une seconde vie aux histoires qui n’attendaient qu’un nouveau lecteur ».",
        explanationPt:
          "A frase final define essa magia como « offrir une seconde vie aux histoires qui n’attendaient qu’un nouveau lecteur ».",
      },
    ],
  ],

  // =========================================================================
  // 7. Un dimanche sans téléphone (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-dimanche": [
    [
      {
        question: "Pourquoi le narrateur choisit-il d’éteindre son téléphone et de le ranger dans un tiroir de la cuisine ?",
        options: [
          "Ses amis lui envoyaient sans arrêt des messages professionnels urgents tout le week-end.",
          "Il voulait absolument terminer un gros roman avant lundi matin.",
          "La batterie de son téléphone se vidait trop vite à force de regarder des vidéos.",
          "Ses week-ends étaient sans cesse coupés par des notifications et il voulait vivre une journée entière au calme.",
        ],
        correctIndex: 3,
        explanation:
          "After weeks of weekends « découpés en dizaines de messages, d’alertes », the narrator wanted « retrouver le goût d’une journée entière, sans interruption ».",
        explanationPt:
          "Após semanas de fins de semana « découpés en dizaines de messages, d’alertes », o narrador queria « retrouver le goût d’une journée entière, sans interruption ».",
      },
      {
        question: "Quel réflexe amusant surprend le narrateur au cours de la première heure ?",
        options: [
          "Allumer la radio trois fois dans l’espoir d’entendre la météo de l’après-midi.",
          "Tendre la main sur la table trois fois de suite pour attraper un écran qui n’y est pas.",
          "Ouvrir deux fois le tiroir de la cuisine pour vérifier s’il avait reçu des messages.",
          "Regarder l’horloge murale toutes les quelques minutes en attendant que le café passe.",
        ],
        correctIndex: 1,
        explanation:
          "As the narrator recalls, « Trois fois de suite, ma main droite s’est posée sur la table à la recherche d’un écran absent ».",
        explanationPt:
          "Como o narrador recorda, « Trois fois de suite, ma main droite s’est posée sur la table à la recherche d’un écran absent ».",
      },
      {
        question: "De quoi le narrateur prend-il conscience quand le soir arrive ?",
        options: [
          "Écouter la radio et préparer une soupe sont les meilleures façons d’occuper un dimanche tranquille.",
          "Les amis comprennent très bien qu’on ne leur réponde que le lundi matin.",
          "Ce petit ennui est en fait un moment de silence précieux qui permet à nos pensées de respirer.",
          "Regarder par la fenêtre est plus agréable que de consulter n’importe quel bulletin météo.",
        ],
        correctIndex: 2,
        explanation:
          "The narrator realizes « l’ennui léger que nous fuyons toute la semaine est en réalité un luxe précieux : c’est l’espace silencieux où nos idées respirent enfin ».",
        explanationPt:
          "O narrador percebe que « l’ennui léger que nous fuyons toute la semaine est en réalité un luxe précieux : c’est l’espace silencieux où nos idées respirent enfin ».",
      },
    ],
  ],

  // =========================================================================
  // 8. La petite salle de quartier (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-cinema": [
    [
      {
        question: "En quoi ce petit cinéma de quartier se distingue-t-il des grands complexes commerciaux ?",
        options: [
          "Il change sa programmation chaque jour et n’accueille que des spectateurs venus seuls.",
          "Il projette des films muets accompagnés de musique en direct les mardis soirs de pluie.",
          "On n’y trouve ni gros seaux de pop-corn bruyants ni vingt minutes de publicités trop fortes.",
          "Il remplace les billets en papier par des abonnements mensuels vendus chez le fleuriste voisin.",
        ],
        correctIndex: 2,
        explanation:
          "The narrator appreciates that « Ici, pas de grands seaux de pop-corn bruyants ni vingt minutes de publicités assourdissantes ».",
        explanationPt:
          "O narrador valoriza o fato de que « Ici, pas de grands seaux de pop-corn bruyants ni vingt minutes de publicités assourdissantes ».",
      },
      {
        question: "Qu’est-ce qui fait naître cette « camaraderie étrange et très douce » décrite par le narrateur dans la salle ?",
        options: [
          "Le fait d’être plongé dans le noir avec une trentaine d’inconnus qui rient et s’émeuvent au même moment.",
          "La conversation avec le couple de retraités du troisième rang avant que la salle ne s’éteigne.",
          "Le plaisir de feuilleter le programme du mois à côté des étudiants dans le hall.",
          "Les commentaires de la caissière sur la musique du film avant le début de la séance.",
        ],
        correctIndex: 0,
        explanation:
          "The text notes: « Partager l’obscurité avec trente inconnus crée une camaraderie étrange et très douce : on rit au même instant, on retient son souffle ensemble ».",
        explanationPt:
          "O texto observa: « Partager l’obscurité avec trente inconnus crée une camaraderie étrange et très douce : on rit au même instant, on retient son souffle ensemble ».",
      },
      {
        question: "Comment le public réagit-il lorsque le film se termine ?",
        options: [
          "La plupart des spectateurs montent vite les cinq marches pour attraper le métro avant l’averse.",
          "Les spectateurs applaudissent fort et restent assis pour débattre de la fin.",
          "Les gens quittent la salle en silence dès que la dernière scène s’efface et que les appliques se rallument.",
          "Presque personne ne se presse de sortir avant la toute dernière note du générique de fin.",
        ],
        correctIndex: 3,
        explanation:
          "At the end of the screening, « presque personne ne se précipite vers la sortie avant la dernière note du générique ».",
        explanationPt:
          "Ao final da sessão, « presque personne ne se précipite vers la sortie avant la dernière note du générique ».",
      },
    ],
  ],

  // =========================================================================
  // 9. Première neige en Savoie (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-savoie": [
    [
      {
        question: "Comment le narrateur devine-t-il qu’il a neigé pendant la nuit avant même d’ouvrir les volets ?",
        options: [
          "Les branches d’épicéas chargées de neige frappent doucement le toit en bois du chalet.",
          "Un silence étouffé règne dans la vallée et une lumière blanche inhabituelle passe à travers le bois.",
          "Les bûches de hêtre brûlent plus vite dans le poêle à cause du courant d’air glacé.",
          "Les pas qui crissent sur le sentier menant à la fontaine du village résonnent jusqu’à l’intérieur.",
        ],
        correctIndex: 1,
        explanation:
          "The narrator notices « un calme feutré, profond » and « une clarté blanche et inhabituelle » filtering through the wooden slits.",
        explanationPt:
          "O narrador percebe « un calme feutré, profond » e « une clarté blanche et inhabituelle » filtrando pelas frestas da madeira.",
      },
      {
        question: "Quel détail hivernal délicat le narrateur remarque-t-il au lavoir du village ?",
        options: [
          "Le bassin de pierre a complètement gelé sous une épaisse couche de neige poudreuse.",
          "Des volutes de fumée de cheminée qui retombent sur le bord gelé de la fontaine.",
          "Des aiguilles d’épicéa figées dans la glace transparente au bord de la fontaine.",
          "Des motifs de givre en cristal qui entourent un mince filet d’eau résistant encore au gel.",
        ],
        correctIndex: 3,
        explanation:
          "On the rim, « le givre dessine des fougères de cristal autour d’un mince filet d’eau qui refuse encore de geler ».",
        explanationPt:
          "Na borda, « le givre dessine des fougères de cristal autour d’un mince filet d’eau qui refuse encore de geler ».",
      },
      {
        question: "Quelle attitude le narrateur adopte-t-il face à l’arrivée de l’hiver à la fin du texte ?",
        options: [
          "Un accueil chaleureux, prêt à apprécier pleinement cette saison réconfortante malgré le froid.",
          "Une certaine inquiétude, craignant que la neige n’isole le hameau du reste de la vallée.",
          "La nostalgie de l’automne, regrettant que le paysage de la veille ait si vite disparu.",
          "De l’impatience à l’intérieur, espérant que les nouveaux flocons cesseront de tomber avant l’après-midi.",
        ],
        correctIndex: 0,
        explanation:
          "Curled beside the stove with hot chocolate, the narrator concludes « étrangement, on lui souhaite la bienvenue de bon cœur ».",
        explanationPt:
          "Aconchegado perto do fogão com chocolate quente, o narrador conclui que « étrangement, on lui souhaite la bienvenue de bon cœur ».",
      },
    ],
  ],

  // =========================================================================
  // 10. L’Énigme du carnet bleu (4 chapters × 2 questions)
  // =========================================================================
  "fr-book-bordeaux-mystery": [
    // Chapitre 1 : L’oubli de la librairie
    [
      {
        question: "Pourquoi Clara ne peut-elle pas contacter tout de suite le propriétaire du carnet bleu cobalt ?",
        options: [
          "La première page ne mentionne aucun nom, seulement une date et une phrase mystérieuse.",
          "La pluie a effacé l’adresse du client écrite à l’intérieur de la couverture en tissu.",
          "Les premières pages contenant les coordonnées du propriétaire ont été arrachées.",
          "L’écriture sépia est trop effacée pour qu’on puisse lire les noms de rues de Bordeaux.",
        ],
        correctIndex: 0,
        explanation:
          "When she opens it, « la première page ne porte aucun nom », showing only « 14 octobre » and a cryptic note.",
        explanationPt:
          "Ao abri-lo, « la première page ne porte aucun nom », mostrando apenas « 14 octobre » e uma frase misteriosa.",
      },
      {
        question: "Qu’est-ce qui décide Clara à consacrer son après-midi libre à la recherche du propriétaire du carnet ?",
        options: [
          "Son collègue la prévient que la boîte des objets trouvés est vidée chaque semaine.",
          "Elle reconnaît le balcon aux lys comme la cour où elle achète son café.",
          "Elle ne se résout pas à abandonner un tel trésor d’aquarelles parmi les objets trouvés.",
          "Elle espère proposer à l’artiste d’exposer ses croquis de Bordeaux à la librairie.",
        ],
        correctIndex: 2,
        explanation:
          "Over her break, « L’idée de laisser ce petit trésor dormir dans une boîte d’objets trouvés lui paraît soudain impossible ».",
        explanationPt:
          "Durante o intervalo, « L’idée de laisser ce petit trésor dormir dans une boîte d’objets trouvés lui paraît soudain impossible ».",
      },
    ],
    // Chapitre 2 : Les croquis de pierre blonde
    [
      {
        question: "Quel indice conduit Clara à franchir le portail vert olive de la rue Notre-Dame ?",
        options: [
          "Un négociant en vin du quai des Chartrons reconnaît les dessins à l’encre sépia.",
          "Une petite note sous le dessin du balcon évoque un étui déposé à l’atelier de M. Henri.",
          "Le son léger d’un violon qui s’échappe derrière les fougères en pot.",
          "Une plaque en laiton accrochée sous les lys en fer forgé qui annonce un atelier d’art.",
        ],
        correctIndex: 1,
        explanation:
          "She spots a missed line under the sketch: « Étui laissé chez M. Henri, atelier au fond de la cour ».",
        explanationPt:
          "Ela descobre uma linha sob o esboço: « Étui laissé chez M. Henri, atelier au fond de la cour ».",
      },
      {
        question: "Quels détails aperçus par la porte vitrée révèlent le métier de M. Henri ?",
        options: [
          "Des grilles en fer, des croquis au fusain et des piles de dalles de pierre claire.",
          "Des atlas anciens, des reliures en cuir et des flacons d’encre sépia de calligraphie.",
          "Des alambics en cuivre, des bouteilles de vin et des tonneaux en chêne alignés dans une cave.",
          "De minuscules rabots, des flacons ambrés, des violons suspendus et une odeur d’érable et de résine.",
        ],
        correctIndex: 3,
        explanation:
          "Clara sees « rabots minuscules, de flacons ambrés et de violons suspendus par le manche » and smells « bois d’érable et de résine ».",
        explanationPt:
          "Clara vê « rabots minuscules, de flacons ambrés et de violons suspendus par le manche » e sente o cheiro de « bois d’érable et de résine ».",
      },
    ],
    // Chapitre 3 : Le luthier de la rue Notre-Dame
    [
      {
        question: "À quel moment Éléonore peignait-elle habituellement ses aquarelles des rues de Bordeaux ?",
        options: [
          "Pendant ses vacances d’été après son déménagement définitif à Arcachon.",
          "Lors de promenades le week-end avec son grand-père le long de la Garonne.",
          "En attendant à l’atelier du luthier que son violoncelle soit réglé.",
          "Entre les répétitions de l’orchestre organisées dans la cour de la librairie des Chartrons.",
        ],
        correctIndex: 2,
        explanation:
          "Henri explains that Éléonore « avait l’habitude de peindre les rues de Bordeaux en attendant que son instrument soit réglé ».",
        explanationPt:
          "Henri explica que Éléonore « avait l’habitude de peindre les rues de Bordeaux en attendant que son instrument soit réglé ».",
      },
      {
        question: "Quel objet précieux monsieur Henri découvre-t-il glissé dans la pochette à l’arrière du carnet ?",
        options: [
          "Une valse écrite à la main en 1952 par le grand-père d’Éléonore, qu’elle pensait perdue.",
          "Le reçu d’origine et le fermoir cassé de son ancien étui à partitions.",
          "Le programme de son dernier concert avec l’orchestre de Bordeaux.",
          "Une lettre non signée expliquant ce qui repose derrière le balcon aux lys en fer forgé.",
        ],
        correctIndex: 0,
        explanation:
          "Inside the glued pocket lies « une valse manuscrite composée par le grand-père d’Éléonore en 1952, qu’elle croyait perdue à jamais ».",
        explanationPt:
          "No bolso colado à capa há « une valse manuscrite composée par le grand-père d’Éléonore en 1952, qu’elle croyait perdue à jamais ».",
      },
    ],
    // Chapitre 4 : La partition retrouvée
    [
      {
        question: "Où Éléonore avait-elle cherché son carnet en vain avant que Clara ne le retrouve ?",
        options: [
          "Au bureau des objets trouvés de la gare d’Arcachon.",
          "Sur les bancs face au Miroir d’Eau où elle dessinait souvent.",
          "Sur les étagères hautes de l’atelier de monsieur Henri au fond de la cour.",
          "Dans trois cartons de déménagement, sans jamais imaginer l’avoir oublié entre deux atlas.",
        ],
        correctIndex: 3,
        explanation:
          "Éléonore confides: « J’ai fouillé trois cartons de déménagement sans rien trouver... Je n’aurais jamais pensé l’avoir posé entre deux atlas ! »",
        explanationPt:
          "Éléonore confidencia: « J’ai fouillé trois cartons de déménagement sans rien trouver... Je n’aurais jamais pensé l’avoir posé entre deux atlas ! »",
      },
      {
        question: "Quelle pensée accompagne Clara lorsqu’elle retourne à la librairie avec l’aquarelle offerte ?",
        options: [
          "Que les librairies devraient vérifier plus souvent les vieux atlas pour y trouver des souvenirs oubliés.",
          "Qu’un peu de curiosité suffit parfois à ranimer la musique silencieuse d’une ville.",
          "Qu’elle devrait prendre des cours de violoncelle avec Éléonore pendant les week-ends d’automne.",
          "Que les cours calmes de Bordeaux abritent bien plus d’artisans que les habitants ne le pensent.",
        ],
        correctIndex: 1,
        explanation:
          "Clara reflects « qu’il suffit parfois d’un peu de curiosité pour réveiller la musique endormie d’une ville ».",
        explanationPt:
          "Clara pensa « qu’il suffit parfois d’un peu de curiosité pour réveiller la musique endormie d’une ville ».",
      },
    ],
  ],

  // =========================================================================
  // 11. La Serre au-dessus des nuages (4 chapters × 2 questions)
  // =========================================================================
  "fr-book-cloud-botanist": [
    // Chapitre 1 : L’archipel de verre
    [
      {
        question: "Quelle est la mission du Conservatoire flottant du Mistral ?",
        options: [
          "Mesurer l’humidité des orages dans les vallées côtières à l’aide de planeurs solaires.",
          "Recueillir de l’eau douce dans les nuages pour les villages touchés par la sécheresse.",
          "Transporter des échantillons de terre rares entre différents jardins botaniques alpins.",
          "Protéger les espèces végétales les plus délicates de la planète au-dessus d’une mer de nuages.",
        ],
        correctIndex: 3,
        explanation:
          "The curved glass-and-brass greenhouse « abrite les plantes les plus fragiles de la planète, préservées au-dessus d’une mer de nuages blancs ».",
        explanationPt:
          "A estufa de vidro curvo e latão « abrite les plantes les plus fragiles de la planète, préservées au-dessus d’une mer de nuages blancs ».",
      },
      {
        question: "Qu’est-ce que le planeur postal bleu pâle dépose sur le pont extérieur ?",
        options: [
          "Un nouveau lot de fougères translucides cueillies sur une crête montagneuse orageuse.",
          "Une capsule scellée envoyée par un village côtier qui souffre de la sécheresse depuis trois étés.",
          "Un vaporisateur en cuivre et un registre venus de l’institut botanique de la vallée.",
          "Une livraison de ballons d’hélium indispensables pour maintenir la serre dans les airs.",
        ],
        correctIndex: 1,
        explanation:
          "The glider delivers « une capsule scellée portant le sceau d’un village côtier frappé depuis trois étés par une sécheresse tenace ».",
        explanationPt:
          "O planador entrega « une capsule scellée portant le sceau d’un village côtier frappé depuis trois étés par une sécheresse tenace ».",
      },
    ],
    // Chapitre 2 : La graine silencieuse
    [
      {
        question: "Pourquoi faire revivre la brume-lune serait-il si précieux pour une côte desséchée ?",
        options: [
          "Autrefois, ses pétales retenaient la rosée de la nuit et apportaient de la fraîcheur à toute une colline sèche.",
          "Ses racines profondes filtraient l’eau salée pour créer des sources potables près des phares.",
          "Ses graines pouvaient germer sous une chaleur brûlante sans la moindre goutte de brume.",
          "Son parfum attirait directement les pluies d’automne au-dessus des fermes arides de la vallée.",
        ],
        correctIndex: 0,
        explanation:
          "Long ago, « ses pétales captaient la rosée nocturne et rafraîchissaient tout un coteau aride ».",
        explanationPt:
          "Outrora, « ses pétales captaient la rosée nocturne et rafraîchissaient tout un coteau aride ».",
      },
      {
        question: "Selon la note de 1918 que Marin découvre dans le carnet, pourquoi sa brume tiède a-t-elle échoué pendant deux semaines ?",
        options: [
          "Les minéraux marins de son terreau étaient trop riches pour une graine endormie depuis un siècle.",
          "La graine avait besoin d’un soleil direct plutôt que d’un laboratoire vitré.",
          "Cette plante ne s’ouvre jamais dans la chaleur et attend au contraire une baisse de pression atmosphérique.",
          "Le grenier du phare avait définitivement abîmé son enveloppe nacrée.",
        ],
        correctIndex: 2,
        explanation:
          "The blue-ink note from 1918 states plainly: « Ne fleurit jamais sous la chaleur. Attend que le baromètre descende ».",
        explanationPt:
          "A anotação de 1918 em tinta azul diz claramente: « Ne fleurit jamais sous la chaleur. Attend que le baromètre descende ».",
      },
    ],
    // Chapitre 3 : Le chant du baromètre
    [
      {
        question: "Quelle décision audacieuse madame Solange et Marin prennent-ils après avoir consulté les archives ?",
        options: [
          "Ils posent la serre flottante juste à côté du phare du village touché par la sécheresse.",
          "Ils dirigent le conservatoire droit vers un grand banc de nuages gris argenté qui approche.",
          "Ils ferment hermétiquement l’alcôve nord afin de faire baisser la pression artificiellement.",
          "Ils refroidissent le pot en terre cuite avec de la glace ramassée sur les passerelles extérieures.",
        ],
        correctIndex: 1,
        explanation:
          "Madame Solange says « cessons de la protéger du mauvais temps... Allons plutôt à sa rencontre », steering toward the clouds.",
        explanationPt:
          "A senhora Solange diz « cessons de la protéger du mauvais temps... Allons plutôt à sa rencontre », rumando para as nuvens.",
      },
      {
        question: "Pourquoi Marin suspend-il trois fins carillons en verre au-dessus de la graine ?",
        options: [
          "Pour se réveiller s’il venait à s’endormir pendant sa veille nocturne.",
          "Pour mesurer la vitesse de la brise salée qui traverse les volets du nord.",
          "Pour détourner les grosses gouttes de brume du fragile pot en terre cuite.",
          "Pour reproduire la légère vibration portée par le vent marin mentionnée dans les archives.",
        ],
        correctIndex: 3,
        explanation:
          "The archives noted « une vibration particulière portée par le vent marin », so Marin hangs « trois fins carillons de verre » that hum softly.",
        explanationPt:
          "Os arquivos citavam « une vibration particulière portée par le vent marin », então Marin pendura « trois fins carillons de verre » que soam suavemente.",
      },
    ],
    // Chapitre 4 : Pluie de pollen
    [
      {
        question: "Qu’envoie Marin au village côtier en plus des vingt nouvelles graines ?",
        options: [
          "Un baromètre en laiton et l’un des carillons en verre de l’alcôve nord.",
          "Une fiole scellée d’eau de brume pure recueillie sur les pétales lumineux de la fleur.",
          "Ses dessins botaniques ainsi qu’une copie soignée de la recommandation de 1918.",
          "Un plan détaillant comment construire une petite serre en laiton près du phare.",
        ],
        correctIndex: 2,
        explanation:
          "Marin packs the seeds « accompagnés de ses croquis et de la vieille recommandation de 1918 recopiée d’une écriture soignée ».",
        explanationPt:
          "Marin embala as sementes « accompagnés de ses croquis et de la vieille recommandation de 1918 recopiée d’une écriture soignée ».",
      },
      {
        question: "Quelle leçon plus générale Marin retient-il tandis que le planeur postal plonge vers la côte ?",
        options: [
          "Certaines merveilles n’exigent ni précipitation ni perfection, mais simplement la patience d’écouter leur moment venu.",
          "Les anciens carnets de bord sont toujours plus fiables que les laboratoires botaniques modernes.",
          "Les conservatoires flottants ne surmontent les sécheresses qu’en restant au cœur des orages.",
          "Les orchidées rares fleurissent mieux lorsqu’un seul gardien s’en occupe la nuit.",
        ],
        correctIndex: 0,
        explanation:
          "Marin realizes « certaines merveilles ne demandent ni hâte ni perfection, mais seulement qu’on prenne le temps d’écouter la saison qu’elles attendent ».",
        explanationPt:
          "Marin percebe que « certaines merveilles ne demandent ni hâte ni perfection, mais seulement qu’on prenne le temps d’écouter la saison qu’elles attendent ».",
      },
    ],
  ],

  // =========================================================================
  // 12. Le chat de la boulangerie du coin (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-chat-boulangerie": [
    [
      {
        question: "Pourquoi Brioche reste-t-il toujours sur la marche en pierre devant la boulangerie de madame Lemoine ?",
        options: [
          "La foule du matin lui fait peur et il préfère les coins tranquilles.",
          "Madame Lemoine ne lui ouvre la porte de côté qu’après midi.",
          "Il connaît parfaitement les règles et n’entre jamais dans la boutique.",
          "Il attend uniquement de faire un bout de chemin avec les écoliers.",
        ],
        correctIndex: 2,
        explanation:
          "The passage explains: « Brioche n’entre jamais dans la boutique, parce qu’il connaît très bien les règles ».",
        explanationPt:
          "O texto explica: « Brioche n’entre jamais dans la boutique, parce qu’il connaît très bien les règles ».",
      },
      {
        question: "Qu’est-il arrivé au narrateur à la boulangerie lors d’un samedi très froid ?",
        options: [
          "Il est arrivé après midi et il ne restait plus de baguettes.",
          "Il a emprunté quelques pièces à une voisine placée derrière lui dans la file.",
          "Il a trébuché sur la marche en pierre et fait tomber une baguette chaude.",
          "Il avait oublié son porte-monnaie chez lui, et Brioche s’est mis à ronronner contre ses chaussures comme pour le consoler.",
        ],
        correctIndex: 3,
        explanation:
          "Having « oublié mon porte-monnaie à la maison », the narrator recalls Brioche rubbing against their shoes « en ronronnant très fort, comme pour me consoler ».",
        explanationPt:
          "Tendo « oublié mon porte-monnaie à la maison », o narrador lembra que Brioche se esfregou em seus sapatos « en ronronnant très fort, comme pour me consoler ».",
      },
      {
        question: "Comment madame Lemoine s’occupe-t-elle de Brioche une fois le calme revenu à midi ?",
        options: [
          "Elle l’invite à entrer faire la sieste près des fours bien chauds.",
          "Elle lui apporte une petite gamelle d’eau fraîche et un coussin vert près de la porte.",
          "Elle lui donne des morceaux de brioche fraîche derrière le comptoir.",
          "Elle le monte à l’étage pour qu’il se repose jusqu’à la fournée du soir.",
        ],
        correctIndex: 1,
        explanation:
          "At midday, « Madame Lemoine apporte à Brioche un petit bol d’eau fraîche et un coussin vert près de la porte ».",
        explanationPt:
          "Ao meio-dia, « Madame Lemoine apporte à Brioche un petit bol d’eau fraîche et un coussin vert près de la porte ».",
      },
    ],
  ],

  // =========================================================================
  // 13. L’IA, les livres et notre temps d’attention (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-ia-creativite": [
    [
      {
        question: "Pourquoi l’auteur compare-t-il le fait d’extraire des informations d’un livre à l’action de presser une orange ?",
        options: [
          "Pour montrer que lire ne se résume pas à récolter des faits. Ce sont aussi les détours et les pauses qui forment notre pensée.",
          "Pour suggérer que les résumés d’IA conservent l’essentiel d’un roman de quatre cents pages.",
          "Pour affirmer que les longues descriptions ralentissent la lecture sans apporter de vrai sens.",
          "Pour expliquer que de courtes pauses permettent d’assimiler deux fois plus d’informations.",
        ],
        correctIndex: 0,
        explanation:
          "The essay argues we do not read merely « pour en extraire des faits utiles », because « La lecture lente façonne notre manière de penser par ses détours mêmes ».",
        explanationPt:
          "O ensaio defende que não lemos apenas « pour en extraire des faits utiles », pois « La lecture lente façonne notre manière de penser par ses détours mêmes ».",
      },
      {
        question: "Quel point de vue nuancé l’auteur présente-t-il sur les outils d’IA dans le troisième paragraphe ?",
        options: [
          "Il faudrait totalement écarter l’IA de la lecture, car elle affaiblit l’imagination humaine.",
          "L’IA est utile pour éclaircir un passage complexe ou une expression rare, tant que la rapidité ne devient pas notre seul critère.",
          "L’IA traduit bien les expressions imagées, mais ne peut pas aider à découvrir des sujets inconnus.",
          "L’IA aide à réparer notre attention fragmentée en supprimant les phrases confuses des livres.",
        ],
        correctIndex: 1,
        explanation:
          "AI tools « ont toute leur place » for tricky passages or rare expressions. « Le piège commence seulement quand la vitesse devient notre unique boussole ».",
        explanationPt:
          "As ferramentas de IA « ont toute leur place » em trechos difíceis ou expressões raras. « Le piège commence seulement quand la vitesse devient notre unique boussole ».",
      },
      {
        question: "Que suggère la métaphore finale sur le « chemin le plus court » et le « paysage » ?",
        options: [
          "Les livres papier ne paraissent lents que tant qu’on ne sait pas résumer les chapitres soi-même.",
          "Marcher dehors sans écran est la meilleure façon de comprendre un roman difficile.",
          "Les réponses instantanées ont fait de la lecture lente une habitude dépassée, réservée à de rares moments.",
          "L’IA peut indiquer le trajet le plus rapide, mais il faut avancer lentement pour vraiment profiter du voyage.",
        ],
        correctIndex: 3,
        explanation:
          "The conclusion states: « L’IA peut certes nous indiquer le chemin le plus court, mais c’est en marchant lentement que nous découvrons vraiment le paysage ».",
        explanationPt:
          "A conclusão afirma: « L’IA peut certes nous indiquer le chemin le plus court, mais c’est en marchant lentement que nous découvrons vraiment le paysage ».",
      },
    ],
  ],

  // =========================================================================
  // 14. Pourquoi les cinémas de quartier résistent (1 chapter × 3 questions)
  // =========================================================================
  "fr-short-cinema-quartier": [
    [
      {
        question: "Quel modèle culturel permet aux petits cinémas français d’oser une programmation originale ?",
        options: [
          "Les mairies financent leurs frais en échange de séances gratuites dans les campagnes.",
          "Les plateformes de streaming reversent une part des abonnements aux salles indépendantes.",
          "Les réalisateurs invités renoncent aux recettes lorsqu’ils animent des débats après le film.",
          "Le label « art et essai » et un mécanisme de soutien financé par chaque place vendue dans le pays.",
        ],
        correctIndex: 3,
        explanation:
          "Small theaters take risks « Grâce au label « art et essai » et à un système de soutien financé par chaque billet vendu dans le pays ».",
        explanationPt:
          "As pequenas salas arriscam « Grâce au label « art et essai » et à un système de soutien financé par chaque billet vendu dans le pays ».",
      },
      {
        question: "Pourquoi une programmation choisie avec soin séduit-elle le public face aux catalogues de streaming ?",
        options: [
          "Les plateformes en ligne proposent rarement des films étrangers sous-titrés ou des documentaires.",
          "Les salles de quartier garantissent toujours des billets moins chers que les abonnements mensuels.",
          "À la différence d’un catalogue en ligne interminable et lassant, une sélection humaine met en confiance et stimule la curiosité.",
          "Les spectateurs votent chaque semaine pour choisir les classiques restaurés qui seront projetés.",
        ],
        correctIndex: 2,
        explanation:
          "The passage contrasts them directly: « Contrairement au choix infini et parfois fatigant d’un catalogue en ligne, une programmation choisie à la main rassure et éveille la curiosité ».",
        explanationPt:
          "O texto contrapõe diretamente: « Contrairement au choix infini et parfois fatigant d’un catalogue en ligne, une programmation choisie à la main rassure et éveille la curiosité ».",
      },
      {
        question: "Quel plaisir devenu rare l’auteur met-il en avant dans le dernier paragraphe ?",
        options: [
          "Ressentir une émotion partagée dans le noir loin de son téléphone, ce qui rappelle que la culture crée du lien.",
          "Entendre des musiciens accompagner en direct des films muets restaurés dans les petites villes.",
          "Découvrir des cinéastes étrangers bien avant que les algorithmes de recommandation ne les repèrent.",
          "Fuir les soirées animées en ville pour retrouver un confort aussi calme que sur son canapé.",
        ],
        correctIndex: 0,
        explanation:
          "Sitting in the dark away from one’s phone brings « celui de vivre une émotion collective », showing « la culture reste avant tout une histoire de rencontres ».",
        explanationPt:
          "Sentar no escuro longe do telefone oferece « celui de vivre une émotion collective », mostrando que « la culture reste avant tout une histoire de rencontres ».",
      },
    ],
  ],

  // =========================================================================
  // 15. La Chèvre de monsieur Seguin (3 chapters × 2 questions)
  // =========================================================================
  "fr-classic-seguin": [
    // Chapitre 1 : L’enclos de monsieur Seguin
    [
      {
        question: "Pourquoi monsieur Seguin a-t-il pris soin d’acheter Blanquette toute jeune ?",
        options: [
          "Les chèvres très jeunes avaient besoin de moins d’herbe et restaient plus calmes près des haies.",
          "Il espérait qu’en arrivant jeune, elle prendrait mieux l’habitude de vivre chez lui.",
          "Il pensait qu’une jeune chèvre serait trop craintive pour grimper vers la montagne.",
          "Ses six chèvres précédentes avaient arraché leur pieu uniquement parce qu’elles étaient trop fortes.",
        ],
        correctIndex: 1,
        explanation:
          "After losing six goats, « il eut soin de la prendre toute jeune, pour qu’elle s’habituât mieux à demeurer chez lui ».",
        explanationPt:
          "Depois de perder seis cabras, « il eut soin de la prendre toute jeune, pour qu’elle s’habituât mieux à demeurer chez lui ».",
      },
      {
        question: "Quel avertissement monsieur Seguin adresse-t-il à Blanquette lorsqu’elle le supplie de partir à la montagne ?",
        options: [
          "Il la prévient que l’herbe de la montagne est amère et lui fera perdre son lait.",
          "Il affirme qu’aucune de ses anciennes chèvres n’a même réussi à gravir les pentes rocheuses.",
          "Il lui rappelle le sort de la vieille Renaude, qui s’est défendue toute la nuit contre le loup avant d’être dévorée au matin.",
          "Il lui rappelle que les torrents de la montagne sont trop violents pour une petite chèvre blanche.",
        ],
        correctIndex: 2,
        explanation:
          "Trying to persuade her, he warns of the wolf: « même la vieille Renaude, qui s’était battue toute une nuit, avait fini par être mangée au matin ».",
        explanationPt:
          "Tentando convencê-la, ele alerta sobre o lobo: « même la vieille Renaude, qui s’était battue toute une nuit, avait fini par être mangée au matin ».",
      },
    ],
    // Chapitre 2 : La liberté sur la montagne
    [
      {
        question: "Comment Blanquette parvient-elle à s’enfuir après que monsieur Seguin l’a enfermée dans l’étable sombre ?",
        options: [
          "Elle ronge sa corde et pousse la porte avant qu’il ne la ferme à double tour.",
          "Elle saute par-dessus la haie d’aubépines pendant qu’il va chercher du foin frais.",
          "Elle attend la nuit pour que des chamois ouvrent la porte de l’étable depuis l’extérieur.",
          "Elle passe par une petite fenêtre à l’arrière qu’il a oubliée dès qu’il a le dos tourné.",
        ],
        correctIndex: 3,
        explanation:
          "Monsieur Seguin « avait oublié la petite fenêtre du fond, et à peine eut-il le dos tourné que la petite Blanquette s’y glissa ».",
        explanationPt:
          "O senhor Seguin « avait oublié la petite fenêtre du fond, et à peine eut-il le dos tourné que la petite Blanquette s’y glissa ».",
      },
      {
        question: "Comment la journée de Blanquette sur la montagne est-elle décrite ?",
        options: [
          "Comme une fête merveilleuse où les arbres, les plantes parfumées et les chamois l’accueillent comme une reine.",
          "Comme une ascension tendue durant laquelle elle se cache dans les sapins pour guetter le loup.",
          "Comme une escapade solitaire qui lui fait regretter l’herbe tendre du pré de monsieur Seguin.",
          "Comme une escalade épuisante qui la laisse trop fatiguée pour profiter des sources.",
        ],
        correctIndex: 0,
        explanation:
          "The chapter portrays pure joy: « On la reçut comme une petite reine » and « Blanquette vécut ainsi la plus belle journée de sa vie ».",
        explanationPt:
          "O capítulo retrata pura alegria: « On la reçut comme une petite reine » e « Blanquette vécut ainsi la plus belle journée de sa vie ».",
      },
    ],
    // Chapitre 3 : Le combat jusqu’à l’aube
    [
      {
        question: "Pourquoi Blanquette choisit-elle de ne pas redescendre lorsqu’elle entend la trompe de monsieur Seguin ?",
        options: [
          "Le brouillard de la vallée a déjà effacé le chemin qui descend vers le village.",
          "En repensant au pieu, à la corde et à l’enclos, elle comprend qu’elle ne pourrait plus accepter cette captivité.",
          "Le loup barre déjà le sentier pierreux entre elle et la prairie.",
          "Elle confond la trompe lointaine avec des chasseurs qui traversent la forêt plus bas.",
        ],
        correctIndex: 1,
        explanation:
          "Despite feeling tempted, « en se rappelant le pieu, la corde, la haie du clos, elle pensa qu’elle ne pourrait plus supporter cette vie-là ».",
        explanationPt:
          "Apesar da tentação, « en se rappelant le pieu, la corde, la haie du clos, elle pensa qu’elle ne pourrait plus supporter cette vie-là ».",
      },
      {
        question: "Qu’est-ce qui rend l’affrontement final entre Blanquette et le loup si marquant ?",
        options: [
          "Elle réussit à blesser le loup et à le repousser dans la forêt à minuit.",
          "Elle s’enfuit dans les feuilles sèches jusqu’à ce que le coq de la ferme fasse fuir le loup.",
          "Bien qu’elle se sache perdue, elle se bat avec courage toute la nuit et résiste jusqu’au lever du jour.",
          "Le troupeau de chamois revient au crépuscule pour l’aider à défendre son coin d’herbe préféré.",
        ],
        correctIndex: 2,
        explanation:
          "Forcing the wolf back over ten times, she dies with dignity at dawn, « qui n’attendait que le jour pour mourir... ayant tenu jusqu’au matin ».",
        explanationPt:
          "Fazendo o lobo recuar mais de dez vezes, ela cai com dignidade ao amanhecer, « qui n’attendait que le jour pour mourir... ayant tenu jusqu’au matin ».",
      },
    ],
  ],

  // =========================================================================
  // 16. La Parure (3 chapters × 2 questions)
  // =========================================================================
  "fr-classic-parure": [
    // Chapitre 1 : L’invitation au ministère
    [
      {
        question: "Comment Mathilde réagit-elle lorsque son mari lui tend fièrement l’invitation au bal du ministère ?",
        options: [
          "Elle le remercie chaleureusement et commence aussitôt à retoucher une ancienne robe en soie.",
          "Elle refuse parce qu’elle n’aime pas fréquenter de petits employés du ministère.",
          "Elle la jette sur la table avec agacement en affirmant qu’elle n’a aucune tenue à porter.",
          "Elle lui demande de décliner l’invitation s’ils ne peuvent pas acheter à la fois une robe et de vrais diamants.",
        ],
        correctIndex: 2,
        explanation:
          "Instead of being thrilled, « elle jeta l’invitation sur la table avec dépit » and protested « Je n’ai pas de toilette ».",
        explanationPt:
          "Em vez de ficar encantada, « elle jeta l’invitation sur la table avec dépit » e reclamou « Je n’ai pas de toilette ».",
      },
      {
        question: "Quel sacrifice personnel monsieur Loisel consent-il pour offrir une belle robe à Mathilde ?",
        options: [
          "Il emprunte quatre cents francs à madame Forestier avant la soirée.",
          "Il lui donne les quatre cents francs qu’il économisait pour s’acheter un fusil de chasse.",
          "Il vend une montre en or héritée de son père.",
          "Il accepte des copies de manuscrits supplémentaires le soir avant le dix-huit janvier.",
        ],
        correctIndex: 1,
        explanation:
          "He turns pale because « il mettait justement cette somme de côté pour s’acheter un fusil de chasse », yet still hands her the money.",
        explanationPt:
          "Ele empalidece porque « il mettait justement cette somme de côté pour s’acheter un fusil de chasse », mas mesmo assim lhe dá o dinheiro.",
      },
    ],
    // Chapitre 2 : Une nuit de triomphe et de panique
    [
      {
        question: "Pourquoi Mathilde quitte-t-elle la réception précipitamment à quatre heures du matin ?",
        options: [
          "Son mari se réveille en grelottant après avoir dormi dans un salon froid depuis minuit.",
          "Elle remarque sur les marches que le fermoir du collier de diamants semble desserré.",
          "Elle craint qu’il n’y ait plus de fiacres de nuit disponibles le long de la Seine.",
          "Elle a honte de ses vêtements simples face aux luxueuses fourrures des autres invitées.",
        ],
        correctIndex: 3,
        explanation:
          "Because her plain wraps clashed with her ball gown, she hurried off « pour ne pas être remarquée des autres femmes qui s’enveloppaient de riches fourrures ».",
        explanationPt:
          "Como os agasalhos simples destoavam do vestido, ela quis sair depressa « pour ne pas être remarquée des autres femmes qui s’enveloppaient de riches fourrures ».",
      },
      {
        question: "À quel moment précis Mathilde s’aperçoit-elle que le collier de diamants a disparu ?",
        options: [
          "En descendant du fiacre devant leur porte, rue des Martyrs.",
          "Chez elle devant son miroir, en retirant son châle pour s’admirer une dernière fois.",
          "Pendant que son mari secoue les plis de sa robe et de son manteau dans l’escalier.",
          "À sept heures du matin, au moment de préparer l’écrin de satin noir pour le rendre.",
        ],
        correctIndex: 1,
        explanation:
          "Back upstairs, « Devant la glace, elle ôta le châle... afin de se voir une dernière fois dans sa gloire », and cried out in panic.",
        explanationPt:
          "De volta ao apartamento, « Devant la glace, elle ôta le châle... afin de se voir une dernière fois dans sa gloire », e gritou em pânico.",
      },
    ],
    // Chapitre 3 : Dix années de dettes
    [
      {
        question: "Comment les Loisel parviennent-ils à réunir trente-six mille francs pour remplacer le collier ?",
        options: [
          "Loisel utilise son héritage de dix-huit mille francs, emprunte le reste à des taux écrasants et le couple travaille dur pendant dix ans.",
          "Ils vendent leur appartement de la rue des Martyrs et remboursent le joaillier en cinq ans.",
          "Loisel obtient une promotion au ministère tandis que Mathilde ouvre une petite blanchisserie.",
          "Madame Forestier leur prête la moitié de la somme sans se douter que son bijou a été remplacé.",
        ],
        correctIndex: 0,
        explanation:
          "Loisel had « dix-huit mille francs que lui avait laissés son père. Il emprunta le reste à des taux ruineux », leading to ten years of poverty.",
        explanationPt:
          "Loisel tinha « dix-huit mille francs que lui avait laissés son père. Il emprunta le reste à des taux ruineux », resultando em dez anos de miséria.",
      },
      {
        question: "Quelle ironie bouleversante madame Forestier révèle-t-elle lorsque Mathilde lui avoue enfin la vérité ?",
        options: [
          "Elle s’était immédiatement rendu compte de l’échange quand Mathilde avait rapporté l’écrin.",
          "Un cocher de nuit avait rapporté le collier perdu à la préfecture de police quelques semaines plus tard.",
          "Elle avait déjà offert le collier de remplacement sans en connaître la véritable valeur.",
          "Le collier d’origine était faux et ne valait pas plus de cinq cents francs.",
        ],
        correctIndex: 3,
        explanation:
          "Deeply moved, Jeanne tells Mathilde: « Mais la mienne était fausse. Elle valait au plus cinq cents francs ! »",
        explanationPt:
          "Profundamente comovida, Jeanne diz a Mathilde: « Mais la mienne était fausse. Elle valait au plus cinq cents francs ! »",
      },
    ],
  ],
};
