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
          "Why does Stéphanette come up the mountain to bring the provisions herself?",
        questionPt:
          "Por que Stéphanette sobe a montanha pessoalmente para levar as provisões?",
        options: [
          "Because she wanted to take shelter from the midday thunderstorm.",
          "Because her parents asked her to inspect the sheepfold after the rain.",
          "Because the farmhand was ill and her aunt had lost her way.",
          "Because the mule had wandered away from the farm toward the pastures.",
        ],
        optionsPt: [
          "Porque queria se abrigar da tempestade do meio-dia.",
          "Porque seus pais pediram que inspecionasse o curral depois da chuva.",
          "Porque o rapaz da fazenda estava doente e sua tia havia se perdido no caminho.",
          "Porque a mula havia escapado da fazenda em direção aos pastos.",
        ],
        correctIndex: 2,
        explanation:
          "Stéphanette smiles and explains « que le garçon était malade et que sa tante s’était trompée de chemin ».",
        explanationPt:
          "Stéphanette sorri e explica « que le garçon était malade et que sa tante s’était trompée de chemin ».",
      },
      {
        question:
          "What does the shepherd look forward to most whenever someone arrives from the valley?",
        questionPt:
          "O que o pastor mais aguarda sempre que alguém sobe do vale?",
        options: [
          "Hearing news about Stéphanette’s daily life and village festivities.",
          "Receiving fresh bread and cheese from the farm’s old aunt.",
          "Learning whether summer storms are expected over the hills.",
          "Finding out when he will be allowed to return to the farm.",
        ],
        optionsPt: [
          "Ouvir notícias sobre o dia a dia de Stéphanette e as festas da aldeia.",
          "Receber pão fresco e queijo trazidos pela tia idosa da fazenda.",
          "Saber se há previsão de tempestades de verão sobre as colinas.",
          "Descobrir quando poderá finalmente voltar para a fazenda.",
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
          "Why is Stéphanette forced to return to the shepherd’s camp as evening falls?",
        questionPt:
          "Por que Stéphanette é obrigada a voltar ao acampamento do pastor ao cair da noite?",
        options: [
          "Her mule refused to walk down the steep trail in the fading light.",
          "A second thunderstorm caught her halfway down the mountain slope.",
          "She realized she had left her cloak beside the shepherd’s sheepfold.",
          "The midday storm caused the river below to overflow and block her path.",
        ],
        optionsPt: [
          "Sua mula se recusou a descer a trilha íngreme com a pouca luz.",
          "Uma segunda tempestade a surpreendeu na metade da encosta.",
          "Ela percebeu que tinha esquecido seu casaco junto ao curral.",
          "A tempestade do meio-dia fez o rio lá embaixo transbordar e bloquear sua passagem.",
        ],
        correctIndex: 3,
        explanation:
          "Because of the storm, « la rivière en bas avait débordé et il était impossible de la traverser avant le matin ».",
        explanationPt:
          "Por causa da tempestade, « la rivière en bas avait débordé et il était impossible de la traverser avant le matin ».",
      },
      {
        question:
          "How does the shepherd react when Stéphanette worries about her parents?",
        questionPt:
          "Como o pastor reage quando Stéphanette fica preocupada com os pais?",
        options: [
          "He offers to hike down to the valley alone to warn her family.",
          "He reassures her, lights a fire to dry her shoes, and prepares warm milk and fresh cheese.",
          "He advises her to rest right away without eating so they can leave at dawn.",
          "He sends his dog Labri down the slope to check whether the water has dropped.",
        ],
        optionsPt: [
          "Ele se oferece para descer sozinho ao vale e avisar a família dela.",
          "Ele a tranquiliza, acende uma fogueira para secar seus sapatos e prepara leite quente com queijo fresco.",
          "Ele a aconselha a dormir logo sem comer para partirem ao amanhecer.",
          "Ele manda seu cão Labri descer a encosta para verificar se a água baixou.",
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
          "Why does Stéphanette leave the hut and come sit beside the shepherd by the fire?",
        questionPt:
          "Por que Stéphanette sai da cabana e vai se sentar ao lado do pastor junto ao fogo?",
        options: [
          "The hut feels too cold without a wool cloak to keep her warm.",
          "She wants to watch the sunrise over the valley before heading home.",
          "She cannot sleep because the straw rustles and a sheep occasionally bleats.",
          "She is frightened by a sudden wind rising across the Luberon hills.",
        ],
        optionsPt: [
          "A cabana está fria demais sem um manto de lã para aquecê-la.",
          "Ela quer ver o nascer do sol sobre o vale antes de voltar para casa.",
          "Ela não consegue dormir porque a palha faz barulho e uma ovelha bale de vez em quando.",
          "Ela se assusta com um vento repentino soprando pelas colinas do Luberon.",
        ],
        correctIndex: 2,
        explanation:
          "She could not sleep because « la paille faisait du bruit et un mouton bêlait parfois dans le parc ».",
        explanationPt:
          "Ela não conseguia dormir porque « la paille faisait du bruit et un mouton bêlait parfois dans le parc ».",
      },
      {
        question:
          "What does the narrator’s closing image of a stray star on his shoulder reveal about his feelings?",
        questionPt:
          "O que a imagem final de uma estrela desgarrada em seu ombro revela sobre os sentimentos do narrador?",
        options: [
          "He feels tender reverence, staying completely motionless until dawn so as not to wake her.",
          "He feels uneasy about the social distance separating him from his masters’ daughter.",
          "He worries that staying awake all night will make him neglect his flock at daybreak.",
          "He believes the shooting star warned that their peaceful night would end badly.",
        ],
        optionsPt: [
          "Ele sente terna reverência, ficando totalmente imóvel até o amanhecer para não acordá-la.",
          "Ele sente desconforto pela distância social que o separa da filha de seus patrões.",
          "Ele teme que passar a noite acordado o faça descuidar do rebanho ao amanhecer.",
          "Ele acredita que a estrela cadente anunciou que aquela noite tranquila terminaria mal.",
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
          "How does the narrator’s state of mind change between May 8 and May 25?",
        questionPt:
          "Como o estado de espírito do narrador muda entre 8 de maio e 25 de maio?",
        options: [
          "He moves from countryside boredom to excitement about visiting Rouen.",
          "He recovers from a short spring fever and regains his usual calm.",
          "He grows irritated by the noisy boats passing along the Seine.",
          "He shifts from sunlit serenity to sleepless terror of an unseen presence beside him.",
        ],
        optionsPt: [
          "Ele passa do tédio no campo à empolgação de visitar Rouen.",
          "Ele se recupera de uma breve febre de primavera e retoma sua calma habitual.",
          "Ele fica irritado com os barcos barulhentos que passam pelo Sena.",
          "Ele passa de uma serenidade ensolarada ao terror sem sono diante de uma presença invisível ao seu lado.",
        ],
        correctIndex: 3,
        explanation:
          "On May 8 « la vie entière paraissait claire et sûre », yet by May 25 he feels « la certitude atroce que quelqu’un se tient tout près de moi ».",
        explanationPt:
          "Em 8 de maio « la vie entière paraissait claire et sûre », mas em 25 de maio ele sente « la certitude atroce que quelqu’un se tient tout près de moi ».",
      },
      {
        question:
          "What catches the narrator’s eye on the Seine around eleven o’clock on May 8?",
        questionPt:
          "O que chama a atenção do narrador no Sena por volta das onze horas em 8 de maio?",
        options: [
          "Two English schooners anchoring directly in front of his garden gate.",
          "A gleaming white Brazilian three-masted ship that he waves to without knowing why.",
          "A silent vessel drifting without a crew through the evening mist.",
          "A passenger steamer carrying travelers away from the spires of Rouen.",
        ],
        optionsPt: [
          "Duas escunas inglesas ancorando bem em frente ao portão de seu jardim.",
          "Um reluzente navio brasileiro branco de três mastros ao qual ele acena sem saber por quê.",
          "Uma embarcação silenciosa deslizando sem tripulação pela neblina noturna.",
          "Um navio a vapor levando passageiros para longe dos campanários de Rouen.",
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
          "Why does the narrator rub black graphite on his hands before going to bed?",
        questionPt:
          "Por que o narrador esfrega grafite preto nas mãos antes de dormir?",
        options: [
          "To test whether he is sleepwalking and drinking the water himself during the night.",
          "To catch a household servant sneaking into his bedroom for food.",
          "To leave a mark on the invisible intruder if it touches him in his sleep.",
          "To prove to his neighbors that someone unlocked his bedroom door.",
        ],
        optionsPt: [
          "Para testar se está sonâmbulo e bebendo a água sozinho durante a noite.",
          "Para flagrar algum empregado entrando escondido no quarto em busca de comida.",
          "Para deixar uma marca no invasor invisível caso este o toque enquanto dorme.",
          "Para provar aos vizinhos que alguém destrancou a porta do seu quarto.",
        ],
        correctIndex: 0,
        explanation:
          "Wondering « Suis-je devenu somnambule ? », he coats his hands « afin de laisser une trace si je touchais quoi que ce soit durant mon sommeil ».",
        explanationPt:
          "Perguntando-se « Suis-je devenu somnambule ? », ele suja as mãos « afin de laisser une trace si je touchais quoi que ce soit durant mon sommeil ».",
      },
      {
        question:
          "What makes the following morning’s discovery so terrifying to the narrator?",
        questionPt:
          "O que torna a descoberta da manhã seguinte tão aterrorizante para o narrador?",
        options: [
          "The bread and strawberries were eaten while the crystal carafe stayed full.",
          "He spots black smudges on the window latch proving someone broke in.",
          "All the water and milk vanished even though the door was locked and nothing had black smudges.",
          "A freshly snapped rose from the garden had been placed on his nightstand.",
        ],
        optionsPt: [
          "O pão e os morangos foram comidos enquanto a jarra de cristal continuava cheia.",
          "Ele vê manchas pretas no trinco da janela provando que alguém entrou.",
          "Toda a água e todo o leite sumiram mesmo com a porta trancada e sem nenhuma mancha preta.",
          "Uma rosa recém-quebrada do jardim havia sido colocada na sua mesa de cabeceira.",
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
          "What convinces the narrator that the invisible being arrived on the Brazilian ship in May?",
        questionPt:
          "O que convence o narrador de que o ser invisível chegou no navio brasileiro em maio?",
        options: [
          "A sailor from the three-masted vessel sent him a warning letter.",
          "A scientific journal reports a Brazilian epidemic involving invisible beings that drink water and milk.",
          "He finds a Brazilian newspaper left open on his armchair with turning pages.",
          "Neighbors in Rouen tell him they saw strange figures disembarking from ships.",
        ],
        optionsPt: [
          "Um marinheiro do navio de três mastros enviou-lhe uma carta de aviso.",
          "Uma revista científica relata uma epidemia no Brasil ligada a seres invisíveis que se alimentam de água e leite.",
          "Ele encontra um jornal brasileiro aberto na poltrona com as páginas virando sozinhas.",
          "Vizinhos em Rouen contam ter visto figuras estranhas desembarcando dos navios.",
        ],
        correctIndex: 1,
        explanation:
          "The journal describes « une province du Brésil » where residents fear « des êtres invisibles qui se nourrissent d’eau et de lait ».",
        explanationPt:
          "A revista descreve « une province du Brésil » onde moradores temem « des êtres invisibles qui se nourrissent d’eau et de lait ».",
      },
      {
        question:
          "What happens when the narrator spins toward the mirrored wardrobe, and what does he conclude?",
        questionPt:
          "O que acontece quando o narrador se vira bruscamente para o guarda-roupa com espelho e o que ele conclui?",
        options: [
          "The glass cracks in bright light, proving the being wants to destroy his house.",
          "He sees a shadowy face behind him and resolves to sail away from France.",
          "The room plunges into darkness, convincing him that exhaustion has ruined his sight.",
          "His reflection vanishes behind an invisible body, convincing him humanity’s reign may be ending.",
        ],
        optionsPt: [
          "O vidro racha em plena luz, provando que o ser quer destruir sua casa.",
          "Ele vê um rosto sombrio atrás de si e decide fugir da França de navio.",
          "O quarto mergulha na escuridão, convencendo-o de que o cansaço arruinou sua visão.",
          "Seu reflexo some atrás de um corpo invisível, convencendo-o de que o reinado humano pode estar acabando.",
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
          "How does Beauty’s request before her father’s trip to the city differ from her older sisters’?",
        questionPt:
          "Como o pedido de Bela antes da viagem do pai à cidade difere do pedido das irmãs mais velhas?",
        options: [
          "While her sisters ask for jewels, Beauty asks for books from the city.",
          "While her sisters ask for money, Beauty asks him to stay in the countryside.",
          "While her sisters ask for silk gowns, Beauty asks only for a simple rose.",
          "While her sisters ask for ball invitations, Beauty asks for warm winter clothes.",
        ],
        optionsPt: [
          "Enquanto as irmãs pedem joias, Bela pede livros da cidade.",
          "Enquanto as irmãs pedem dinheiro, Bela pede que ele fique no campo.",
          "Enquanto as irmãs pedem vestidos de seda, Bela pede apenas uma simples rosa.",
          "Enquanto as irmãs pedem convites para bailes, Bela pede roupas quentes de inverno.",
        ],
        correctIndex: 2,
        explanation:
          "The text contrasts them directly: « ses deux aînées lui demandèrent des robes de soie, mais la Belle ne voulut qu’une simple rose ».",
        explanationPt:
          "O texto contrasta os pedidos diretamente: « ses deux aînées lui demandèrent des robes de soie, mais la Belle ne voulut qu’une simple rose ».",
      },
      {
        question:
          "Why does the Beast threaten the merchant with death the morning after sheltering him?",
        questionPt:
          "Por que a Fera ameaça o mercador de morte na manhã seguinte após tê-lo abrigado?",
        options: [
          "Because the merchant plucked a rose from his garden after receiving his hospitality.",
          "Because the merchant entered the palace without knocking during the snowstorm.",
          "Because the merchant tried to take a horse from the palace stables at dawn.",
          "Because the merchant refused to bring his eldest daughters to the forest.",
        ],
        optionsPt: [
          "Porque o mercador colheu uma rosa de seu jardim depois de receber sua hospitalidade.",
          "Porque o mercador entrou no palácio sem bater durante a nevasca.",
          "Porque o mercador tentou levar um cavalo dos estábulos do palácio ao amanhecer.",
          "Porque o mercador se recusou a trazer as filhas mais velhas para a floresta.",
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
          "Why does Beauty decide right away to go to the Beast’s palace in her father’s place?",
        questionPt:
          "Por que Bela decide imediatamente ir ao palácio da Fera no lugar do pai?",
        options: [
          "She hopes to recover her father’s lost fortune inside the enchanted palace.",
          "Her older sisters pressure her into leaving so they can keep the country house.",
          "She is eager to explore the large library and harpsichord her father described.",
          "She feels responsible because of her rose and wants to save her father’s life.",
        ],
        optionsPt: [
          "Ela espera recuperar a fortuna perdida do pai dentro do palácio encantado.",
          "Suas irmãs mais velhas a pressionam a partir para ficarem com a casa no campo.",
          "Ela está ansiosa para conhecer a grande biblioteca e o cravo descritos pelo pai.",
          "Ela se sente responsável por causa da sua rosa e quer salvar a vida do pai.",
        ],
        correctIndex: 3,
        explanation:
          "She declares bravely: « C’est à cause de ma rose que ce malheur est arrivé... J’irai au palais de la Bête pour vous sauver, mon père. »",
        explanationPt:
          "Ela declara com coragem: « C’est à cause de ma rose que ce malheur est arrivé... J’irai au palais de la Bête pour vous sauver, mon père. »",
      },
      {
        question:
          "How do Beauty’s feelings toward the Beast change during their nightly dinners?",
        questionPt:
          "Como os sentimentos de Bela em relação à Fera mudam durante os jantares noturnos?",
        options: [
          "She stays terrified of him and speaks only to ask when she may go home.",
          "Her initial fear turns into warmth and sincere friendship as she sees his kindness and politeness.",
          "She accepts his marriage proposal right away after admiring her new chambers.",
          "She grows tired of his silence and asks to eat alone in her library.",
        ],
        optionsPt: [
          "Ela continua aterrorizada e fala apenas para perguntar quando poderá voltar para casa.",
          "Seu medo inicial dá lugar a afeto e amizade sincera ao perceber a bondade e a cortesia dele.",
          "Ela aceita o pedido de casamento logo depois de admirar seus novos aposentos.",
          "Ela se cansa do silêncio dele e pede para jantar sozinha em sua biblioteca.",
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
          "Why does Beauty stay away from the palace past the week she promised?",
        questionPt:
          "Por que Bela fica longe do palácio além da semana que havia prometido?",
        options: [
          "Her father’s illness worsens and requires her care for ten days.",
          "She misplaces her magic ring and cannot return until she finds it.",
          "Her jealous sisters pretend to cry in order to keep her a few days longer.",
          "She forgets the Beast’s warning once she enjoys life back in the country.",
        ],
        optionsPt: [
          "A doença do pai piora e exige seus cuidados por dez dias inteiros.",
          "Ela perde o anel mágico e não consegue retornar até encontrá-lo.",
          "Suas irmãs invejosas fingem chorar para retê-la por mais alguns dias.",
          "Ela esquece o aviso da Fera assim que volta a aproveitar a vida no campo.",
        ],
        correctIndex: 2,
        explanation:
          "Her sisters, « jalouses de son bonheur, firent semblant de pleurer pour la retenir quelques jours de plus ».",
        explanationPt:
          "Suas irmãs, « jalouses de son bonheur, firent semblant de pleurer pour la retenir quelques jours de plus ».",
      },
      {
        question:
          "According to the prince at the end, what finally broke the wicked fairy’s spell?",
        questionPt:
          "Segundo o príncipe no final, o que finalmente quebrou o feitiço da fada má?",
        options: [
          "Beauty choosing goodness of heart over beauty of face.",
          "The magic ring transporting Beauty back to the garden before dawn.",
          "The merchant recovering his health as soon as he saw Beauty again.",
          "Beauty promising the Beast her sincere friendship during their dinners.",
        ],
        optionsPt: [
          "O fato de Bela escolher a bondade do coração em vez da beleza do rosto.",
          "O anel mágico transportar Bela de volta ao jardim antes do amanhecer.",
          "O mercador recuperar a saúde assim que reencontrou Bela.",
          "O fato de Bela prometer amizade sincera à Fera durante os jantares.",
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
          "Why had Phileas Fogg just dismissed his previous manservant on October 2?",
        questionPt:
          "Por que Phileas Fogg havia acabado de dispensar seu criado anterior em 2 de outubro?",
        options: [
          "The servant arrived four minutes late for the morning tea service.",
          "The servant brought him shaving water at eighty-four degrees instead of eighty-six.",
          "The servant forgot to hang the daily timetable inside the wardrobe.",
          "The servant refused to travel with him to the Reform Club.",
        ],
        optionsPt: [
          "O criado chegou quatro minutos atrasado para o serviço de chá matinal.",
          "O criado lhe trouxe água de barbear a oitenta e quatro graus em vez de oitenta e seis.",
          "O criado esqueceu de pendurar o horário diário dentro do guarda-roupa.",
          "O criado se recusou a acompanhá-lo até o Reform-Club.",
        ],
        correctIndex: 1,
        explanation:
          "Fogg dismissed him « pour lui avoir apporté de l’eau de rasage à quatre-vingt-quatre degrés au lieu de quatre-vingt-six ».",
        explanationPt:
          "Fogg o dispensou « pour lui avoir apporté de l’eau de rasage à quatre-vingt-quatre degrés au lieu de quatre-vingt-six ».",
      },
      {
        question:
          "Why does Passepartout sigh with relief after reading the schedule in the wardrobe?",
        questionPt:
          "Por que Passepartout dá um suspiro de alívio depois de ler o horário no guarda-roupa?",
        options: [
          "He realizes he will have every afternoon free while Fogg is out.",
          "He sees the job is much looser than his past work as a Paris firefighter.",
          "He notices Fogg only requires service until eight twenty-three each evening.",
          "Longing for a quiet life, he assumes such a clockwork master never travels.",
        ],
        optionsPt: [
          "Ele percebe que terá todas as tardes livres enquanto Fogg estiver fora.",
          "Ele vê que o serviço é bem mais solto do que seu antigo trabalho de bombeiro em Paris.",
          "Ele nota que Fogg só exige serviços até as oito e vinte e três da noite.",
          "Desejando uma vida tranquila, ele conclui que um patrão tão metódico jamais viaja.",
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
          "Why does Andrew Stuart doubt that a journey around the world in eighty days is truly possible?",
        questionPt:
          "Por que Andrew Stuart duvida que uma volta ao mundo em oitenta dias seja realmente possível?",
        options: [
          "He argues that theory ignores bad weather, headwinds, shipwrecks, and delayed trains.",
          "He claims the newspaper timetable left out several steamship routes.",
          "He thinks no traveler can carry enough banknotes for such a long journey.",
          "He doubts Fogg could leave London in time to catch the evening train to Dover.",
        ],
        optionsPt: [
          "Ele argumenta que a teoria ignora o mau tempo, ventos contrários, naufrágios e atrasos de trem.",
          "Ele afirma que a tabela do jornal omitiu várias rotas de navios a vapor.",
          "Ele acha que nenhum viajante consegue levar dinheiro suficiente para uma viagem tão longa.",
          "Ele duvida que Fogg consiga sair de Londres a tempo de pegar o trem noturno para Dover.",
        ],
        correctIndex: 0,
        explanation:
          "Stuart laughs and replies: « En théorie, monsieur Fogg ! Mais vous oubliez le mauvais temps, les vents contraires, les naufrages et les trains en retard ! »",
        explanationPt:
          "Stuart ri e responde: « En théorie, monsieur Fogg ! Mais vous oubliez le mauvais temps, les vents contraires, les naufrages et les trains en retard ! »",
      },
      {
        question:
          "How much does Phileas Fogg stake on the wager, and when does he vow to return?",
        questionPt:
          "Quanto Phileas Fogg aposta e quando ele promete estar de volta?",
        options: [
          "Four thousand pounds, vowing to return eighty days from the next morning.",
          "Fifty-five thousand pounds, matching the sum stolen from the Bank of England.",
          "Twenty thousand pounds, vowing to return on Saturday, December 21 at eight forty-five.",
          "Twenty thousand pounds, vowing to return to the club on New Year’s Eve.",
        ],
        optionsPt: [
          "Quatro mil libras, prometendo voltar oitenta dias a partir da manhã seguinte.",
          "Cinquenta e cinco mil libras, igualando o valor roubado do Banco da Inglaterra.",
          "Vinte mil libras, prometendo voltar no sábado, 21 de dezembro, às oito e quarenta e cinco.",
          "Vinte mil libras, prometendo retornar ao clube na véspera de Ano-Novo.",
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
          "How does Phileas Fogg react when Passepartout realizes he left the gas lamp burning in his room?",
        questionPt:
          "Como Phileas Fogg reage quando Passepartout percebe que esqueceu o bico de gás aceso no quarto?",
        options: [
          "He asks one of the Reform Club members to go back to Savile Row with the key.",
          "He delays boarding so Passepartout can run home and turn it off.",
          "He scolds Passepartout angrily and threatens to dismiss him in Calais.",
          "He stays completely calm and says the gas will simply burn at Passepartout’s expense.",
        ],
        optionsPt: [
          "Ele pede a um dos membros do Reform-Club que volte a Savile-Row com a chave.",
          "Ele atrasa o embarque para que Passepartout corra até em casa para apagá-lo.",
          "Ele repreende Passepartout com raiva e ameaça demiti-lo em Calais.",
          "Ele mantém total calma e responde que o gás queimará por conta de Passepartout.",
        ],
        correctIndex: 3,
        explanation:
          "Fogg responds « imperturbablement »: « Très bien, mon garçon... il brûlera à votre compte. »",
        explanationPt:
          "Fogg responde « imperturbablement »: « Très bien, mon garçon... il brûlera à votre compte. »",
      },
      {
        question:
          "What unexpected threat is already looming as the train pulls out of Charing Cross?",
        questionPt:
          "Que complicação inesperada já está em andamento quando o trem parte de Charing-Cross?",
        options: [
          "Heavy fog over the Channel threatens to cancel the crossing to Calais.",
          "Scotland Yard already suspects Fogg of being the Bank of England thief.",
          "Fogg realizes he packed an outdated railway timetable for Europe.",
          "The Reform Club members question the bet because Fogg brought no trunks.",
        ],
        optionsPt: [
          "O nevoeiro denso sobre o Canal ameaça cancelar a travessia para Calais.",
          "A polícia da Scotland Yard já suspeita que Fogg seja o ladrão do Banco da Inglaterra.",
          "Fogg percebe que levou um guia ferroviário desatualizado para a Europa.",
          "Os membros do Reform-Club questionam a aposta porque Fogg não levou malas grandes.",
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
          "Why is Camille opening the top-floor studio at 14 Rue Norvins after nearly forty years?",
        questionPt:
          "Por que Camille abre o ateliê do último andar na rua Norvins, 14, depois de quase quarenta anos?",
        options: [
          "She was hired to take inventory of the studio before renovations begin.",
          "She inherited the space from a painter who lived near Place du Tertre.",
          "She is hunting for a specific charcoal drawing requested by a museum.",
          "She plans to rent the sunlit room as her own restoration workshop.",
        ],
        optionsPt: [
          "Ela foi encarregada de fazer o inventário do ateliê antes de uma reforma.",
          "Ela herdou o espaço de um pintor que morava perto da Place du Tertre.",
          "Ela procura um desenho a carvão específico pedido por um museu.",
          "Ela planeja alugar a sala iluminada como sua própria oficina de restauro.",
        ],
        correctIndex: 0,
        explanation:
          "Camille, a young painting conservator, is « Chargée d’en dresser l’inventaire avant des travaux ».",
        explanationPt:
          "Camille, jovem restauradora de quadros, está « Chargée d’en dresser l’inventaire avant des travaux ».",
      },
      {
        question:
          "Where does Camille find the 1924 charcoal drawing and the small brass tag?",
        questionPt:
          "Onde Camille encontra o desenho a carvão de 1924 e a pequena etiqueta de latão?",
        options: [
          "Inside a dusty gilded frame stacked beneath the north skylight.",
          "Tucked into a wooden box beside the dried oil paint tubes.",
          "Slipped between the back of a large unframed rooftop canvas and its wooden frame.",
          "Pinned to the front of a painting showing the Sacré-Cœur in winter.",
        ],
        optionsPt: [
          "Dentro de uma moldura dourada empoeirada sob a claraboia voltada para o norte.",
          "Guardados em uma caixa de madeira ao lado dos tubos secos de tinta a óleo.",
          "Escondidos entre o verso de uma grande tela sem moldura e seu chassi de madeira.",
          "Presos na frente de uma pintura mostrando o Sacré-Cœur no inverno.",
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
          "Why did Lucie Valmont have to give up her Montmartre studio in 1926?",
        questionPt:
          "Por que Lucie Valmont teve de abrir mão de seu ateliê em Montmartre em 1926?",
        options: [
          "She could no longer pay to rent a wooden locker in Passage des Abbesses.",
          "She quarreled with an art dealer who wanted to sign her paintings under a man’s name.",
          "Dampness on Rue Norvins ruined most of her portrait canvases.",
          "A major museum in Lyon invited her to move there and paint portraits.",
        ],
        optionsPt: [
          "Ela não podia mais pagar o aluguel de um armário de madeira na Passage des Abbesses.",
          "Ela brigou com um negociante de arte que queria assinar suas telas com nome de homem.",
          "A umidade na rua Norvins estragou a maioria de suas telas de retratos.",
          "Um grande museu de Lyon a convidou para se mudar e pintar retratos lá.",
        ],
        correctIndex: 1,
        explanation:
          "Monsieur Delacroix recounts that she left « après une mauvaise querelle avec un marchand de tableaux qui voulait signer ses toiles sous un nom d’homme ».",
        explanationPt:
          "Monsieur Delacroix conta que ela partiu « après une mauvaise querelle avec un marchand de tableaux qui voulait signer ses toiles sous un nom d’homme ».",
      },
      {
        question:
          "How is Monsieur Delacroix able to identify who rented Locker 17?",
        questionPt:
          "Como Monsieur Delacroix consegue identificar quem alugava o armário 17?",
        options: [
          "He recognizes Lucie Valmont’s signature from a frame hanging in his shop.",
          "He finds the original locker key labeled with her name behind the counter.",
          "He telephones the curator of the vineyard museum to verify the address.",
          "He looks up page 42 in his grandfather’s thick green-bound ledger from the 1920s.",
        ],
        optionsPt: [
          "Ele reconhece a assinatura de Lucie Valmont em uma moldura pendurada na loja.",
          "Ele encontra a chave original do armário com o nome dela atrás do balcão.",
          "Ele telefona ao curador do museu da vinha para conferir o endereço.",
          "Ele consulta a página 42 do grosso livro de registros verde dos anos 1920 de seu avô.",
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
          "According to Lucie Valmont’s notebook, why did she hide her charcoal self-portrait behind the rain painting?",
        questionPt:
          "Segundo o caderno de Lucie Valmont, por que ela escondeu seu autorretrato a carvão atrás da tela de chuva?",
        options: [
          "To protect the fragile charcoal drawing from dampness during her move to Lyon.",
          "To stop museum staff from separating the sketch from her twelve gouaches.",
          "So that anyone who later found her blue rooftops would know they were painted by a free woman.",
          "Because the art dealer forbade her from displaying portraits in her studio.",
        ],
        optionsPt: [
          "Para proteger o frágil desenho a carvão da umidade durante sua mudança para Lyon.",
          "Para impedir que o museu separasse o esboço de seus doze guaches.",
          "Para que quem reencontrasse seus telhados azuis soubesse que foram pintados por uma mulher livre.",
          "Porque o negociante de arte a proibiu de expor retratos em seu ateliê.",
        ],
        correctIndex: 2,
        explanation:
          "She wrote: « Si quelqu’un retrouve un jour mes toits bleus, qu’il sache que cette main n’appartenait à aucun maître célèbre, mais à une femme libre. »",
        explanationPt:
          "Ela escreveu: « Si quelqu’un retrouve un jour mes toits bleus, qu’il sache que cette main n’appartenait à aucun maître célèbre, mais à une femme libre. »",
      },
      {
        question:
          "How does Hélène verify that the unsigned canvas from Rue Norvins truly belongs to Lucie Valmont?",
        questionPt:
          "Como Hélène confirma que a tela anônima da rua Norvins pertence realmente a Lucie Valmont?",
        options: [
          "She compares the brushstrokes in the twelve gouaches with Camille’s phone photo and sees they are identical.",
          "She finds a matching brass locker tag tied to the folder’s black ribbon.",
          "She discovers a framing receipt from Monsieur Delacroix’s grandfather in the notebook.",
          "She notices that one gouache is a miniature copy of the Sacré-Cœur charcoal drawing.",
        ],
        optionsPt: [
          "Ela compara as pinceladas dos doze guaches com a foto no celular de Camille e vê que são idênticas.",
          "Ela encontra uma etiqueta de latão igual amarrada na fita preta da pasta.",
          "Ela descobre um recibo de moldura do avô de Monsieur Delacroix dentro do caderno.",
          "Ela nota que um dos guaches é uma cópia menor do desenho a carvão do Sacré-Cœur.",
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
          "Why did Lucie Valmont’s great-grandniece travel all the way from Lyon for the exhibition opening?",
        questionPt:
          "Por que a sobrinha-bisneta de Lucie Valmont veio de Lyon para a abertura da exposição?",
        options: [
          "She brought more of Lucie’s notebooks from Lyon to donate to the museum.",
          "Monsieur Delacroix located her through an old address written in his ledger.",
          "Camille invited her to watch the final removal of the yellowed varnish.",
          "She read a press article about the discovery and wanted to see the work of an ancestor she barely knew.",
        ],
        optionsPt: [
          "Ela trouxe outros cadernos de Lucie de Lyon para doar ao museu.",
          "Monsieur Delacroix a localizou por um endereço antigo anotado no registro.",
          "Camille a convidou para acompanhar a última etapa da retirada do verniz amarelado.",
          "Ela leu um artigo na imprensa sobre a descoberta e quis ver a obra de uma antepassada que quase não conhecia.",
        ],
        correctIndex: 3,
        explanation:
          "She arrived « tout exprès de Lyon après avoir lu un article dans la presse : elle ignorait presque tout de cette aïeule peintre ».",
        explanationPt:
          "Ela chegou « tout exprès de Lyon après avoir lu un article dans la presse : elle ignorait presque tout de cette aïeule peintre ».",
      },
      {
        question:
          "What reflection stays with Camille as she leaves the museum under a fine rain?",
        questionPt:
          "Que reflexão acompanha Camille ao deixar o museu sob uma chuva fina?",
        options: [
          "Modern Montmartre no longer matches the colors Lucie painted a century ago.",
          "Some hidden secrets simply wait for an attentive hand to bring them back into the light.",
          "The studio on Rue Norvins probably still hides other unsigned canvases.",
          "Laboratory restoration is far more meaningful than archival research.",
        ],
        optionsPt: [
          "A Montmartre moderna já não lembra as cores que Lucie pintou há um século.",
          "Alguns segredos escondidos apenas esperam uma mão atenta que os traga de volta à luz.",
          "O ateliê da rua Norvins provavelmente ainda esconde outras telas anônimas.",
          "O trabalho de restauro no laboratório vale muito mais do que a pesquisa em arquivos.",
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
          "What unusual signs mark the arrival of the November fog around the lighthouse?",
        questionPt:
          "Que sinais incomuns anunciam a chegada do nevoeiro de novembro em volta do farol?",
        options: [
          "Huge Atlantic waves crash against the granite tower and shake the stairs.",
          "The oil lamps flicker out while thick dark clouds hide the moon.",
          "The silvery fog glows faintly, smells of salt and damp wood, and makes the compass spin nonstop.",
          "Flocks of seabirds gather outside the glass panes crying over the moorland.",
        ],
        optionsPt: [
          "Ondas enormes do Atlântico batem na torre de granito e sacodem a escada.",
          "As lâmpadas a óleo falham enquanto nuvens espessas escondem a lua.",
          "O nevoeiro prateado brilha suavemente, cheira a sal e madeira molhada e faz a bússola girar sem parar.",
          "Bandos de aves marinhas se juntam perto das vidraças gritando sobre a charneca.",
        ],
        correctIndex: 2,
        explanation:
          "The fog « brille légèrement sous la lune », smells of salt and damp timber, and « l’aiguille de la boussole... se met à tourner sans s’arrêter ».",
        explanationPt:
          "O nevoeiro « brille légèrement sous la lune », cheira a sal e madeira molhada e « l’aiguille de la boussole... se met à tourner sans s’arrêter ».",
      },
      {
        question:
          "Why does Yannick ask Erwan to come up to the lantern room with him that night?",
        questionPt:
          "Por que Yannick pede a Erwan que suba com ele à sala da lanterna naquela noite?",
        options: [
          "He decides it is time for Erwan to see what the lighthouse truly protects.",
          "He needs Erwan to wipe fresh salt spray off the glass panes and polish the brass.",
          "He wants Erwan to measure the remaining oil reserves before winter storms begin.",
          "He wants to check whether the spinning compass behaves normally at the top of the tower.",
        ],
        optionsPt: [
          "Ele decide que chegou a hora de Erwan ver o que o farol realmente protege.",
          "Ele precisa que Erwan limpe a maresia dos vidros e dê brilho ao cobre.",
          "Ele quer que Erwan verifique as reservas de óleo antes das tempestades de inverno.",
          "Ele quer conferir se a bússola maluca volta ao normal no alto da torre.",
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
          "According to Yannick, what are the silent sailboats gliding through the silver mist?",
        questionPt:
          "Segundo Yannick, o que são os veleiros silenciosos que deslizam pela bruma prateada?",
        options: [
          "Restless ghosts hoping to draw fishing vessels toward the dark cliffs.",
          "Optical reflections created when moonlight strikes the amber prism.",
          "Local Breton fishermen returning quietly to harbor with engines turned off.",
          "Ships lost long ago in storms and the thoughts sailors wished to send home.",
        ],
        optionsPt: [
          "Fantasmas inquietos tentando atrair barcos de pesca para os penhascos escuros.",
          "Reflexos ópticos criados quando a luz da lua atinge o prisma de âmbar.",
          "Pescadores bretões voltando em silêncio ao porto com os motores desligados.",
          "Navios perdidos antigamente em tempestades e os pensamentos que os marinheiros quiseram mandar para casa.",
        ],
        correctIndex: 3,
        explanation:
          "Yannick explains gently: « Ce sont des navires perdus autrefois dans la tempête, et les pensées que les marins ont voulu renvoyer chez eux. »",
        explanationPt:
          "Yannick explica com suavidade: « Ce sont des navires perdus autrefois dans la tempête, et les pensées que les marins ont voulu renvoyer chez eux. »",
      },
      {
        question:
          "What happens when one of the little sailboats nears the cliff in the golden beam?",
        questionPt:
          "O que acontece quando um dos pequenos veleiros se aproxima do penhasco sob o feixe dourado?",
        options: [
          "Its crew shouts a greeting across the swells before turning back out to sea.",
          "Its lantern blinks twice like a silent thank-you before it dissolves into golden droplets.",
          "It drops anchor near the granite rocks and remains visible until dawn.",
          "The amber prism halts briefly and the silver mist closes over the boat.",
        ],
        optionsPt: [
          "Sua tripulação grita uma saudação sobre as ondas antes de voltar ao mar alto.",
          "Sua lanterna pisca duas vezes como um agradecimento silencioso antes de se dissolver em gotículas douradas.",
          "Ele lança âncora perto das rochas de granito e fica visível até o amanhecer.",
          "O prisma de âmbar para por um instante e a bruma prateada encobre o barco.",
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
          "Why does Erwan have to climb up to fix the lantern alone during the January gale?",
        questionPt:
          "Por que Erwan precisa subir sozinho para consertar a lanterna durante a tempestade de janeiro?",
        options: [
          "Yannick slipped on a damp step while fetching fuel and severely sprained his ankle.",
          "Yannick went outside onto the headland to signal ships away from the reefs.",
          "Yannick wanted to test whether Erwan could handle an emergency without help.",
          "A fallen pane of glass trapped Yannick inside the third-floor storeroom.",
        ],
        optionsPt: [
          "Yannick escorregou em um degrau molhado ao buscar combustível e torceu gravemente o tornozelo.",
          "Yannick saiu até o promontório para sinalizar aos navios que evitassem os recifes.",
          "Yannick quis testar se Erwan conseguia lidar com uma emergência sem ajuda.",
          "Uma vidraça quebrada prendeu Yannick dentro do depósito do terceiro andar.",
        ],
        correctIndex: 0,
        explanation:
          "While heading down for fuel, « Yannick glisse sur une marche humide et se foule gravement la cheville ».",
        explanationPt:
          "Ao descer para buscar combustível, « Yannick glisse sur une marche humide et se foule gravement la cheville ».",
      },
      {
        question:
          "What two obstacles confront Erwan when he reaches the lantern room?",
        questionPt:
          "Que dois obstáculos Erwan encontra ao chegar à sala da lanterna?",
        options: [
          "The amber prism has cracked in half, and the oil reserve has run dry.",
          "The lantern door is frozen shut, and he dropped his toolbox on the stairs.",
          "A thick wedge of frost is jamming the brass cogwheel, and wind through a cracked pane blows out his first two matches.",
          "Sea foam has flooded the floor, and the great glass lens has come loose.",
        ],
        optionsPt: [
          "O prisma de âmbar rachou ao meio e a reserva de óleo secou completamente.",
          "A porta da lanterna congelou trancada e ele derrubou a caixa de ferramentas na escada.",
          "Um bloco espesso de gelo trava a engrenagem de latão e o vento por uma vidraça rachada apaga seus dois primeiros fósforos.",
          "A espuma do mar alagou o piso e a grande lente de vidro se soltou.",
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
          "How does Erwan manage to relight the lamp with his very last match?",
        questionPt:
          "Como Erwan consegue reacender a lâmpada com seu último fósforo?",
        options: [
          "He props the oak chest against the cracked pane to block the gale.",
          "He takes off his wool jacket to shield the lamp from the draft.",
          "He dips the match in warm oil so the flame resists the cold air.",
          "He carries the wick down the spiral stairs to light it out of the wind.",
        ],
        optionsPt: [
          "Ele encosta o baú de carvalho na vidraça rachada para conter o vendaval.",
          "Ele tira seu casaco de lã para proteger a lâmpada da corrente de ar.",
          "Ele molha o fósforo em óleo morno para a chama resistir ao ar frio.",
          "Ele leva o pavio escada abaixo para acendê-lo longe do vento.",
        ],
        correctIndex: 1,
        explanation:
          "With one match left, « Erwan retire sa veste de laine pour protéger la lampe du courant d’air » before striking it.",
        explanationPt:
          "Com apenas um fósforo restante, « Erwan retire sa veste de laine pour protéger la lampe du courant d’air » antes de riscá-lo.",
      },
      {
        question:
          "What does Yannick’s gesture of handing over the small brass key at dawn signify?",
        questionPt:
          "O que significa o gesto de Yannick ao entregar a pequena chave de latão ao amanhecer?",
        options: [
          "He wants Erwan to lock away the amber prism until the next winter.",
          "He is granting Erwan a break on the mainland after the exhausting storm.",
          "He plans to close the lighthouse now that the ships have reached safety.",
          "He recognizes that Erwan is no longer just an apprentice and is now the lighthouse’s new keeper.",
        ],
        optionsPt: [
          "Ele quer que Erwan guarde o prisma de âmbar a chave até o próximo inverno.",
          "Ele concede a Erwan uma folga no continente após a tempestade exaustiva.",
          "Ele pretende fechar o farol agora que os navios escaparam do perigo.",
          "Ele reconhece que Erwan não é mais apenas um aprendiz e se tornou o novo guardião do farol.",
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
          "Where does Montaigne especially love to nap inside the Bordeaux bookshop?",
        questionPt:
          "Onde Montaigne adora tirar suas sonecas dentro da livraria de Bordeaux?",
        options: [
          "On the wooden counter beside the poetry collections.",
          "On the cobblestones just outside the wooden shutters.",
          "On the stack of history books right next to the sunny window.",
          "On the top shelf alongside the blue-covered travel novels.",
        ],
        optionsPt: [
          "No balcão de madeira ao lado das coletâneas de poesia.",
          "Nas pedras da rua bem do lado de fora das venezianas de madeira.",
          "Na pilha de livros de história bem ao lado da janela ensolarada.",
          "Na prateleira mais alta junto aos romances de viagem de capa azul.",
        ],
        correctIndex: 2,
        explanation:
          "The passage notes that « Montaigne adore faire la sieste sur la pile de livres d’histoire, juste à côté de la fenêtre ensoleillée ».",
        explanationPt:
          "O texto conta que « Montaigne adore faire la sieste sur la pile de livres d’histoire, juste à côté de la fenêtre ensoleillée ».",
      },
      {
        question:
          "How does Montaigne help the shy student looking for a gift on Tuesday afternoon?",
        questionPt:
          "Como Montaigne ajuda o estudante tímido que procura um presente na terça-feira à tarde?",
        options: [
          "He sits before a small blue-covered travel novel and rests his paw on it while purring.",
          "He follows the student outside until the young man decides to come back.",
          "He knocks a poetry collection off the wooden shelf to catch the student’s eye.",
          "He leads the shop owner over to suggest a history book for the student’s grandmother.",
        ],
        optionsPt: [
          "Ele se senta diante de um pequeno romance de viagem de capa azul e coloca a pata em cima ronronando.",
          "Ele segue o estudante até a rua até o rapaz decidir voltar.",
          "Ele derruba uma coletânea de poesia da prateleira para chamar a atenção do estudante.",
          "Ele leva a dona da livraria até lá para sugerir um livro de história para a avó do rapaz.",
        ],
        correctIndex: 0,
        explanation:
          "Montaigne comes « s’asseoir devant un petit roman de voyage à la couverture bleue et a posé sa patte dessus en ronronnant ».",
        explanationPt:
          "Montaigne vai « s’asseoir devant un petit roman de voyage à la couverture bleue et a posé sa patte dessus en ronronnant ».",
      },
      {
        question:
          "According to the final paragraph, what unexpected effect does Montaigne have on visitors?",
        questionPt:
          "Segundo o último parágrafo, que efeito inesperado Montaigne provoca nos visitantes?",
        options: [
          "Regulars stay after closing time just to offer him treats.",
          "Hesitant readers avoid the history stack so they will not wake him.",
          "Customers mostly ask for travel novels after hearing the student’s story.",
          "Many people walk in just to greet the cat and end up leaving with a good book.",
        ],
        optionsPt: [
          "Os clientes habituais ficam depois do fechamento só para lhe dar petiscos.",
          "Leitores indecisos evitam a pilha de história para não acordá-lo.",
          "Os clientes quase sempre pedem romances de viagem depois da história do estudante.",
          "Muitas pessoas entram apenas para cumprimentar o gato e acabam saindo com um bom livro.",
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
          "Who shares the compartment with the narrator, and how do they strike up a conversation?",
        questionPt:
          "Quem divide a cabine com o narrador e como os dois começam a conversar?",
        options: [
          "A train conductor who chats with the narrator before Paris-Austerlitz.",
          "A retired music teacher who kindly offers the narrator a warm cup of herbal tea.",
          "A young traveler heading to Nice who lends the narrator a novel.",
          "A music student visiting her mother who shares snacks before bedtime.",
        ],
        optionsPt: [
          "Um fiscal de trem que conversa com o narrador antes da saída de Paris-Austerlitz.",
          "Uma professora de música aposentada que oferece gentilmente um copo quente de chá de ervas.",
          "Uma jovem viajante indo para Nice que empresta um romance ao narrador.",
          "Uma estudante de música visitando a mãe que divide lanches antes de dormir.",
        ],
        correctIndex: 1,
        explanation:
          "The neighbor is « une professeure de musique à la retraite » who takes out « un thermos de tisane à la verveine et me propose gentiment un gobelet chaud ».",
        explanationPt:
          "A vizinha é « une professeure de musique à la retraite » que tira « un thermos de tisane à la verveine et me propose gentiment un gobelet chaud ».",
      },
      {
        question:
          "What helps the narrator sleep deeply on the upper bunk after eleven o’clock?",
        questionPt:
          "O que ajuda o narrador a dormir profundamente na beliche de cima depois das onze horas?",
        options: [
          "The steady patter of light rain continuing against the train window.",
          "A quiet melody hummed by the retired music teacher before turning in.",
          "Fatigue from walking through Paris-Austerlitz with heavy suitcases.",
          "The regular rhythm of the rails, which sounds soothingly like a lullaby.",
        ],
        optionsPt: [
          "O barulho constante da chuva fina batendo na janela do trem.",
          "Uma melodia suave cantarolada pela professora aposentada antes de se deitar.",
          "O cansaço de caminhar por Paris-Austerlitz carregando malas pesadas.",
          "O ritmo regular dos trilhos, que soa de forma embaladora como uma canção de ninar.",
        ],
        correctIndex: 3,
        explanation:
          "Stretched out on the upper bunk, the narrator listens to « le rythme régulier des rails qui ressemble à une berceuse ».",
        explanationPt:
          "Deitado na beliche superior, o narrador escuta « le rythme régulier des rails qui ressemble à une berceuse ».",
      },
      {
        question:
          "Why does the narrator say overnight train travel feels like “waking up in another world”?",
        questionPt:
          "Por que o narrador diz que viajar de trem noturno parece “acordar em outro mundo”?",
        options: [
          "After departing rainy Paris at night, they lift the blind at seven to see the sunlit Mediterranean, red rocks, and palm trees.",
          "Sleeping in a four-berth compartment makes it hard to tell how many hours have passed.",
          "The retired teacher’s summer memories make the narrator feel transported to the past.",
          "The distant sleeping villages seen through the curtain look untouched by modern life.",
        ],
        optionsPt: [
          "Depois de deixar Paris chuvosa à noite, ele levanta a persiana às sete e vê o Mediterrâneo ensolarado, rochas vermelhas e palmeiras.",
          "Dormir em uma cabine de quatro beliches faz perder a noção de quantas horas se passaram.",
          "As lembranças de verão da professora aposentada transportam o narrador para o passado.",
          "As aldeias adormecidas vistas pela fresta da cortina parecem intocadas pela vida moderna.",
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
          "According to Madame Bernard, why do the wheels of Comté rest on raw spruce planks in the cellar?",
        questionPt:
          "Segundo Madame Bernard, por que as rodas de queijo comté descansam sobre tábuas de abeto cru na adega?",
        options: [
          "Because spruce absorbs all humidity and keeps the cellar floor dry.",
          "Because raw wood speeds up aging so the cheese is ready in a few months.",
          "Because the wood breathes with the cheese and gives it its gentle, nutty character.",
          "Because the planks give winter cheese the same golden hue as summer cheese.",
        ],
        optionsPt: [
          "Porque o abeto absorve toda a umidade e mantém o chão da adega seco.",
          "Porque a madeira crua acelera a maturação para o queijo ficar pronto em poucos meses.",
          "Porque a madeira respira junto com o queijo e lhe dá seu caráter suave e amendoado.",
          "Porque as tábuas dão ao queijo de inverno o mesmo tom dourado do queijo de verão.",
        ],
        correctIndex: 2,
        explanation:
          "Madame Bernard explains: « Le bois respire avec le fromage... C’est lui qui donne son caractère doux et noisetté à la pâte. »",
        explanationPt:
          "Madame Bernard explica: « Le bois respire avec le fromage... C’est lui qui donne son caractère doux et noisetté à la pâte. »",
      },
      {
        question:
          "How does a cheese made with summer milk differ from one made in winter?",
        questionPt:
          "Como um queijo feito com leite de verão difere de um queijo feito no inverno?",
        options: [
          "Summer cheese is paler and silkier, whereas winter cheese is golden with crunchy crystals.",
          "Summer cheese is golden-yellow with fruity aromas from wildflowers, whereas winter cheese is paler and silkier from dry hay.",
          "Summer cheese is kept behind the marble counter, whereas winter cheese ages underground.",
          "Summer cheese is eaten fresh at eight in the morning, whereas winter cheese ages twenty-four months.",
        ],
        optionsPt: [
          "O queijo de verão é mais pálido e cremoso, enquanto o de inverno é dourado com cristais crocantes.",
          "O queijo de verão é amarelo-dourado com aromas frutados das flores silvestres, enquanto o de inverno é mais pálido e macio por causa do feno seco.",
          "O queijo de verão fica atrás do balcão de mármore, enquanto o de inverno matura no subsolo.",
          "O queijo de verão é consumido fresco às oito da manhã, enquanto o de inverno matura vinte e quatro meses.",
        ],
        correctIndex: 1,
        explanation:
          "Summer milk gives « une couleur jaune doré et des arômes fruités », whereas in winter « la pâte devient plus pâle et plus fondante ».",
        explanationPt:
          "O leite de verão dá « une couleur jaune doré et des arômes fruités », enquanto no inverno « la pâte devient plus pâle et plus fondante ».",
      },
      {
        question:
          "What does the narrator mean in the last sentence by “reading an entire region’s landscape in a single bite”?",
        questionPt:
          "O que o narrador quer dizer na última frase com “ler a paisagem de uma região inteira em uma única mordida”?",
        options: [
          "That Jura cheese wrappers usually display drawings of nearby mountain villages.",
          "That visitors can learn the village’s entire history simply by visiting at eight o’clock.",
          "That tasting aged Comté inspires the narrator to hike across the alpine pastures.",
          "That one taste of the cheese reflects the region’s pastures, seasons, wood, and patient craftsmanship.",
        ],
        optionsPt: [
          "Que as embalagens de queijo do Jura costumam trazer desenhos das aldeias vizinhas.",
          "Que os visitantes podem aprender toda a história do vilarejo apenas passando lá às oito horas.",
          "Que provar comté maturado dá ao narrador vontade de caminhar pelas pastagens alpinas.",
          "Que uma única mordida do queijo reflete as pastagens, as estações, a madeira e o saber-fazer paciente da região.",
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
          "Why did Marcel never send the letter he wrote to Claire Aubert in July 1968?",
        questionPt:
          "Por que Marcel nunca enviou a carta que escreveu para Claire Aubert em julho de 1968?",
        options: [
          "He was too afraid of being turned down after inviting her to perform together in Paris.",
          "He misplaced the envelope among old newspapers before finding her Lyon address.",
          "He had already given away his accordion and left the seaside summer band.",
          "He believed Claire had moved abroad to start her own music school.",
        ],
        optionsPt: [
          "Ele teve medo demais de levar uma recusa ao convidá-la para tocar juntos em Paris.",
          "Ele perdeu o envelope entre jornais antigos antes de descobrir o endereço dela em Lyon.",
          "Ele já havia dado seu acordeão e saído da pequena orquestra de verão à beira-mar.",
          "Ele achou que Claire havia se mudado para o exterior para abrir sua própria escola de música.",
        ],
        correctIndex: 0,
        explanation:
          "Marcel confides that « il avait eu trop peur d’essuyer un refus et l’avait glissée dans son étui ».",
        explanationPt:
          "Marcel confidencia que « il avait eu trop peur d’essuyer un refus et l’avait glissée dans son étui ».",
      },
      {
        question:
          "How does Léa manage to reconnect her grandfather with Claire?",
        questionPt:
          "Como Léa consegue reconectar o avô a Claire?",
        options: [
          "She buys a stamp and mails the 1968 letter to the old address in Lyon.",
          "She contacts former members of the Normandy seaside band to ask for news.",
          "She searches online that evening and tracks down a music school in Lyon founded by Claire Aubert.",
          "She travels to Lyon the next weekend to deliver the sheet music in person.",
        ],
        optionsPt: [
          "Ela compra um selo e envia a carta de 1968 para o endereço antigo em Lyon.",
          "Ela procura antigos colegas da orquestra de verão na Normandia em busca de notícias.",
          "Ela faz pesquisas na internet naquela mesma noite e encontra uma escola de música em Lyon fundada por Claire Aubert.",
          "Ela viaja para Lyon no fim de semana seguinte para entregar as partituras pessoalmente.",
        ],
        correctIndex: 2,
        explanation:
          "Determined, « Léa fait quelques recherches en ligne le soir même et retrouve la trace d’une école de musique à Lyon fondée par une Claire Aubert ».",
        explanationPt:
          "Decidida, « Léa fait quelques recherches en ligne le soir même et retrouve la trace d’une école de musique à Lyon fondée par une Claire Aubert ».",
      },
      {
        question:
          "What happens when Claire calls back three days later?",
        questionPt:
          "O que acontece quando Claire retorna a ligação três dias depois?",
        options: [
          "She asks Marcel to mail her the 1968 envelope for her school’s archive.",
          "She remembers the Normandy accordionist clearly and invites Marcel and Léa to come play a duet next month.",
          "She explains that she stopped playing the piano and can only meet them for tea.",
          "She offers to visit Normandy so she can hear Marcel’s old accordion in the attic.",
        ],
        optionsPt: [
          "Ela pede que Marcel envie o envelope de 1968 para o arquivo da escola.",
          "Ela se lembra perfeitamente do acordeonista normando e convida Marcel e Léa para tocar um dueto no mês seguinte.",
          "Ela explica que parou de tocar piano e só pode recebê-los para um chá.",
          "Ela se oferece para ir à Normandia ouvir o velho acordeão de Marcel no sótão.",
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
          "Contrary to initial fears, what have many local shops observed in car-free historic centers?",
        questionPt:
          "Ao contrário dos temores iniciais, o que muitos comércios locais constataram nos centros históricos sem carros?",
        options: [
          "That mostly tourists visit once avenues are closed to traffic.",
          "That delivery restrictions force small shops to move to the outer suburbs.",
          "That quieter streets make pedestrians hurry past shaded terraces.",
          "That passersby actually stroll and linger more when they feel safe.",
        ],
        optionsPt: [
          "Que quase apenas turistas passam a frequentar o local quando as avenidas fecham.",
          "Que as restrições de entrega forçam pequenas lojas a se mudar para os subúrbios.",
          "Que ruas mais silenciosas fazem os pedestres passarem apressados pelos terraços.",
          "Que os transeuntes realmente passeiam e param mais quando se sentem seguros.",
        ],
        correctIndex: 3,
        explanation:
          "The text notes that « contrairement aux craintes initiales, beaucoup de commerces de proximité constatent que les passants flânent davantage lorsqu’ils se sentent en sécurité ».",
        explanationPt:
          "O texto destaca que « contrairement aux craintes initiales, beaucoup de commerces de proximité constatent que les passants flânent davantage lorsqu’ils se sentent en sécurité ».",
      },
      {
        question:
          "Why does reducing car space continue to spark lively debate?",
        questionPt:
          "Por que reduzir o espaço dos carros continua gerando debates acalorados?",
        options: [
          "Outer-suburb commuters, tradespeople, delivery drivers, and people with reduced mobility worry about losing essential access.",
          "Cyclists complain that new bike lanes along the Seine are poorly shaded.",
          "City-center residents miss the lively buzz of traffic in Strasbourg and Nantes.",
          "Public transit drivers warn that tram and metro lines cannot handle more passengers.",
        ],
        optionsPt: [
          "Moradores de áreas periurbanas, artesãos, entregadores e pessoas com mobilidade reduzida temem perder acessos essenciais.",
          "Ciclistas reclamam que as novas ciclovias às margens do Sena têm pouca sombra.",
          "Moradores do centro sentem falta do movimento animado do trânsito em Estrasburgo e Nantes.",
          "Motoristas de transporte público alertam que bondes e metrôs não suportam mais passageiros.",
        ],
        correctIndex: 0,
        explanation:
          "Suburban residents rely on cars far from transit, and « les artisans, les livreurs et les personnes à mobilité réduite rappellent qu’une ville sans voitures ne doit jamais devenir une ville inaccessible ».",
        explanationPt:
          "Moradores periurbanos dependem do carro longe do transporte coletivo, e « les artisans, les livreurs et les personnes à mobilité réduite rappellent qu’une ville sans voitures ne doit jamais devenir une ville inaccessible ».",
      },
      {
        question:
          "What is the author’s main conclusion about how cities should transition away from cars?",
        questionPt:
          "Qual é a principal conclusão do autor sobre como as cidades devem conduzir a transição para menos carros?",
        options: [
          "Cities should ban private vehicles immediately to address the climate crisis.",
          "Cities should wait until outer-suburb residents voluntarily switch to bicycles.",
          "Cities should build reliable, fair alternatives like transit and park-and-ride hubs before closing streets.",
          "Cities should pedestrianize riverbanks only while keeping historic shopping streets open to cars.",
        ],
        optionsPt: [
          "As cidades devem proibir veículos particulares imediatamente para enfrentar a crise climática.",
          "As cidades devem esperar até que moradores dos subúrbios passem voluntariamente a usar bicicletas.",
          "As cidades devem criar alternativas confiáveis e justas, como transporte coletivo e estacionamentos integrados, antes de fechar as ruas.",
          "As cidades devem liberar apenas as margens dos rios para pedestres, mantendo carros nas ruas comerciais.",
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
          "Why do the narrator and their friends feel disappointed around eight o’clock in Lyon?",
        questionPt:
          "Por que o narrador e seus amigos ficam decepcionados por volta das oito horas em Lyon?",
        options: [
          "The concert inside the opera house is already full when they arrive.",
          "A summer downpour forces outdoor musicians to pack up, making them think the evening is over.",
          "The amateur choir they wanted to hear cancels its performance by the Rhône.",
          "The covered arcade near the opera is too crowded to shelter everyone.",
        ],
        optionsPt: [
          "O concerto dentro da ópera já está lotado quando eles chegam.",
          "Uma chuva forte de verão obriga os músicos na rua a guardar tudo, fazendo-os achar que a noite acabou.",
          "O coral amador que eles queriam ouvir cancela a apresentação junto ao Ródano.",
          "A galeria coberta perto da ópera está lotada demais para abrigar todo mundo.",
        ],
        correctIndex: 1,
        explanation:
          "When « une averse d’été oblige les musiciens installés dehors à ranger vite leurs guitares », they feel disappointed « parce que nous pensions que la soirée était déjà terminée ».",
        explanationPt:
          "Quando « une averse d’été oblige les musiciens installés dehors à ranger vite leurs guitares », eles ficam decepcionados « parce que nous pensions que la soirée était déjà terminée ».",
      },
      {
        question:
          "What makes the jazz trio’s music sound so warm and alive even without amplifiers or a stage?",
        questionPt:
          "O que faz a música do trio de jazz soar tão calorosa e viva mesmo sem amplificadores nem palco?",
        options: [
          "Microphones lent to them by the outdoor bands from the nearby square.",
          "A small wooden platform already built inside the covered passage.",
          "A group of choir singers joining in alongside the saxophone and accordion.",
          "The natural acoustics of the stone-walled covered arcade.",
        ],
        optionsPt: [
          "Microfones emprestados pelas bandas ao ar livre da praça vizinha.",
          "Um pequeno tablado de madeira já montado dentro da passagem coberta.",
          "Um grupo de cantores de coral acompanhando o saxofone e o acordeão.",
          "A acústica natural da galeria de pedra.",
        ],
        correctIndex: 3,
        explanation:
          "The narrator notes that « L’acoustique de la galerie en pierre rend leur musique incroyablement chaude et vivante ».",
        explanationPt:
          "O narrador observa que « L’acoustique de la galerie en pierre rend leur musique incroyablement chaude et vivante ».",
      },
      {
        question:
          "How does the crowd react to the impromptu jazz performance under the arcade?",
        questionPt:
          "Como o público reage à apresentação improvisada de jazz sob a galeria?",
        options: [
          "About fifty people gather to clap along, an older couple starts dancing, and no one wants to leave.",
          "Passersby applaud briefly before hurrying home while the rain is still light.",
          "Nearby shopkeepers ask the trio to stop playing because the walkway is blocked.",
          "Listeners convince the trio to move back onto the square as soon as the clouds thin.",
        ],
        optionsPt: [
          "Cerca de cinquenta pessoas se reúnem marcando o ritmo, um casal idoso começa a dançar e ninguém quer ir embora.",
          "Os transeuntes aplaudem brevemente antes de correr para casa enquanto a chuva ainda está fraca.",
          "Lojistas vizinhos pedem que o trio pare de tocar porque a passagem ficou bloqueada.",
          "Os ouvintes convencem o trio a voltar para a praça assim que as nuvens diminuem.",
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
