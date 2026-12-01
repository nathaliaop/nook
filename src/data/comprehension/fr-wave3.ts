import type { ReadingComprehensionQuestion } from "../graded-reading-types";

export const FR_WAVE3_COMPREHENSION: Record<
  string,
  ReadingComprehensionQuestion[][]
> = {
  // =========================================================================
  // FRENCH PUBLIC-DOMAIN CLASSICS (4 mini-books, 3 chapters each, 2 Qs/ch)
  // =========================================================================
  "fr-classic-etoiles": [
    // Chapitre 1 : Seul sur la montagne
    [
      {
        question:
          "Pourquoi Stéphanette monte-t-elle elle-même dans la montagne pour apporter les provisions ?",
        options: [
          "Parce qu’elle voulait s’abriter de l’orage de midi.",
          "Parce que ses parents lui ont demandé de vérifier la bergerie après la pluie.",
          "Parce que l’aide de la ferme était souffrant et que sa tante s’était perdue en chemin.",
          "Parce que la mule s’était éloignée de la ferme en direction des pâturages.",
        ],
        correctIndex: 2,
        explanation:
          "Stéphanette smiles and explains « que le garçon était malade et que sa tante s’était trompée de chemin ».",
        explanationPt:
          "Stéphanette sorri e explica « que le garçon était malade et que sa tante s’était trompée de chemin ».",
      },
      {
        question:
          "Qu’est-ce que le berger attend avec le plus d’impatience chaque fois que quelqu’un arrive de la vallée ?",
        options: [
          "Apprendre des nouvelles du quotidien de Stéphanette et des fêtes du village.",
          "Recevoir du pain frais et du fromage apportés par la vieille tante de la ferme.",
          "Savoir si des orages d’été sont annoncés sur les collines.",
          "Découvrir à quel moment il pourra enfin rentrer à la ferme.",
        ],
        correctIndex: 0,
        explanation:
          "Among all valley news, « il y en avait une qui m’intéressait plus que les autres : celle de Stéphanette ».",
        explanationPt:
          "Entre todas as notícias do vale, « il y en avait une qui m’intéressait plus que les autres : celle de Stéphanette ».",
      },
    ],
    // Chapitre 2 : La rivière en crue
    [
      {
        question:
          "Pourquoi Stéphanette est-elle obligée de revenir au campement du berger à la tombée du soir ?",
        options: [
          "Sa mule a refusé de descendre le sentier raide dans la pénombre.",
          "Un deuxième orage l’a surprise au milieu de la pente.",
          "Elle s’est rendu compte qu’elle avait oublié son manteau près de la bergerie.",
          "L’orage de midi a fait monter les eaux de la rivière en bas, rendant le passage impraticable.",
        ],
        correctIndex: 3,
        explanation:
          "Because of the storm, « la rivière en bas avait débordé et il était impossible de la traverser avant le matin ».",
        explanationPt:
          "Por causa da tempestade, « la rivière en bas avait débordé et il était impossible de la traverser avant le matin ».",
      },
      {
        question:
          "Comment le berger réagit-il lorsque Stéphanette s’inquiète pour ses parents ?",
        options: [
          "Il propose de redescendre seul dans la vallée pour prévenir sa famille.",
          "Il la calme, allume un feu pour sécher ses chaussures et lui sert du lait chaud avec du fromage frais.",
          "Il lui conseille de dormir tout de suite sans manger afin de repartir à l’aube.",
          "Il envoie son chien Labri plus bas pour vérifier si le niveau de l’eau a baissé.",
        ],
        correctIndex: 1,
        explanation:
          "He says « Je l’ai vite rassurée », lights « un beau feu de bois », and prepares « un peu de lait chaud et du fromage frais ».",
        explanationPt:
          "Ele diz « Je l’ai vite rassurée », acende « un beau feu de bois » e prepara « un peu de lait chaud et du fromage frais ».",
      },
    ],
    // Chapitre 3 : Le mariage des étoiles
    [
      {
        question:
          "Pourquoi Stéphanette quitte-t-elle la cabane pour venir s’asseoir auprès du berger devant le feu ?",
        options: [
          "Il fait trop froid dans la cabane sans un manteau de laine pour se réchauffer.",
          "Elle souhaite observer le lever du soleil sur la vallée avant de rentrer chez elle.",
          "Elle n’arrive pas à trouver le sommeil à cause du bruissement de la paille et des bêlements d’un mouton.",
          "Elle a peur d’un coup de vent soudain qui se lève sur les collines du Luberon.",
        ],
        correctIndex: 2,
        explanation:
          "She could not sleep because « la paille faisait du bruit et un mouton bêlait parfois dans le parc ».",
        explanationPt:
          "Ela não conseguia dormir porque « la paille faisait du bruit et un mouton bêlait parfois dans le parc ».",
      },
      {
        question:
          "Que révèle l’image finale d’une étoile égarée sur son épaule sur les sentiments du narrateur ?",
        options: [
          "Il éprouve une tendre admiration et reste sans bouger jusqu’au matin pour ne pas interrompre son sommeil.",
          "Il se sent mal à l’aise face à la différence sociale qui le sépare de la fille de ses maîtres.",
          "Il craint qu’une nuit blanche ne l’empêche de bien s’occuper de son troupeau au lever du jour.",
          "Il pense que l’étoile filante annonce une mauvaise fin à cette nuit paisible.",
        ],
        correctIndex: 0,
        explanation:
          "Staying « complètement immobile jusqu’à l’aube », he imagines « la plus belle et la plus fine de toutes les étoiles s’était égarée, et qu’elle reposait sur mon épaule ».",
        explanationPt:
          "Ficando « complètement immobile jusqu’à l’aube », ele imagina que « la plus belle et la plus fine de toutes les étoiles s’était égarée, et qu’elle reposait sur mon épaule ».",
      },
    ],
  ],

  "fr-classic-horla": [
    // Chapitre 1 : Le trois-mâts brésilien
    [
      {
        question:
          "Comment l’état d’esprit du narrateur évolue-t-il entre le 8 mai et le 25 mai ?",
        options: [
          "Il passe de l’ennui à la campagne à l’envie enthousiaste de visiter Rouen.",
          "Il guérit d’une courte fièvre printanière et retrouve son calme habituel.",
          "Il est de plus en plus agacé par le bruit des bateaux qui circulent sur la Seine.",
          "Il passe d’une sérénité lumineuse à une terreur nocturne devant une présence invisible près de lui.",
        ],
        correctIndex: 3,
        explanation:
          "On May 8 « la vie entière paraissait claire et sûre », yet by May 25 he feels « la certitude atroce que quelqu’un se tient tout près de moi ».",
        explanationPt:
          "Em 8 de maio « la vie entière paraissait claire et sûre », mas em 25 de maio ele sente « la certitude atroce que quelqu’un se tient tout près de moi ».",
      },
      {
        question:
          "Qu’est-ce qui attire le regard du narrateur sur la Seine vers onze heures, le 8 mai ?",
        options: [
          "Deux goélettes anglaises qui jettent l’ancre juste devant la grille de son jardin.",
          "Un grand voilier brésilien d’un blanc éclatant qu’il salue d’un geste instinctif.",
          "Un navire silencieux qui dérive sans équipage dans la brume du soir.",
          "Un bateau à vapeur qui emmène des voyageurs loin des clochers de Rouen.",
        ],
        correctIndex: 1,
        explanation:
          "He admires « un superbe trois-mâts brésilien, tout blanc » and notes, « Je le saluai sans trop savoir pourquoi ».",
        explanationPt:
          "Ele admira « un superbe trois-mâts brésilien, tout blanc » e registra: « Je le saluai sans trop savoir pourquoi ».",
      },
    ],
    // Chapitre 2 : La carafe d'eau
    [
      {
        question:
          "Pourquoi le narrateur se noircit-il les mains avec du graphite avant de se coucher ?",
        options: [
          "Pour vérifier s’il se lève en dormant et boit lui-même l’eau pendant la nuit.",
          "Pour surprendre un domestique qui entrerait en cachette dans sa chambre pour prendre à manger.",
          "Pour marquer l’intrus invisible au cas où celui-ci le toucherait pendant son sommeil.",
          "Pour prouver à ses voisins que quelqu’un a ouvert la serrure de sa chambre.",
        ],
        correctIndex: 0,
        explanation:
          "Wondering « Suis-je devenu somnambule ? », he coats his hands « afin de laisser une trace si je touchais quoi que ce soit durant mon sommeil ».",
        explanationPt:
          "Perguntando-se « Suis-je devenu somnambule ? », ele suja as mãos « afin de laisser une trace si je touchais quoi que ce soit durant mon sommeil ».",
      },
      {
        question:
          "Qu’est-ce qui rend la découverte du lendemain matin si effrayante pour le narrateur ?",
        options: [
          "Le pain et les fraises ont été mangés alors que la carafe en cristal est restée pleine.",
          "Il remarque des traces noires sur le loquet de la fenêtre, preuve d’une intrusion.",
          "L’eau et le lait ont entièrement été bus bien que la porte soit restée fermée à clé et qu’aucune trace noire n’apparaisse.",
          "Une rose fraîchement cueillie dans le jardin a été posée sur sa table de nuit.",
        ],
        correctIndex: 2,
        explanation:
          "The food was intact and « les draps ne portaient aucune tache noire, mais toute l’eau et tout le lait avaient disparu ! »",
        explanationPt:
          "A comida estava intacta e « les draps ne portaient aucune tache noire, mais toute l’eau et tout le lait avaient disparu ! »",
      },
    ],
    // Chapitre 3 : Devant le miroir vide
    [
      {
        question:
          "Qu’est-ce qui persuade le narrateur que l’être invisible est arrivé à bord du navire brésilien en mai ?",
        options: [
          "Un marin du trois-mâts lui a envoyé une lettre pour le mettre en garde.",
          "Une revue scientifique évoque une épidémie au Brésil liée à des créatures invisibles buvant de l’eau et du lait.",
          "Il trouve un journal brésilien ouvert sur son fauteuil dont les pages se tournent toutes seules.",
          "Des voisins de Rouen lui racontent avoir vu d’étranges silhouettes descendre des bateaux.",
        ],
        correctIndex: 1,
        explanation:
          "The journal describes « une province du Brésil » where residents fear « des êtres invisibles qui se nourrissent d’eau et de lait ».",
        explanationPt:
          "A revista descreve « une province du Brésil » onde moradores temem « des êtres invisibles qui se nourrissent d’eau et de lait ».",
      },
      {
        question:
          "Que se passe-t-il lorsque le narrateur se retourne brusquement vers l’armoire à glace, et quelle conclusion en tire-t-il ?",
        options: [
          "La vitre se fissure en pleine lumière, ce qui prouve que l’être veut détruire sa maison.",
          "Il aperçoit un visage sombre derrière lui et décide de quitter la France en bateau.",
          "La pièce plonge dans le noir, ce qui le convainc que la fatigue a abîmé sa vue.",
          "Son image disparaît derrière un corps invisible, ce qui lui fait craindre la fin prochaine du règne humain.",
        ],
        correctIndex: 3,
        explanation:
          "Shocked that « je ne me suis pas vu dans le miroir ! », he concludes « que le règne de l’homme touche peut-être à sa fin ».",
        explanationPt:
          "Chocado porque « je ne me suis pas vu dans le miroir ! », ele conclui « que le règne de l’homme touche peut-être à sa fin ».",
      },
    ],
  ],

  "fr-classic-belle-bete": [
    // Chapitre 1 : La rose du palais
    [
      {
        question:
          "En quoi la demande de la Belle avant le départ de son père en ville est-elle différente de celle de ses sœurs aînées ?",
        options: [
          "Alors que ses sœurs réclament des bijoux, la Belle demande des livres de la ville.",
          "Alors que ses sœurs réclament de l’argent, la Belle lui demande de rester à la campagne.",
          "Alors que ses sœurs souhaitent des robes de soie, la Belle ne veut qu’une modeste rose.",
          "Alors que ses sœurs souhaitent des invitations à des bals, la Belle demande des vêtements chauds pour l’hiver.",
        ],
        correctIndex: 2,
        explanation:
          "The text contrasts them directly: « ses deux aînées lui demandèrent des robes de soie, mais la Belle ne voulut qu’une simple rose ».",
        explanationPt:
          "O texto contrasta os pedidos diretamente: « ses deux aînées lui demandèrent des robes de soie, mais la Belle ne voulut qu’une simple rose ».",
      },
      {
        question:
          "Pourquoi la Bête menace-t-elle le marchand de mort le lendemain matin après l’avoir accueilli ?",
        options: [
          "Parce que le marchand a cueilli une fleur dans son jardin après avoir profité de son hospitalité.",
          "Parce que le marchand est entré dans le palais sans frapper pendant la tempête de neige.",
          "Parce que le marchand a essayé de prendre un cheval dans les écuries du palais à l’aube.",
          "Parce que le marchand a refusé d’amener ses filles aînées dans la forêt.",
        ],
        correctIndex: 0,
        explanation:
          "The furious Beast accuses him: « Je vous ai sauvé la vie, et vous volez mes roses ! »",
        explanationPt:
          "A Fera furiosa o acusa: « Je vous ai sauvé la vie, et vous volez mes roses ! »",
      },
    ],
    // Chapitre 2 : Les dîners avec la Bête
    [
      {
        question:
          "Pourquoi la Belle décide-t-elle aussitôt de se rendre au palais de la Bête à la place de son père ?",
        options: [
          "Elle espère retrouver la fortune perdue de son père dans ce palais enchanté.",
          "Ses sœurs aînées la poussent à partir afin de garder la maison de campagne.",
          "Elle a très envie de découvrir la grande bibliothèque et le clavecin décrits par son père.",
          "Elle se sent responsable à cause de la rose et souhaite épargner la vie de son père.",
        ],
        correctIndex: 3,
        explanation:
          "She declares bravely: « C’est à cause de ma rose que ce malheur est arrivé... J’irai au palais de la Bête pour vous sauver, mon père. »",
        explanationPt:
          "Ela declara com coragem: « C’est à cause de ma rose que ce malheur est arrivé... J’irai au palais de la Bête pour vous sauver, mon père. »",
      },
      {
        question:
          "Comment les sentiments de la Belle envers la Bête évoluent-ils au fil de leurs dîners du soir ?",
        options: [
          "Elle reste terrifiée par lui et ne lui parle que pour savoir quand elle pourra rentrer.",
          "Sa peur du début laisse place à une véritable affection lorsqu’elle découvre sa douceur et sa courtoisie.",
          "Elle accepte immédiatement sa demande en mariage après avoir admiré ses nouveaux appartements.",
          "Elle se lasse de son silence et demande à prendre ses repas seule dans sa bibliothèque.",
        ],
        correctIndex: 1,
        explanation:
          "Seeing his « politesse, de bonté et de simplicité », she looks forward to dinner because « ses conversations lui réchauffaient le cœur ».",
        explanationPt:
          "Ao notar sua « politesse, de bonté et de simplicité », ela aguarda o jantar com prazer pois « ses conversations lui réchauffaient le cœur ».",
      },
    ],
    // Chapitre 3 : Le charme rompu
    [
      {
        question:
          "Pourquoi la Belle reste-t-elle loin du palais plus longtemps que la semaine promise ?",
        options: [
          "L’état de santé de son père s’aggrave et exige sa présence pendant dix jours.",
          "Elle perd son anneau magique et ne peut pas revenir avant de le retrouver.",
          "Ses sœurs jalouses jouent la comédie en pleurant pour la garder quelques jours supplémentaires.",
          "Elle oublie l’avertissement de la Bête en retrouvant les plaisirs de la vie à la campagne.",
        ],
        correctIndex: 2,
        explanation:
          "Her sisters, « jalouses de son bonheur, firent semblant de pleurer pour la retenir quelques jours de plus ».",
        explanationPt:
          "Suas irmãs, « jalouses de son bonheur, firent semblant de pleurer pour la retenir quelques jours de plus ».",
      },
      {
        question:
          "Selon le prince à la fin du récit, qu’est-ce qui a finalement brisé le sort de la méchante fée ?",
        options: [
          "Le fait que la Belle privilégie la générosité intérieure plutôt que l’apparence physique.",
          "Le fait que l’anneau magique ramène la Belle dans le jardin avant l’aube.",
          "Le fait que le marchand retrouve la santé dès qu’il a revu la Belle.",
          "Le fait que la Belle promette une amitié sincère à la Bête pendant leurs dîners.",
        ],
        correctIndex: 0,
        explanation:
          "The prince thanks Beauty for breaking the spell « en choisissant la bonté du cœur plutôt que la beauté du visage ».",
        explanationPt:
          "O príncipe agradece a Bela por quebrar o feitiço « en choisissant la bonté du cœur plutôt que la beauté du visage ».",
      },
    ],
  ],

  "fr-classic-tour-du-monde": [
    // Chapitre 1 : Un gentleman réglé comme une horloge
    [
      {
        question:
          "Pourquoi Phileas Fogg venait-il de renvoyer son ancien domestique le 2 octobre ?",
        options: [
          "Le domestique était arrivé avec quatre minutes de retard pour le thé du matin.",
          "Le domestique lui avait servi de l’eau pour se raser à 84 degrés au lieu de 86.",
          "Le domestique avait oublié d’afficher l’emploi du temps quotidien dans la garde-robe.",
          "Le domestique avait refusé de l’accompagner jusqu’au Reform-Club.",
        ],
        correctIndex: 1,
        explanation:
          "Fogg dismissed him « pour lui avoir apporté de l’eau de rasage à quatre-vingt-quatre degrés au lieu de quatre-vingt-six ».",
        explanationPt:
          "Fogg o dispensou « pour lui avoir apporté de l’eau de rasage à quatre-vingt-quatre degrés au lieu de quatre-vingt-six ».",
      },
      {
        question:
          "Pourquoi Passepartout pousse-t-il un soupir de soulagement après avoir lu l’emploi du temps dans l’armoire ?",
        options: [
          "Il comprend qu’il aura tous ses après-midi libres pendant les sorties de Fogg.",
          "Il trouve ce poste beaucoup moins strict que son ancien métier de pompier à Paris.",
          "Il remarque que Fogg n’a besoin de ses services que jusqu’à 20 h 23 chaque soir.",
          "Aspirant à une existence paisible, il se dit qu’un maître aussi réglé ne voyage certainement pas.",
        ],
        correctIndex: 3,
        explanation:
          "Dreaming of « une vie calme et rangée », Passepartout tells himself with relief: « Voici un homme qui ne voyage certainement jamais ! »",
        explanationPt:
          "Sonhando com « une vie calme et rangée », Passepartout pensa aliviado: « Voici un homme qui ne voyage certainement jamais ! »",
      },
    ],
    // Chapitre 2 : Vingt mille livres sur la table
    [
      {
        question:
          "Pourquoi Andrew Stuart doute-t-il qu’un tour du monde en quatre-vingts jours soit réellement réalisable ?",
        options: [
          "Il estime que les calculs théoriques ne tiennent pas compte des intempéries, des naufrages ni des retards de train.",
          "Il affirme que le tableau du journal oublie plusieurs liaisons maritimes en paquebot.",
          "Il juge qu’aucun voyageur ne peut emporter assez de billets pour un trajet aussi long.",
          "Il doute que Fogg puisse quitter Londres à temps pour attraper le train du soir vers Douvres.",
        ],
        correctIndex: 0,
        explanation:
          "Stuart laughs and replies: « En théorie, monsieur Fogg ! Mais vous oubliez le mauvais temps, les vents contraires, les naufrages et les trains en retard ! »",
        explanationPt:
          "Stuart ri e responde: « En théorie, monsieur Fogg ! Mais vous oubliez le mauvais temps, les vents contraires, les naufrages et les trains en retard ! »",
      },
      {
        question:
          "Quelle somme Phileas Fogg met-il en jeu dans son pari, et quand promet-il de revenir ?",
        options: [
          "Quatre mille livres, en jurant de rentrer quatre-vingts jours après le lendemain matin.",
          "Cinquante-cinq mille livres, soit le montant dérobé à la Banque d’Angleterre.",
          "Vingt mille livres, en assurant qu’il sera rentré le samedi 21 décembre à huit heures quarante-cinq.",
          "Vingt mille livres, en promettant de revenir au club le soir du réveillon du Nouvel An.",
        ],
        correctIndex: 2,
        explanation:
          "Fogg stakes « vingt mille livres » and promises « je serai de retour dans ce salon le samedi 21 décembre à la même heure ! »",
        explanationPt:
          "Fogg arrisca « vingt mille livres » e promete « je serai de retour dans ce salon le samedi 21 décembre à la même heure ! »",
      },
    ],
    // Chapitre 3 : Départ à huit heures quarante-cinq
    [
      {
        question:
          "Comment Phileas Fogg réagit-il quand Passepartout s’aperçoit qu’il a laissé le bec de gaz allumé dans sa chambre ?",
        options: [
          "Il demande à un membre du Reform-Club de retourner à Savile Row avec la clé.",
          "Il retarde le départ pour permettre à Passepartout de courir l’éteindre chez eux.",
          "Il gronde Passepartout avec colère et menace de le renvoyer dès leur arrivée à Calais.",
          "Il garde tout son sang-froid et lui répond simplement que le gaz restera à ses frais.",
        ],
        correctIndex: 3,
        explanation:
          "Fogg responds « imperturbablement »: « Très bien, mon garçon... il brûlera à votre compte. »",
        explanationPt:
          "Fogg responde « imperturbablement »: « Très bien, mon garçon... il brûlera à votre compte. »",
      },
      {
        question:
          "Quelle menace inattendue plane déjà sur Phileas Fogg lorsque le train quitte Charing Cross ?",
        options: [
          "Un épais brouillard sur la Manche risque d’annuler la traversée vers Calais.",
          "La police de Scotland Yard le soupçonne déjà d’être l’auteur du vol à la Banque d’Angleterre.",
          "Fogg constate qu’il a emporté un indicateur ferroviaire périmé pour l’Europe.",
          "Les membres du Reform-Club contestent le pari parce que Fogg part sans malles.",
        ],
        correctIndex: 1,
        explanation:
          "Fogg leaves calmly, « ignorant déjà que la police de Scotland Yard le soupçonnait d’être le voleur de la Banque d’Angleterre ».",
        explanationPt:
          "Fogg parte tranquilamente, « ignorant déjà que la police de Scotland Yard le soupçonnait d’être le voleur de la Banque d’Angleterre ».",
      },
    ],
  ],

  // =========================================================================
  // FRENCH MULTI-GENRE ORIGINAL MINI-BOOKS (2 books, 4 chapters each, 2 Qs/ch)
  // =========================================================================
  "fr-orig-montmartre-atelier": [
    // Chapitre 1 : Sous la verrière poussiéreuse
    [
      {
        question:
          "Pourquoi Camille ouvre-t-elle l’atelier du dernier étage au 14, rue Norvins après près de quarante ans ?",
        options: [
          "Elle a été missionnée pour recenser le contenu de l’atelier avant le début d’un chantier.",
          "Elle a hérité de ce lieu d’un peintre qui habitait près de la place du Tertre.",
          "Elle recherche un fusain précis réclamé par un musée.",
          "Elle envisage de louer cette pièce lumineuse pour y installer son propre atelier de restauration.",
        ],
        correctIndex: 0,
        explanation:
          "Camille, a young painting conservator, is « Chargée d’en dresser l’inventaire avant des travaux ».",
        explanationPt:
          "Camille, jovem restauradora de quadros, está « Chargée d’en dresser l’inventaire avant des travaux ».",
      },
      {
        question:
          "Où Camille découvre-t-elle le dessin au fusain de 1924 et la petite plaque en laiton ?",
        options: [
          "À l’intérieur d’un cadre doré poussiéreux rangé sous la verrière nord.",
          "Dans une boîte en bois posée à côté des tubes de peinture à l’huile séchés.",
          "Glissés au dos d’une grande toile de toits sans cadre, entre la toile et le châssis en bois.",
          "Épinglés sur le devant d’un tableau représentant le Sacré-Cœur en hiver.",
        ],
        correctIndex: 2,
        explanation:
          "Checking the peeling backing paper, Camille sees that « Entre la toile et le bois, quelqu’un a glissé une feuille pliée en quatre ».",
        explanationPt:
          "Ao verificar o papel descolando no verso, Camille vê que « Entre la toile et le bois, quelqu’un a glissé une feuille pliée en quatre ».",
      },
    ],
    // Chapitre 2 : La piste de l'encadreur
    [
      {
        question:
          "Pourquoi Lucie Valmont a-t-elle dû abandonner son atelier de Montmartre en 1926 ?",
        options: [
          "Elle ne pouvait plus payer la location d’un casier en bois dans le passage des Abbesses.",
          "Elle s’est brouillée avec un marchand d’art qui exigeait de faire signer ses œuvres par un homme.",
          "L’humidité de la rue Norvins a abîmé la plupart de ses portraits.",
          "Un grand musée lyonnais l’a invitée à s’installer à Lyon pour y peindre des portraits.",
        ],
        correctIndex: 1,
        explanation:
          "Monsieur Delacroix recounts that she left « après une mauvaise querelle avec un marchand de tableaux qui voulait signer ses toiles sous un nom d’homme ».",
        explanationPt:
          "Monsieur Delacroix conta que ela partiu « après une mauvaise querelle avec un marchand de tableaux qui voulait signer ses toiles sous un nom d’homme ».",
      },
      {
        question:
          "Comment monsieur Delacroix parvient-il à retrouver le nom de la personne qui louait le casier 17 ?",
        options: [
          "Il reconnaît la signature de Lucie Valmont sur un cadre accroché dans sa boutique.",
          "Il retrouve derrière le comptoir la clé d’origine portant son nom.",
          "Il téléphone à la conservatrice du musée des vignes pour vérifier l’adresse.",
          "Il consulte la page 42 du grand cahier vert des années 1920 tenu par son grand-père.",
        ],
        correctIndex: 3,
        explanation:
          "He brings out « un épais registre à couverture verte datant des années vingt » and finds « Casier 17 : Lucie Valmont » on « la page 42 ».",
        explanationPt:
          "Ele pega « un épais registre à couverture verte datant des années vingt » e encontra « Casier 17 : Lucie Valmont » na « page 42 ».",
      },
    ],
    // Chapitre 3 : Le carton oublié
    [
      {
        question:
          "D’après le carnet de Lucie Valmont, pourquoi a-t-elle dissimulé son autoportrait au fusain derrière le tableau sous la pluie ?",
        options: [
          "Pour préserver ce dessin fragile de l’humidité lors de son déménagement à Lyon.",
          "Pour empêcher le musée de séparer l’esquisse de ses douze gouaches.",
          "Pour que celui ou celle qui retrouverait ses toits bleus sache qu’ils sont l’œuvre d’une femme indépendante.",
          "Parce que le marchand d’art lui interdisait d’exposer des portraits dans son atelier.",
        ],
        correctIndex: 2,
        explanation:
          "She wrote: « Si quelqu’un retrouve un jour mes toits bleus, qu’il sache que cette main n’appartenait à aucun maître célèbre, mais à une femme libre. »",
        explanationPt:
          "Ela escreveu: « Si quelqu’un retrouve un jour mes toits bleus, qu’il sache que cette main n’appartenait à aucun maître célèbre, mais à une femme libre. »",
      },
      {
        question:
          "Comment Hélène confirme-t-elle que la toile non signée de la rue Norvins appartient bien à Lucie Valmont ?",
        options: [
          "Elle compare la touche des douze gouaches avec la photo prise par Camille et constate qu’elle est exactement la même.",
          "Elle découvre une plaque de casier identique attachée au ruban noir du carton.",
          "Elle trouve dans le carnet un reçu d’encadrement établi par le grand-père de monsieur Delacroix.",
          "Elle remarque qu’une des gouaches reproduit en miniature le fusain du Sacré-Cœur.",
        ],
        correctIndex: 0,
        explanation:
          "Looking back and forth between the gouaches and Camille’s photo, Hélène confirms « Les coups de pinceau sont identiques, vifs et vibrants ».",
        explanationPt:
          "Comparando os guaches com a foto de Camille, Hélène confirma: « Les coups de pinceau sont identiques, vifs et vibrants ».",
      },
    ],
    // Chapitre 4 : La lumière retrouvée
    [
      {
        question:
          "Pourquoi l’arrière-petite-nièce de Lucie Valmont a-t-elle fait le voyage depuis Lyon pour le vernissage ?",
        options: [
          "Elle a apporté d’autres carnets de Lucie depuis Lyon pour en faire don au musée.",
          "Monsieur Delacroix l’a retrouvée grâce à une ancienne adresse inscrite dans son registre.",
          "Camille l’a invitée à assister au dernier nettoyage du vernis jauni.",
          "Elle a découvert l’histoire dans un journal et a voulu admirer les œuvres de cette aïeule dont elle ignorait presque tout.",
        ],
        correctIndex: 3,
        explanation:
          "She arrived « tout exprès de Lyon après avoir lu un article dans la presse : elle ignorait presque tout de cette aïeule peintre ».",
        explanationPt:
          "Ela chegou « tout exprès de Lyon après avoir lu un article dans la presse : elle ignorait presque tout de cette aïeule peintre ».",
      },
      {
        question:
          "Quelle pensée accompagne Camille lorsqu’elle quitte le musée sous une pluie fine ?",
        options: [
          "Le Montmartre d’aujourd’hui ne ressemble plus aux couleurs peintes par Lucie un siècle plus tôt.",
          "Certains secrets enfouis attendent seulement qu’une personne attentive les fasse réapparaître au grand jour.",
          "L’atelier de la rue Norvins cache sans doute encore d’autres toiles sans signature.",
          "Le travail de restauration en laboratoire a bien plus de valeur que les recherches en archives.",
        ],
        correctIndex: 1,
        explanation:
          "Smiling at the gleaming rooftops, Camille reflects that « certains secrets attendent simplement qu’une main attentive vienne les remettre en pleine lumière ».",
        explanationPt:
          "Sorrindo diante dos telhados reluzentes, Camille pensa que « certains secrets attendent simplement qu’une main attentive vienne les remettre en pleine lumière ».",
      },
    ],
  ],

  "fr-orig-phare-bretagne": [
    // Chapitre 1 : La pointe de granit
    [
      {
        question:
          "Quels phénomènes inhabituels accompagnent l’arrivée du brouillard de novembre autour du phare ?",
        options: [
          "D’immenses vagues de l’Atlantique frappent la tour en granit et font trembler l’escalier.",
          "Les lampes à huile s’éteignent tandis que de gros nuages sombres cachent la lune.",
          "Une brume argentée luit doucement, sent le sel et le bois humide, et fait tourner l’aiguille de la boussole sans relâche.",
          "Des nuées d’oiseaux marins se rassemblent devant les vitres en criant au-dessus de la lande.",
        ],
        correctIndex: 2,
        explanation:
          "The fog « brille légèrement sous la lune », smells of salt and damp timber, and « l’aiguille de la boussole... se met à tourner sans s’arrêter ».",
        explanationPt:
          "O nevoeiro « brille légèrement sous la lune », cheira a sal e madeira molhada e « l’aiguille de la boussole... se met à tourner sans s’arrêter ».",
      },
      {
        question:
          "Pourquoi Yannick propose-t-il à Erwan de monter avec lui dans la salle de la lanterne cette nuit-là ?",
        options: [
          "Il estime que le moment est venu de lui révéler la véritable mission du phare.",
          "Il a besoin d’aide pour nettoyer les vitres couvertes d’embruns et faire briller le cuivre.",
          "Il souhaite qu’Erwan vérifie les réserves d’huile avant les tempêtes d’hiver.",
          "Il veut voir si la boussole affolée fonctionne de nouveau normalement au sommet de la tour.",
        ],
        correctIndex: 0,
        explanation:
          "Setting down his tea, Yannick tells Erwan: « Il est temps que tu voies ce que ce phare protège vraiment. »",
        explanationPt:
          "Pousando o chá, Yannick diz a Erwan: « Il est temps que tu voies ce que ce phare protège vraiment. »",
      },
    ],
    // Chapitre 2 : Les voiles de silence
    [
      {
        question:
          "Selon Yannick, que représentent les voiliers silencieux qui glissent dans la brume argentée ?",
        options: [
          "Des esprits inquiets cherchant à attirer les bateaux de pêche vers les falaises sombres.",
          "Des illusions d’optique produites lorsque la lune éclaire le prisme d’ambre.",
          "Des pêcheurs bretons qui rentrent discrètement au port moteurs coupés.",
          "Des bateaux disparus jadis en mer et les pensées que leurs équipages ont voulu adresser aux leurs.",
        ],
        correctIndex: 3,
        explanation:
          "Yannick explains gently: « Ce sont des navires perdus autrefois dans la tempête, et les pensées que les marins ont voulu renvoyer chez eux. »",
        explanationPt:
          "Yannick explica com suavidade: « Ce sont des navires perdus autrefois dans la tempête, et les pensées que les marins ont voulu renvoyer chez eux. »",
      },
      {
        question:
          "Que se passe-t-il lorsqu’un des petits voiliers approche de la falaise dans le rayon doré ?",
        options: [
          "Son équipage lance un salut par-dessus les vagues avant de repartir au large.",
          "Son fanal clignote deux fois en signe de gratitude, puis le bateau s’efface en gouttelettes dorées.",
          "Il jette l’ancre près des rochers de granit et reste visible jusqu’au lever du jour.",
          "Le prisme d’ambre s’arrête un court instant et la brume argentée recouvre le voilier.",
        ],
        correctIndex: 1,
        explanation:
          "As it nears the cliff, « sa lanterne clignote deux fois comme un merci silencieux, puis il se dissout lentement en gouttelettes dorées ».",
        explanationPt:
          "Ao se aproximar do penhasco, « sa lanterne clignote deux fois comme un merci silencieux, puis il se dissout lentement en gouttelettes dorées ».",
      },
    ],
    // Chapitre 3 : La tempête de janvier
    [
      {
        question:
          "Pourquoi Erwan doit-il monter seul réparer la lanterne pendant la tempête de janvier ?",
        options: [
          "Yannick a glissé dans l’escalier humide en allant chercher du carburant et s’est fait une grosse entorse à la cheville.",
          "Yannick est sorti sur la pointe pour faire signe aux bateaux d’éviter les récifs.",
          "Yannick voulait tester la capacité d’Erwan à gérer seul une situation d’urgence.",
          "Une vitre brisée a bloqué Yannick dans la réserve du troisième étage.",
        ],
        correctIndex: 0,
        explanation:
          "While heading down for fuel, « Yannick glisse sur une marche humide et se foule gravement la cheville ».",
        explanationPt:
          "Ao descer para buscar combustível, « Yannick glisse sur une marche humide et se foule gravement la cheville ».",
      },
      {
        question:
          "À quels deux obstacles Erwan est-il confronté en arrivant dans la salle de la lanterne ?",
        options: [
          "Le prisme d’ambre s’est fendu en deux et la réserve d’huile est vide.",
          "La porte de la lanterne est bloquée par le gel et il a laissé tomber sa boîte à outils dans l’escalier.",
          "Du givre épais immobilise l’engrenage en laiton et le vent qui entre par une vitre fissurée éteint ses deux premières allumettes.",
          "L’écume a inondé le sol et la grande lentille en verre s’est détachée.",
        ],
        correctIndex: 2,
        explanation:
          "He finds that « Un éclat de givre épais bloque la roue dentée en laiton, et le vent qui s’engouffre par une vitre fêlée éteint ses deux premières allumettes ».",
        explanationPt:
          "Ele vê que « Un éclat de givre épais bloque la roue dentée en laiton, et le vent qui s’engouffre par une vitre fêlée éteint ses deux premières allumettes ».",
      },
    ],
    // Chapitre 4 : La relève de la lumière
    [
      {
        question:
          "Comment Erwan réussit-il à rallumer la lampe avec sa toute dernière allumette ?",
        options: [
          "Il cale le coffre en chêne contre la vitre fissurée pour couper la rafale.",
          "Il enlève sa veste en laine pour abriter la lampe du vent.",
          "Il trempe l’allumette dans de l’huile tiède pour que la flamme résiste au froid.",
          "Il descend la mèche dans l’escalier en colimaçon pour l’allumer à l’abri.",
        ],
        correctIndex: 1,
        explanation:
          "With one match left, « Erwan retire sa veste de laine pour protéger la lampe du courant d’air » before striking it.",
        explanationPt:
          "Com apenas um fósforo restante, « Erwan retire sa veste de laine pour protéger la lampe du courant d’air » antes de riscá-lo.",
      },
      {
        question:
          "Que signifie le geste de Yannick lorsqu’il remet la petite clé en laiton à Erwan au petit matin ?",
        options: [
          "Il demande à Erwan d’enfermer le prisme d’ambre jusqu’à l’hiver suivant.",
          "Il accorde à Erwan quelques jours de repos sur le continent après cette nuit épuisante.",
          "Il prévoit de fermer le phare maintenant que les navires sont hors de danger.",
          "Il reconnaît qu’Erwan a dépassé le stade d’apprenti et devient officiellement le nouveau gardien du phare.",
        ],
        correctIndex: 3,
        explanation:
          "Handing over the key, Yannick smiles: « Tu n’es plus un simple apprenti, Erwan... Ce phare a trouvé son nouveau gardien. »",
        explanationPt:
          "Ao entregar a chave, Yannick sorri: « Tu n’es plus un simple apprenti, Erwan... Ce phare a trouvé son nouveau gardien. »",
      },
    ],
  ],

  // =========================================================================
  // FRENCH MULTI-GENRE SHORT READS (6 standalone pieces, 1 chapter, 3 Qs each)
  // =========================================================================
  "fr-short-chat-librairie": [
    [
      {
        question:
          "Où Montaigne aime-t-il particulièrement faire la sieste dans la librairie bordelaise ?",
        options: [
          "Sur le comptoir en bois, à côté des recueils de poésie.",
          "Sur les pavés de la rue, juste devant les volets en bois.",
          "Sur les livres d’histoire empilés tout près de la fenêtre au soleil.",
          "Sur l’étagère du haut, à côté des romans de voyage à couverture bleue.",
        ],
        correctIndex: 2,
        explanation:
          "The passage notes that « Montaigne adore faire la sieste sur la pile de livres d’histoire, juste à côté de la fenêtre ensoleillée ».",
        explanationPt:
          "O texto conta que « Montaigne adore faire la sieste sur la pile de livres d’histoire, juste à côté de la fenêtre ensoleillée ».",
      },
      {
        question:
          "Comment Montaigne aide-t-il l’étudiant timide qui cherche un cadeau le mardi après-midi ?",
        options: [
          "Il s’installe face à un petit roman de voyage bleu et pose la patte dessus en ronronnant.",
          "Il suit l’étudiant jusque dans la rue jusqu’à ce que le jeune homme décide de revenir.",
          "Il fait tomber un recueil de poésie de l’étagère pour attirer son attention.",
          "Il conduit la libraire auprès de lui pour qu’elle conseille un livre d’histoire.",
        ],
        correctIndex: 0,
        explanation:
          "Montaigne comes « s’asseoir devant un petit roman de voyage à la couverture bleue et a posé sa patte dessus en ronronnant ».",
        explanationPt:
          "Montaigne vai « s’asseoir devant un petit roman de voyage à la couverture bleue et a posé sa patte dessus en ronronnant ».",
      },
      {
        question:
          "D’après le dernier paragraphe, quel effet inattendu Montaigne a-t-il sur les visiteurs ?",
        options: [
          "Les habitués restent après la fermeture uniquement pour lui donner des friandises.",
          "Les lecteurs hésitants évitent le rayon histoire pour ne pas le déranger.",
          "Les clients réclament surtout des récits de voyage depuis l’anecdote de l’étudiant.",
          "De nombreux passants entrent d’abord pour saluer le chat et finissent par acheter un livre.",
        ],
        correctIndex: 3,
        explanation:
          "Thanks to Montaigne, « beaucoup de gens entrent d’abord pour dire bonjour au chat, et repartent finalement avec une belle histoire sous le bras ».",
        explanationPt:
          "Graças a Montaigne, « beaucoup de gens entrent d’abord pour dire bonjour au chat, et repartent finalement avec une belle histoire sous le bras ».",
      },
    ],
  ],

  "fr-short-train-nuit": [
    [
      {
        question:
          "Qui partage le compartiment avec le narrateur, et comment engagent-ils la conversation ?",
        options: [
          "Un contrôleur qui discute avec le narrateur avant le départ de Paris-Austerlitz.",
          "Une professeure de musique retraitée qui lui offre gentiment une tasse de tisane chaude.",
          "Une jeune voyageuse en route pour Nice qui lui prête un roman.",
          "Une étudiante en musique rendant visite à sa mère qui partage ses biscuits avant de dormir.",
        ],
        correctIndex: 1,
        explanation:
          "The neighbor is « une professeure de musique à la retraite » who takes out « un thermos de tisane à la verveine et me propose gentiment un gobelet chaud ».",
        explanationPt:
          "A vizinha é « une professeure de musique à la retraite » que tira « un thermos de tisane à la verveine et me propose gentiment un gobelet chaud ».",
      },
      {
        question:
          "Qu’est-ce qui aide le narrateur à s’endormir profondément sur la couchette du haut après vingt-trois heures ?",
        options: [
          "Le bruit continu de la pluie fine contre la vitre du train.",
          "Un air doux fredonné par la professeure retraitée avant d’éteindre la lumière.",
          "La fatigue d’avoir traversé la gare de Paris-Austerlitz avec des valises lourdes.",
          "Le balancement régulier du train sur les rails, qui le berce comme une chanson douce.",
        ],
        correctIndex: 3,
        explanation:
          "Stretched out on the upper bunk, the narrator listens to « le rythme régulier des rails qui ressemble à une berceuse ».",
        explanationPt:
          "Deitado na beliche superior, o narrador escuta « le rythme régulier des rails qui ressemble à une berceuse ».",
      },
      {
        question:
          "Pourquoi le narrateur compare-t-il le voyage en train de nuit au fait de « se réveiller dans un autre monde » ?",
        options: [
          "Parti de Paris sous la pluie le soir, il ouvre le store à sept heures devant la Méditerranée ensoleillée, les rochers rouges et les palmiers.",
          "Dormir dans un compartiment à quatre couchettes fait perdre la notion du temps.",
          "Les souvenirs d’été de la professeure retraitée lui donnent l’impression de voyager dans le passé.",
          "Les villages endormis aperçus au loin derrière le rideau semblent hors du temps.",
        ],
        correctIndex: 0,
        explanation:
          "Raising the blind in golden light, the narrator sees « la mer Méditerranée brille juste au bord de la voie ferrée, entourée de rochers rouges et de palmiers ».",
        explanationPt:
          "Ao levantar a persiana sob a luz dourada, o narrador vê que « la mer Méditerranée brille juste au bord de la voie ferrée, entourée de rochers rouges et de palmiers ».",
      },
    ],
  ],

  "fr-short-fromagerie": [
    [
      {
        question:
          "Selon madame Bernard, pourquoi les meules de comté reposent-elles sur des planches d’épicéa brut dans la cave ?",
        options: [
          "Parce que l’épicéa absorbe toute l’humidité et garde le sol de la cave sec.",
          "Parce que le bois brut accélère l’affinage afin que le fromage soit prêt en quelques mois.",
          "Parce que ce bois échange avec le fromage et développe ses saveurs douces aux notes de noisette.",
          "Parce que ces planches donnent au fromage d’hiver la même teinte dorée qu’à celui d’été.",
        ],
        correctIndex: 2,
        explanation:
          "Madame Bernard explains: « Le bois respire avec le fromage... C’est lui qui donne son caractère doux et noisetté à la pâte. »",
        explanationPt:
          "Madame Bernard explica: « Le bois respire avec le fromage... C’est lui qui donne son caractère doux et noisetté à la pâte. »",
      },
      {
        question:
          "Quelle est la différence entre un fromage fabriqué avec du lait d’été et un fromage d’hiver ?",
        options: [
          "Celui d’été est plus pâle et plus crémeux, tandis que celui d’hiver est doré avec des cristaux croquants.",
          "Celui d’été est jaune doré et fruité grâce aux fleurs des prés, alors que celui d’hiver est plus clair et plus fondant grâce au foin sec.",
          "Celui d’été reste derrière le comptoir en marbre, tandis que celui d’hiver mûrit sous terre.",
          "Celui d’été se déguste frais dès huit heures du matin, alors que celui d’hiver s’affine vingt-quatre mois.",
        ],
        correctIndex: 1,
        explanation:
          "Summer milk gives « une couleur jaune doré et des arômes fruités », whereas in winter « la pâte devient plus pâle et plus fondante ».",
        explanationPt:
          "O leite de verão dá « une couleur jaune doré et des arômes fruités », enquanto no inverno « la pâte devient plus pâle et plus fondante ».",
      },
      {
        question:
          "Que veut dire le narrateur dans la dernière phrase lorsqu’il parle de « lire le paysage d’une région entière dans une seule bouchée » ?",
        options: [
          "Que les emballages des fromages du Jura représentent souvent les villages de montagne voisins.",
          "Que les visiteurs peuvent découvrir toute l’histoire du village en passant simplement à huit heures.",
          "Que goûter du comté affiné donne au narrateur l’envie de partir randonner dans les alpages.",
          "Qu’une bouchée de ce fromage résume à elle seule les prairies, les saisons, le bois et le travail patient des artisans locaux.",
        ],
        correctIndex: 3,
        explanation:
          "After tasting the 24-month Comté, the narrator writes: « Comprendre ce savoir-faire patient, c’est presque lire le paysage d’une région entière dans une seule bouchée. »",
        explanationPt:
          "Após provar o comté de 24 meses, o narrador escreve: « Comprendre ce savoir-faire patient, c’est presque lire le paysage d’une région entière dans une seule bouchée. »",
      },
    ],
  ],

  "fr-short-lettre-grenier": [
    [
      {
        question:
          "Pourquoi Marcel n’a-t-il jamais envoyé la lettre écrite à Claire Aubert en juillet 1968 ?",
        options: [
          "Il craignait trop qu’elle refuse sa proposition de jouer ensemble à Paris.",
          "Il avait égaré l’enveloppe parmi de vieux journaux avant de retrouver son adresse à Lyon.",
          "Il avait déjà donné son accordéon et quitté le petit orchestre d’été en bord de mer.",
          "Il pensait que Claire était partie à l’étranger pour fonder sa propre école de musique.",
        ],
        correctIndex: 0,
        explanation:
          "Marcel confides that « il avait eu trop peur d’essuyer un refus et l’avait glissée dans son étui ».",
        explanationPt:
          "Marcel confidencia que « il avait eu trop peur d’essuyer un refus et l’avait glissée dans son étui ».",
      },
      {
        question:
          "Comment Léa parvient-elle à remettre son grand-père en contact avec Claire ?",
        options: [
          "Elle achète un timbre et poste la lettre de 1968 à l’ancienne adresse lyonnaise.",
          "Elle contacte d’anciens musiciens de l’orchestre normand pour obtenir des nouvelles.",
          "Elle effectue des recherches sur Internet le soir même et repère une école de musique créée à Lyon par Claire Aubert.",
          "Elle se rend à Lyon le week-end suivant pour remettre les partitions en main propre.",
        ],
        correctIndex: 2,
        explanation:
          "Determined, « Léa fait quelques recherches en ligne le soir même et retrouve la trace d’une école de musique à Lyon fondée par une Claire Aubert ».",
        explanationPt:
          "Decidida, « Léa fait quelques recherches en ligne le soir même et retrouve la trace d’une école de musique à Lyon fondée par une Claire Aubert ».",
      },
      {
        question:
          "Que se passe-t-il lorsque Claire rappelle trois jours plus tard ?",
        options: [
          "Elle demande à Marcel de lui envoyer l’enveloppe de 1968 pour les archives de son école.",
          "Elle n’a rien oublié de l’accordéoniste normand et propose à Marcel et Léa de venir jouer en duo le mois prochain.",
          "Elle explique qu’elle ne joue plus du piano et qu’elle peut seulement les recevoir pour le thé.",
          "Elle propose de venir en Normandie écouter le vieil accordéon de Marcel dans le grenier.",
        ],
        correctIndex: 1,
        explanation:
          "Claire « se souvenait parfaitement de l’accordéoniste normand, et elle invite Marcel et Léa à venir jouer un duo le mois suivant ».",
        explanationPt:
          "Claire « se souvenait parfaitement de l’accordéoniste normand, et elle invite Marcel et Léa à venir jouer un duo le mois suivant ».",
      },
    ],
  ],

  "fr-short-villes-sans-voitures": [
    [
      {
        question:
          "Contrairement aux inquiétudes de départ, que constatent de nombreux commerçants dans les centres historiques piétonnisés ?",
        options: [
          "Que seuls les touristes fréquentent encore ces quartiers une fois les avenues fermées.",
          "Que les contraintes de livraison obligent les petites boutiques à s’installer en périphérie.",
          "Que le calme des rues pousse les piétons à passer plus vite devant les terrasses ombragées.",
          "Que les promeneurs prennent davantage le temps de se balader et de s’arrêter lorsqu’ils se sentent en sécurité.",
        ],
        correctIndex: 3,
        explanation:
          "The text notes that « contrairement aux craintes initiales, beaucoup de commerces de proximité constatent que les passants flânent davantage lorsqu’ils se sentent en sécurité ».",
        explanationPt:
          "O texto destaca que « contrairement aux craintes initiales, beaucoup de commerces de proximité constatent que les passants flânent davantage lorsqu’ils se sentent en sécurité ».",
      },
      {
        question:
          "Pourquoi la réduction de la place accordée à la voiture suscite-t-elle encore de vifs débats ?",
        options: [
          "Les habitants des zones périurbaines, les artisans, les livreurs et les personnes à mobilité réduite craignent de ne plus pouvoir circuler facilement.",
          "Les cyclistes se plaignent que les nouvelles pistes le long de la Seine manquent d’ombre.",
          "Les riverains du centre regrettent l’animation du trafic automobile à Strasbourg et à Nantes.",
          "Les conducteurs de transports en commun alertent sur la saturation des lignes de tramway et de métro.",
        ],
        correctIndex: 0,
        explanation:
          "Suburban residents rely on cars far from transit, and « les artisans, les livreurs et les personnes à mobilité réduite rappellent qu’une ville sans voitures ne doit jamais devenir une ville inaccessible ».",
        explanationPt:
          "Moradores periurbanos dependem do carro longe do transporte coletivo, e « les artisans, les livreurs et les personnes à mobilité réduite rappellent qu’une ville sans voitures ne doit jamais devenir une ville inaccessible ».",
      },
      {
        question:
          "Quelle est la principale conclusion de l’auteur sur la manière dont les villes doivent réussir cette transition ?",
        options: [
          "Les municipalités doivent interdire immédiatement les voitures individuelles face à l’urgence climatique.",
          "Les municipalités doivent attendre que les habitants de périphérie choisissent d’eux-mêmes le vélo.",
          "Les villes doivent d’abord proposer des solutions fiables et justes, comme les transports collectifs et les parkings relais, avant de fermer des axes.",
          "Les villes devraient piétonniser uniquement les quais tout en laissant les rues commerçantes ouvertes aux voitures.",
        ],
        correctIndex: 2,
        explanation:
          "The author argues the goal is « d’inventer des alternatives fiables et équitables avant de fermer les rues... sans laisser personne sur le bord de la route ».",
        explanationPt:
          "O autor defende que o desafio é « d’inventer des alternatives fiables et équitables avant de fermer les rues... sans laisser personne sur le bord de la route ».",
      },
    ],
  ],

  "fr-short-festival-musique": [
    [
      {
        question:
          "Pourquoi le narrateur et ses amis sont-ils déçus vers vingt heures à Lyon ?",
        options: [
          "Le concert à l’intérieur de l’opéra affiche déjà complet à leur arrivée.",
          "Une forte pluie d’été contraint les musiciens de rue à tout ranger, et ils croient la soirée gâchée.",
          "La chorale amateur qu’ils voulaient écouter annule sa prestation près du Rhône.",
          "Le passage couvert près de l’opéra est trop bondé pour abriter tout le monde.",
        ],
        correctIndex: 1,
        explanation:
          "When « une averse d’été oblige les musiciens installés dehors à ranger vite leurs guitares », they feel disappointed « parce que nous pensions que la soirée était déjà terminée ».",
        explanationPt:
          "Quando « une averse d’été oblige les musiciens installés dehors à ranger vite leurs guitares », eles ficam decepcionados « parce que nous pensions que la soirée était déjà terminée ».",
      },
      {
        question:
          "Qu’est-ce qui rend la musique du trio de jazz si chaleureuse et vivante malgré l’absence de scène et d’amplificateurs ?",
        options: [
          "Les micros prêtés par les groupes installés sur la place voisine.",
          "Une petite estrade en bois déjà montée dans le passage couvert.",
          "Un groupe de choristes qui chante avec le saxophone et l’accordéon.",
          "La résonance naturelle des murs de pierre de la galerie couverte.",
        ],
        correctIndex: 3,
        explanation:
          "The narrator notes that « L’acoustique de la galerie en pierre rend leur musique incroyablement chaude et vivante ».",
        explanationPt:
          "O narrador observa que « L’acoustique de la galerie en pierre rend leur musique incroyablement chaude et vivante ».",
      },
      {
        question:
          "Comment le public réagit-il au concert de jazz improvisé sous la galerie ?",
        options: [
          "Environ cinquante personnes se rassemblent en tapant dans leurs mains, un couple âgé se met à danser et personne ne veut partir.",
          "Les passants applaudissent brièvement avant de rentrer vite chez eux tant que la pluie reste légère.",
          "Les commerçants voisins demandent au trio d’arrêter de jouer car le passage est bloqué.",
          "Les spectateurs persuadent le trio de retourner sur la place dès que les nuages s’écartent.",
        ],
        correctIndex: 0,
        explanation:
          "Soon « une cinquantaine de personnes... viennent écouter en battant la mesure », « Un couple âgé se met même à danser », and « personne n’a envie de rentrer ».",
        explanationPt:
          "Logo « une cinquantaine de personnes... viennent écouter en battant la mesure », « Un couple âgé se met même à danser » e « personne n’a envie de rentrer ».",
      },
    ],
  ],
};
