import type { GradedReadingPtOverlay } from "../types";

/**
 * Direct JP → PT-BR and FR → PT-BR overlays for the 14 graded reading expansion items
 * (4 public-domain classics + 10 original books and short reads).
 * Original JP/FR chapter titles remain intact when `chapter.title` is omitted.
 */
export const PT_GRADED_READING_EXPANSION_OVERLAYS: Record<string, GradedReadingPtOverlay> = {
  // =========================================================================
  // JAPANESE PUBLIC-DOMAIN CLASSICS (2)
  // =========================================================================
  "jp-classic-tebukuro": {
    portugueseTitle: "Comprando Luvas",
    blurb:
      "O clássico conto de inverno de Niimi Nankichi (1933), sobre uma raposinha que vai sozinha até a cidade nevada comprar luvas quentinhas de lã.",
    chapters: [
      {
        subtitle: "Capítulo 1 · Uma manhã fria de neve",
        paragraphTranslations: [
          "O inverno rigoroso chegou à floresta do norte. Certa manhã, a raposinha tentou sair da toca, mas voltou correndo, toda apressada. “Mamãe, alguma coisa espetou meus olhos! Tira pra mim!”, gritou ela. A mãe raposa olhou assustada, mas não havia absolutamente nada dentro dos olhos do filhote.",
          "Quando a mãe raposa espiou devagarinho lá fora, viu que havia nevado de montão durante a noite. O sol da manhã refletia sobre o manto branco de neve que cobria tudo, brilhando de um jeito ofuscante. A raposinha, que via neve pela primeira vez na vida, tinha se assustado com aquela claridade tão forte.",
          "Ao descobrir que aquilo era neve, a raposinha ficou toda animada, saiu correndo e se pôs a rolar pelo campo inteirinho branco. Pouco depois, porém, voltou correndo e dizendo: “Mamãe, minhas mãozinhas estão geladas, estão ardendo de frio!” As duas patinhas miúdas estavam congeladas e vermelhinhas, parecendo dois botões vermelhos.",
          "A mãe raposa ficou com pena e aqueceu delicadamente as patas do filhote com o próprio bafo quentinho. “Hoje à noite, vamos até a cidade comprar luvas de lã para você, está bem?” Logo caiu uma noite silenciosa e, pela estrada nevada sob o brilho das estrelas, mãe e filho saíram caminhando rumo às luzes da cidade.",
        ],
        glossaryMeanings: [
          "toca; caverna; cova",
          "refletir (luz)",
          "ofuscante; brilhante demais para os olhos",
          "campo aberto; pradaria",
          "congelar; ficar dormente de frio",
          "lã de tricô; fio de lã",
        ],
      },
      {
        subtitle: "Capítulo 2 · A mão humana e a chapelaria",
        paragraphTranslations: [
          "Quando as luzes da cidade ficaram próximas, os passos da mãe raposa estacaram de repente. Ela se lembrou de uma vez, muito tempo atrás, em que fora à cidade, tinha sido perseguida pelos humanos e passara por um baita sufoco. “A mamãe está com medo e não consegue ir mais longe. Meu pequeno, vá sozinho, por favor.” Dizendo isso, a mãe raposa transformou uma das patas do filhote numa mãozinha graciosa de criança humana.",
          "“Escute bem: a casa com uma placa de chapéu preto pendurada é a chapelaria. Bata de leve na porta — toc, toc — e, quando ela abrir só um pouquinho, estenda sem falta esta mão de gente. Nunca, de jeito nenhum, mostre a pata de raposa.” A mãe raposa colocou duas moedas de níquel na mão dele e o acompanhou com o olhar, cheia de preocupação.",
          "Pisando na neve que rangia sob seus passos, a raposinha entrou sozinha na cidade. Das janelas de todas as casas escapava uma luz acolhedora, e lá de dentro vinham conversas animadas e cantorias. Por fim, ela avistou a placa com o chapéu-coco preto que procurava e parou diante da porta, com o coração disparado.",
          "Bateu de leve — toc, toc — exatamente como a mãe ensinara, e a porta se abriu numa fresta fina enquanto uma voz perguntava lá de dentro: “Quem é?” A luz forte escorreu sobre a neve e a raposinha se atrapalhou inteira. Sem querer, enfiou pela fresta a pata que continuava sendo de raposa e disse: “Por favor, me dê luvas do tamanho certo para as minhas mãos.”",
        ],
        glossaryMeanings: [
          "passar por um sufoco; ter uma experiência terrível",
          "placa; letreiro de loja",
          "moeda de níquel; moeda prateada",
          "acompanhar a partida; ver alguém ir embora",
          "chapéu-coco; chapéu alto preto",
          "fresta; abertura estreita",
        ],
      },
      {
        subtitle: "Capítulo 3 · Os humanos são mesmo bondosos",
        paragraphTranslations: [
          "“Ah, não, errei!” O peito da raposinha disparou como um sino tocando depressa. O dono da chapelaria pareceu surpreso por um instante, mas não gritou nem fez alarde: pegou com delicadeza as duas moedas apoiadas na pata de raposa. Depois de bater uma moeda de níquel na outra para conferir se eram verdadeiras, tirou da prateleira um par de luvas infantis bem quentinhas e entregou na pata dela.",
          "“Obrigado”, agradeceu a raposinha num fio de voz, abraçou firme as luvas e saiu em disparada. Já não sentia medo nenhum. No caminho de volta, ao passar debaixo de uma janela, ouviu lá de dentro a cantiga de ninar suave de uma mãe humana colocando seu bebê para dormir.",
          "Aquela voz serena fez a raposinha se lembrar na hora da própria mãe, e ela correu de volta para a borda da floresta. A mãe raposa, que esperava quieta na neve, abraçou o filhote com lágrimas nos olhos assim que o viu são e salvo. Mostrando as luvas novas, a raposinha contou com toda a sinceridade que tinha errado e estendido a pata de raposa.",
          "“Mamãe, os humanos não dão medo nenhum! Mesmo vendo minha pata de verdade, ele me deu luvas tão macias.” A raposinha calçou as luvas, radiante. Olhando ao longe para as luzes da cidade, a mãe raposa murmurou baixinho na noite nevada: “Será que os humanos são mesmo bons? Será que os humanos são mesmo bons?”",
        ],
        glossaryMeanings: [
          "por um instante; um segundo",
          "conferir; verificar; certificar-se",
          "cantiga de ninar",
          "sereno; calmo; tranquilo",
          "são e salvo; ileso",
          "sincero; honesto",
        ],
      },
    ],
  },

  "jp-classic-kumo": {
    portugueseTitle: "O Fio da Aranha",
    blurb:
      "A célebre fábula moral de Akutagawa Ryūnosuke (1918), em que Buda baixa um único fio prateado de aranha até as profundezas do inferno para salvar o bandido Kandata.",
    chapters: [
      {
        subtitle: "Capítulo 1 · O lago de lótus do Paraíso",
        paragraphTranslations: [
          "Aconteceu certo dia. O Buda Shakyamuni passeava sozinho, sem pressa, à beira do lago de lótus do Paraíso. As flores de lótus que desabrochavam no lago eram todas brancas como pérolas e, de seus miolos dourados, um perfume indescritivelmente doce espalhava-se sem cessar por todo o ambiente. Era justamente manhã no Paraíso.",
          "Logo o Buda parou à margem do lago e, por entre as folhas de lótus que cobriam a superfície da água, lançou por acaso um olhar para baixo. Como o fundo do lago de lótus do Paraíso fica exatamente acima das profundezas do Inferno, através da água transparente feito cristal avistavam-se com nitidez o Rio Sanzu e a Montanha de Agulhas, como se olhasse por uma luneta mágica.",
          "Foi então que, lá no fundo do Inferno, um homem chamado Kandata, que se agitava em meio aos outros condenados, chamou-lhe a atenção. Em vida, esse Kandata fora um grande bandido que matara pessoas, incendiara casas e praticara toda sorte de maldades. Ainda assim, havia registro de uma única boa ação sua: certa vez, ao atravessar uma mata fechada, viu uma pequena aranha rastejando na beira do caminho, reconsiderou — “Não, por menor que seja, também tem vida; seria maldade esmagá-la à toa” — e poupou-a sem pisar nela.",
          "O Buda lembrou-se daquele único gesto de compaixão e pensou que, se fosse possível, gostaria de resgatar aquele homem do Inferno. Por sorte, ao olhar ao lado, viu sobre uma folha de lótus verde como jade uma aranha do Paraíso tecendo um belo fio prateado. O Buda tomou o fio com delicadeza entre os dedos e, por entre os lótus brancos, baixou-o em linha reta rumo ao distante fundo do Inferno.",
        ],
        glossaryMeanings: [
          "Paraíso; Terra Pura",
          "lago de lótus",
          "sem cessar; incessantemente",
          "pecador; condenado",
          "compaixão; misericórdia",
          "jade",
        ],
      },
      {
        subtitle: "Capítulo 2 · Subindo pelo fio de prata",
        paragraphTranslations: [
          "Lá embaixo, no Lago de Sangue do fundo do Inferno, estava Kandata, afundando e voltando à tona junto com os demais condenados. Para onde quer que olhasse, tudo era breu fechado; quando algo parecia despontar vagamente na escuridão, era apenas o brilho sinistro das agulhas da Montanha de Agulhas. O silêncio ao redor lembrava o de um cemitério, quebrado somente pelos suspiros fracos dos condenados.",
          "Contudo, num dado momento, Kandata olhou sem querer para o alto e viu que, naquela escuridão quieta, descia suavemente bem sobre ele, vindo lá do céu longínquo, um único fio prateado de aranha que reluzia bem fino. Assim que o avistou, Kandata bateu palmas de alegria sem pensar duas vezes. “Se eu me agarrar a este fio e subir até o fim, com certeza vou conseguir escapar do Inferno! Com sorte, talvez dê até para entrar no Paraíso!”",
          "Com esse pensamento, Kandata segurou logo o fio de aranha com firmeza com as duas mãos e começou a se puxar para cima com todas as forças. Como sempre fora um grande ladrão, tinha bastante prática nesse tipo de façanha. Mas entre o Inferno e o Paraíso há dezenas de milhares de léguas, de modo que, por mais que se apressasse, não era fácil alcançar o topo. Depois de subir um bom pedaço, até o forte Kandata ficou exausto e resolveu parar no meio do caminho para tomar fôlego.",
          "Pendurado no fio, olhou lá para baixo e viu que o Lago de Sangue onde estivera momentos antes já se escondia sob uma névoa escura. “Desse jeito, sair do Inferno vai ser moleza!”, começou ele a rir, triunfante — e foi nesse exato instante que reparou em algo. Mais abaixo no fio de aranha, incontáveis condenados vinham escalando atrás dele, subindo sem parar feito uma fileira de formigas.",
        ],
        glossaryMeanings: [
          "escuridão total; breu",
          "sem pensar; casualmente; por acaso",
          "os céus; as alturas celestes",
          "puxar-se para cima mão sobre mão",
          "ficar exausto; cansar-se muito",
          "fileira; procissão; fila",
        ],
      },
      {
        subtitle: "Capítulo 3 · O fio partido e a tarde tranquila",
        paragraphTranslations: [
          "Ao ver aquilo, Kandata ficou paralisado de espanto e pavor, de boca aberta. Se aquele fio fininho de aranha já parecia prestes a arrebentar só com o peso dele, como poderia suportar o peso de tanta gente? Se se partisse no meio do caminho, até ele, que tinha tido tanto trabalho para subir até ali, despencaria de cabeça de volta ao Inferno.",
          "Enquanto esses pensamentos lhe passavam pela cabeça, centenas e milhares de condenados rastejavam para fora do sombrio Lago de Sangue e iam subindo em fila indiana, cheios de empenho, pelo fio levemente luminoso. Sem aguentar mais, Kandata soltou enfim um berro a plenos pulmões: “Ei, seus condenados! Este fio de aranha é meu! Quem deu licença para vocês subirem por aqui? Desçam! Desçam já!”",
          "Foi nesse exato instante. O fio de aranha, que até então não dera nenhum sinal de ceder, arrebentou-se de súbito com um estalo seco bem acima do ponto onde Kandata estava pendurado. Sem tempo nem para gritar, Kandata cortou o ar girando feito um pião e despencou num piscar de olhos, de cabeça para baixo, rumo às profundezas escuras. Atrás dele restou apenas um pedaço curto do fio de aranha do Paraíso, cintilando fino no meio do céu sem lua nem estrelas.",
          "De pé à margem do lago de lótus do Paraíso, o Buda acompanhou toda a cena do começo ao fim; por fim, com uma expressão entristecida no rosto, recomeçou a caminhar devagar. O coração impiedoso de Kandata, preocupado em escapar do Inferno pensando somente em si mesmo, decerto lhe parecera mesquinho. Ainda assim, as flores brancas de lótus balançavam como se nada soubessem, e no Paraíso já se aproximava a hora do meio-dia.",
        ],
        glossaryMeanings: [
          "suportar; aguentar; resistir",
          "de cabeça para baixo; em queda livre",
          "nesse exato instante; logo que",
          "pião (brinquedo)",
          "toda a sequência de acontecimentos, do começo ao fim",
          "impiedoso; sem compaixão; cruel",
        ],
      },
    ],
  },

  // =========================================================================
  // FRENCH PUBLIC-DOMAIN CLASSICS (2)
  // =========================================================================
  "fr-classic-seguin": {
    portugueseTitle: "A Cabra do Senhor Seguin",
    blurb:
      "A clássica fábula provençal de Alphonse Daudet (Cartas do Meu Moinho, 1866), sobre uma cabritinha branca cheia de brio que sonha com a liberdade na montanha.",
    chapters: [
      {
        subtitle: "O cercado do senhor Seguin",
        paragraphTranslations: [
          "O senhor Seguin nunca tinha tido sorte com suas cabras. Perdia todas do mesmo jeito: numa bela manhã, elas arrebentavam a corda, fugiam para a montanha e, lá no alto, o lobo as devorava. Nem os carinhos do dono nem o medo do lobo conseguiam segurá-las. Eram, ao que parecia, cabras independentes, desejosas a todo custo de ar livre e liberdade.",
          "O bom senhor Seguin, que não entendia nada do temperamento de seus bichos, ficava consternado. Depois de perder seis, não desanimou e comprou uma sétima cabra; só que, dessa vez, teve o cuidado de escolhê-la bem novinha, para que se acostumasse melhor a viver com ele. Ah, como era bonita a pequena Blanquette, com seus olhos meigos, seus cascos pretos e luzidios e seus chifres listrados!",
          "O senhor Seguin tinha atrás de casa um cercado rodeado de pilriteiros. Foi ali que instalou sua nova moradora, presa a uma estaca no canto mais bonito do pasto, tomando o cuidado de deixar bastante corda. Nos primeiros dias, Blanquette pareceu encantada e pastou a relva tenra com tanto gosto que seu dono finalmente se julgou salvo. “Eis ao menos uma que não vai se entediar aqui comigo!”, dizia ele, esfregando as mãos.",
          "Mas, certa manhã, Blanquette voltou a cabeça para a montanha azul que brilhava ao longe e soltou um longo suspiro. A partir daquele dia, o capim do cercado lhe pareceu sem graça; ela emagreceu, seu leite minguou e passava o dia inteiro puxando a corda, balindo com tristeza. “Escute, senhor Seguin”, disse-lhe enfim, “estou definhando aqui; deixe-me ir para a montanha.” O pobre homem implorou que ficasse e lhe falou do lobo — até a velha Renaude, que lutara uma noite inteira, acabara devorada de manhã.",
        ],
        glossaryMeanings: [
          "a todo custo; custe o que custar",
          "consternado; desolado; abatido",
          "cascos (de animal)",
          "um cercado; um pasto fechado",
          "pilriteiros; espinheiros-alvos",
          "definhar; consumir-se de tristeza ou saudade",
        ],
      },
      {
        subtitle: "A liberdade na montanha",
        paragraphTranslations: [
          "Vendo que nada adiantava, o senhor Seguin resolveu proteger sua cabra mesmo contra a vontade dela. “Vou te trancar no estábulo”, disse-lhe com o rosto fechado, “e lá você ficará para sempre!” Empurrou-a para dentro de um estábulo completamente escuro e fechou a porta com duas voltas na chave. Infelizmente, tinha se esquecido da janelinha dos fundos e, mal virou as costas, a pequena Blanquette esgueirou-se por ela e saltou rumo às alturas.",
          "Quando a cabra branca chegou à montanha, foi um encantamento geral. Nunca os velhos abetos tinham visto coisa tão graciosa. Receberam-na como uma pequena rainha: os castanheiros curvavam-se até o chão para acariciá-la com a ponta dos galhos, e as giestas douradas se abriam à sua passagem, perfumando o ar morno. A montanha inteira fez festa para ela.",
          "Nada mais de corda, nada mais de estaca… nada que a impedisse de saltitar e pastar à vontade! Lá em cima, o capim subia acima dos seus chifres, fino, saboroso, perfumado por mil ervas silvestres: tomilho, lavanda e brotos tenros que ela nunca havia provado no cercado. Rolava pelas encostas, saltava por cima das torrentes e se erguia na beira dos rochedos para contemplar, lá bem embaixo, a casinha minúscula do senhor Seguin.",
          "Por volta do meio-dia, correndo de um lado para o outro, deu de cara com um bando de camurças que pastavam ao sol. Nossa pequena aventureira de pelagem branca fez o maior sucesso; ofereceram-lhe o melhor lugar junto à fonte fresca, e todos aqueles senhores mostraram-se muito galantes. Blanquette viveu assim o dia mais lindo de sua vida, embriagada de luz, de vento e de liberdade.",
        ],
        glossaryMeanings: [
          "com duas voltas na chave; bem trancado",
          "um encantamento; um enlevo; grande prazer",
          "as giestas (arbustos serranos de flores douradas)",
          "perfumar; encher o ar de aroma",
          "saltitar; brincar pulando",
          "à vontade; ao seu bel-prazer",
        ],
      },
      {
        subtitle: "A luta até o amanhecer",
        paragraphTranslations: [
          "De repente, o vento esfriou. A montanha ficou roxa: caía a tarde. “Já!”, exclamou a cabritinha, parando toda espantada. Lá embaixo, os campos mergulhavam na bruma, e o cercado do senhor Seguin desaparecia sob um véu cinzento. Ouviu os sininhos de um rebanho levado de volta à aldeia e seu coração se apertou por um segundo: um uivo rouco ecoou na floresta — “Uuu! Uuu!” — e ela pensou no lobo.",
          "No mesmo instante, uma trompa soou bem longe no vale. Era o bom senhor Seguin fazendo uma última tentativa para chamá-la de volta. “Volta! Volta!”, parecia clamar a trompa. Blanquette teve enorme vontade de descer; mas, ao lembrar-se da estaca, da corda e da cerca do pasto, pensou que não suportaria mais aquela vida e que valia mais ficar. A trompa não soou mais.",
          "A cabra ouviu atrás de si um barulho de folhas secas. Virou-se e viu na sombra duas orelhas curtas, bem em pé, e dois olhos que reluziam: era o lobo. Enorme, imóvel, sentado sobre as patas traseiras, observava-a com calma passando a língua pelos beiços. Blanquette compreendeu que estava perdida; ainda assim, lembrando-se da velha Renaude, não pensou nem por um segundo em fugir. Abaixou a cabeça, apontou os chifres para a frente e preparou-se para o combate.",
          "Mais de dez vezes durante aquela longa noite, a corajosa cabritinha obrigou o lobo a recuar para tomar fôlego. Entre uma investida e outra, colhia depressa um raminho da sua erva querida e voltava à luta, ainda de boca cheia. As estrelas apagaram-se uma a uma; Blanquette redobrava a coragem quando, enfim, um clarão pálido despontou no horizonte e o canto de um galo subiu da pequena fazenda. “Enfim!”, murmurou a pobre criatura, que só esperava o dia para morrer; e estendeu-se no chão sobre sua bela pelagem branca, tendo resistido até a manhã.",
        ],
        glossaryMeanings: [
          "a bruma; a neblina",
          "rouco; áspero (som ou grito)",
          "uma trompa (de caça ou chamada)",
          "reluzir; brilhar na sombra",
          "tomar fôlego; recuperar o ar",
          "uma pequena propriedade rural; um sítio",
        ],
      },
    ],
  },

  "fr-classic-parure": {
    portugueseTitle: "O Colar",
    blurb:
      "O célebre conto de ironia e vaidade de Guy de Maupassant (1884), acompanhando Mathilde Loisel por um baile deslumbrante e dez implacáveis anos de dívidas.",
    chapters: [
      {
        subtitle: "O convite para o ministério",
        paragraphTranslations: [
          "Mathilde era uma dessas jovens bonitas e encantadoras nascidas, como por um engano do destino, numa família de funcionários modestos. Sem dote e sem perspectivas, casara-se com um pequeno escrevente do Ministério da Instrução Pública. Sofria sem cessar, sentindo-se nascida para todas as delicadezas e todos os luxos. A pobreza de seu apartamento, a feiura das paredes, o desgaste das cadeiras, tudo a torturava e indignava, enquanto sonhava com grandes salões forrados de seda e jantares suntuosos.",
          "Certa noite, o marido voltou para casa com ar triunfante, segurando na mão um grande envelope. “Tome”, disse ele, “eis algo para você.” Ela rasgou o papel com pressa e retirou um cartão impresso que dizia que o ministro da Instrução Pública convidava o senhor e a senhora Loisel a passar a noite no palácio do ministério, na segunda-feira, dezoito de janeiro. Em vez de ficar radiante como o marido esperava, ela atirou o convite sobre a mesa com despeito, murmurando: “O que você quer que eu faça com isso? Não tenho vestido de festa e, portanto, não posso ir a esse baile.”",
          "Desolado ao vê-la chorar, o senhor Loisel perguntou quanto custaria um vestido apropriado que pudesse servir em outras ocasiões. Ela refletiu por alguns segundos e respondeu, hesitante, que talvez conseguisse se arranjar com quatrocentos francos. Ele empalideceu de leve, pois vinha guardando exatamente essa quantia para comprar uma espingarda de caça; ainda assim, sorriu e lhe concedeu o dinheiro para que tivesse um belo vestido.",
          "A festa se aproximava e o vestido estava quase pronto, mas a senhora Loisel continuava triste e inquieta: não tinha uma única joia, nem uma pedrinha para usar. A conselho do marido, foi procurar sua amiga de colégio, a rica senhora Forestier, e contou-lhe sua aflição. Jeanne abriu na mesma hora seu porta-joias e lhe disse para escolher. Depois de experimentar pulseiras e pérolas, Mathilde descobriu de repente, num estojo de cetim preto, um magnífico colar de diamantes; seu coração disparou num desejo incontido, e a amiga lho emprestou de bom grado.",
        ],
        glossaryMeanings: [
          "um dote",
          "um escrevente; funcionário subalterno",
          "com despeito; com contrariedade",
          "um traje de gala; vestido de festa",
          "um estojo de joia",
          "um colar de diamantes (lit. rio de diamantes)",
        ],
      },
      {
        subtitle: "Uma noite de triunfo e pânico",
        paragraphTranslations: [
          "Chegou o dia da festa. A senhora Loisel teve um sucesso estrondoso. Estava mais bonita que todas, elegante, graciosa, sorridente e louca de alegria. Todos os homens a olhavam, perguntavam seu nome, queriam ser apresentados a ela. Dançava com embriaguez, com arrebatamento, inebriada pelo prazer, sem pensar em mais nada no triunfo de sua beleza e naquela nuvem de felicidade feita de tantas homenagens.",
          "Partiu por volta das quatro da manhã. Desde a meia-noite, o marido cochilava num pequeno salão deserto junto a outros três cavalheiros cujas esposas se divertiam muito. Ele jogou sobre os ombros dela os agasalhos modestos que trouxera para a saída, cuja simplicidade destoava da elegância do vestido de baile. Ela percebeu e quis fugir depressa para não ser notada pelas outras mulheres que se envolviam em peles luxuosas. Desceram em direção ao Sena tremendo de frio e só encontraram uma velha carruagem noturna no cais.",
          "A carruagem levou-os até a porta de casa, na rua dos Mártires, e eles subiram tristemente para o apartamento. Para ela, tudo havia acabado. Diante do espelho, tirou o xale com que cobrira os ombros para se ver uma última vez em todo o seu esplendor. Mas de súbito soltou um grito lancinante: já não tinha o colar de diamantes no pescoço! O marido, já meio despido, correu até ela: “O que houve?” Ela se voltou para ele, apavorada: “Eu… eu… perdi o colar da senhora Forestier!”",
          "Procuraram nas dobras do vestido, nas dobras do casaco, nos bolsos, por toda parte; não acharam nada. Loisel vestiu-se na hora e saiu de novo no frio cortante para refazer a pé todo o trajeto que haviam percorrido. Só voltou por volta das sete horas, com o rosto encovado e pálido: não tinha encontrado nada. Depois foi à delegacia, aos jornais para oferecer uma recompensa e às companhias de carruagens; o dia inteiro se passou numa angústia terrível diante daquele desastre medonho.",
        ],
        glossaryMeanings: [
          "estrondoso; deslumbrante; retumbante",
          "inebriada; embriagada (de prazer)",
          "tremer de frio; bater o queixo",
          "uma carruagem de aluguel (fiacre)",
          "o espelho",
          "apavorada; tomada de pânico",
        ],
      },
      {
        subtitle: "Dez anos de dívidas",
        paragraphTranslations: [
          "Ao fim de uma semana, perdida toda esperança, decidiram que era preciso substituir a joia. Numa loja do Palais-Royal, encontraram um colar de diamantes que lhes pareceu exatamente igual ao que procuravam. Custava quarenta mil francos, mas o joalheiro aceitou vendê-lo por trinta e seis mil. Loisel possuía dezoito mil francos deixados por seu pai; tomou emprestado o restante a juros ruinosos, assinando promissórias e comprometendo todo o futuro de sua vida.",
          "Quando a senhora Loisel devolveu o estojo à senhora Forestier, esta lhe disse com ar magoado que ela devia tê-lo trazido mais cedo. Nem sequer abriu a caixa, coisa que Mathilde temera com toda a alma. Então começou a vida horrível dos necessitados. Dispensaram a empregada, mudaram de endereço e alugaram um quartinho estreito no sótão. Mathilde conheceu os serviços pesados da casa: lavava a louça engordurada, descia o lixo toda manhã e subia baldes de água parando a cada andar para tomar fôlego, vestida como mulher do povo e pechinchando centavo por centavo seu minguado dinheiro.",
          "O marido trabalhava à noite passando a limpo as contas de um comerciante e, de madrugada, fazia cópias a cinco soldos por página. Essa vida durou dez anos. Ao cabo de dez anos, tinham pagado tudo, inclusive os juros acumulados. A senhora Loisel parecia velha agora: tornara-se a mulher forte, dura e áspera dos lares pobres, de mãos avermelhadas e voz alta. Mas às vezes, sentada perto da janela, ainda pensava naquela noite de outrora, naquele baile onde fora tão bela e tão festejada.",
          "Num domingo em que passeava pelos Champs-Élysées para descansar das lidas da semana, avistou de repente a senhora Forestier, sempre jovem, sempre bonita, sempre encantadora. Agora que a dívida estava quitada, Mathilde decidiu confessar-lhe tudo. Jeanne não a reconheceu de início, de tão mudada que estava, e depois a ouviu estupefata relatar a perda do colar, a compra do substituto e os dez anos de miséria. Profundamente comovida, a senhora Forestier segurou-lhe as duas mãos: “Oh, minha pobre Mathilde! Mas o meu era falso! Valia no máximo quinhentos francos!”",
        ],
        glossaryMeanings: [
          "um joalheiro",
          "tomar emprestado (dinheiro)",
          "um quarto de sótão; água-furtada",
          "reembolsar; quitar; pagar de volta",
          "as tarefas; as lidas domésticas",
          "a estupefação; o espanto profundo",
        ],
      },
    ],
  },

  // =========================================================================
  // JAPANESE ORIGINAL MINI-BOOKS (2)
  // =========================================================================
  "jp-book-kyoto-mystery": {
    portugueseTitle: "O Relógio Antigo do Beco e o Envelope Azul",
    blurb:
      "Em uma tranquila loja de antiguidades em Kyoto, um relógio de parede parado há quarenta anos esconde um envelope azul desbotado — e um delicado mistério do passado.",
    chapters: [
      {
        subtitle: "Capítulo 1 · O pêndulo parado",
        paragraphTranslations: [
          "Num beco tranquilo de Kyoto fica a pequena loja de antiguidades tocada pelo meu avô. Lá dentro, onde se alinham tigelas antigas de chá, caixas de madeira e garrafas de vidro, paira sempre um cheiro levemente adocicado de madeira envelhecida. Nos sábados em que não tenho aula na faculdade, adoro ajudar a cuidar do balcão.",
          "Numa tarde de outono, uma mulher de modos delicados entrou na loja carregando com todo cuidado um velho relógio de parede. “Encontrei isto quando estava arrumando o quarto do meu tio. Ficou parado por quarenta anos, mas será que tem conserto?”, perguntou ela em voz baixa.",
          "Meu avô ajeitou os óculos e passou os dedos com carinho pelo pêndulo de latão do relógio. Os ponteiros no mostrador estavam parados exatamente nas cinco horas. “É um relógio muito bem-feito. Vamos dar uma olhada por dentro”, disse ele.",
          "Depois que a cliente foi embora, meu avô abriu devagarinho a tampa traseira do relógio e, de uma fresta entre as engrenagens, deslizou um envelope fininho azul-claro. As bordas do papel estavam um pouco desbotadas, mas o lacre parecia nunca ter sido aberto.",
        ],
        glossaryMeanings: [
          "beco; viela nos fundos",
          "loja de antiguidades; antiquário",
          "pêndulo",
          "mostrador (de relógio)",
          "tampa traseira",
          "engrenagem; roda dentada",
        ],
      },
      {
        subtitle: "Capítulo 2 · A carta sem carimbo",
        paragraphTranslations: [
          "Ligamos na mesma hora para a cliente para avisar que havia saído um envelope de dentro do relógio. Com a voz surpresa, ela respondeu: “Por favor, dê uma olhada no que tem dentro. Pode ser algo que meu tio queria entregar a alguém.”",
          "O envelope azul não tinha selo nem carimbo postal; na frente, escrito a caneta-tinteiro, havia apenas “Para Tsubaki”. Quando abri com cuidado, encontrei um cartão-postal antigo, um bilhete e uma pétala seca de camélia.",
          "No bilhete, junto a uma data de novembro de quarenta anos atrás, restava um recado curto em letra caprichada: “Quando o relógio bater cinco horas, estarei esperando perto da ponte dos salgueiros. Muito obrigado por tudo até hoje. — H.K.”",
          "“Será que Tsubaki é o nome de uma pessoa? Ou o nome de algum estabelecimento?”, murmurei. Olhando bem o verso do cartão-postal, notei o carimbo bem fraquinho de uma pequena xícara de café.",
        ],
        glossaryMeanings: [
          "carimbo postal",
          "caneta-tinteiro",
          "cartão-postal ilustrado",
          "camélia (flor)",
          "salgueiro (árvore)",
        ],
      },
      {
        subtitle: "Capítulo 3 · A cafeteria da ponte dos salgueiros",
        paragraphTranslations: [
          "Na tarde seguinte, levando o bilhete como pista, caminhei pela ruazinha estreita à beira do canal Takase. Assim que atravessei uma ponte pequena onde galhos de salgueiro balançavam sobre a água, avistei bem na esquina uma antiga cafeteria de madeira. Na porta de vidro estava escrito “Café · Tsubaki”.",
          "Um sininho tilintou, e de trás do balcão veio me receber um dono de cabelos brancos e ar acolhedor. O salão estava tomado pelo cheiro de grãos torrados, e várias fotografias antigas em preto e branco enfeitavam a parede.",
          "Depois de pedir um café coado quentinho, mostrei com delicadeza o envelope azul e uma foto do relógio. O dono arregalou os olhos e abriu um sorriso cheio de saudade. “Ah, esta é a letra do Ken’ichi, um rapaz que estava fazendo aprendizado de relojoeiro”, disse ele.",
          "Segundo o dono, Ken’ichi passava ali todo dia depois do trabalho para tomar café. No dia em que precisou se mudar às pressas para Osaka, pretendia presentear a cafeteria com aquele relógio em agradecimento, mas um tufão adiantou o horário do trem e ele acabou indo embora sem conseguir entregá-lo.",
        ],
        glossaryMeanings: [
          "pista; indício",
          "cabelos brancos ou grisalhos",
          "torra; torrefação (de café)",
          "arregalar os olhos de surpresa",
          "aprendizado; treinamento de ofício",
          "relojoeiro",
        ],
      },
      {
        subtitle: "Capítulo 4 · As badaladas das cinco",
        paragraphTranslations: [
          "No fim daquela semana, meu avô removeu com paciência toda a ferrugem do relógio, passou óleo nas engrenagens miúdas e enfim concluiu o conserto. Quando ele deu um leve toque no pêndulo, um tique-taque sereno começou a ecoar pela loja.",
          "No domingo no fim da tarde, a sobrinha que trouxera o relógio e eu fomos até o “Tsubaki” levando o relógio consertado e o envelope azul. O dono pendurou o relógio com todo zelo num prego vazio que havia deixado reservado na parede ao lado do balcão.",
          "“Em vida, meu tio vivia dizendo que o café de uma cafeteria de Kyoto era o mais gostoso que já tinha tomado”, sorriu ela. O dono leu em silêncio a carta do envelope azul e enxugou discretamente o canto dos olhos.",
          "Bem naquele instante, os ponteiros do velho relógio apontaram para as cinco horas. Soaram cinco badaladas graves e calorosas — blém, blém. Diante de uma promessa que chegava atravessando quarenta anos, a cafeteria ao entardecer se encheu de aplausos suaves.",
        ],
        glossaryMeanings: [
          "ferrugem",
          "conserto; reparo",
          "sobrinha",
          "em vida; enquanto vivo",
          "canto dos olhos; região ao redor dos olhos",
          "aplausos; palmas",
        ],
      },
    ],
  },

  "jp-book-star-train": {
    portugueseTitle: "O Trem Noturno à Luz das Estrelas",
    blurb:
      "Às 23h47, um silencioso trem com detalhes em latão surge em uma plataforma desativada à beira-mar, levando viajantes até pequenas cidades costeiras esquecidas.",
    chapters: [
      {
        subtitle: "Capítulo 1 · A plataforma fora do horário",
        paragraphTranslations: [
          "Numa noite de fim de outono, depois de perder o último trem de um ramal à beira-mar, eu me protegia do vento no banco de uma estação sem funcionários. Apenas o som das ondas ia e vinha do outro lado da escuridão, e o relógio antigo acima das catracas marcava onze e quarenta e cinco.",
          "Ao olhar sem querer para o outro lado dos trilhos, vi uma lanterna de luz âmbar suave acesa na plataforma três, que deveria estar desativada. Atraído por aquele clarão que eu nem percebera quando se acendera, atravessei devagar a passarela enferrujada sobre a linha.",
          "Às onze e quarenta e sete, sem um único chiado nos trilhos, um trem de um só vagão pintado de azul-índigo profundo deslizou suavemente até parar. Pelo teto enfileiravam-se estreitas claraboias de vidro que recolhiam em silêncio a luz das estrelas do céu noturno, emanando um brilho azul-prateado.",
          "A porta com moldura de latão se abriu sem ruído, deixando escapar um leve aroma de chá preto e madeira antiga. No letreiro de destino aparecia um nome que não constava em mapa algum: “Cabo Hoshimi”. Ainda indeciso, dei um passo suave para dentro.",
        ],
        glossaryMeanings: [
          "estação ferroviária sem funcionários",
          "passarela sobre os trilhos",
          "azul-índigo profundo",
          "claraboia; janela no teto para entrada de luz",
          "latão",
          "letreiro de destino",
        ],
      },
      {
        subtitle: "Capítulo 2 · O condutor da brisa do mar",
        paragraphTranslations: [
          "Os bancos do vagão eram de veludo verde-escuro e, junto a cada janela, havia uma pequena luminária de leitura acesa. Os passageiros eram apenas uns poucos: uma mulher com jeito de astrônoma que apoiava um telescópio no colo e um padeiro abraçado a uma lata com cheiro de canela, cada um contemplando o mar noturno à sua maneira.",
          "“As estrelas estão límpidas hoje à noite, não? Sua passagem, por favor”, disse com voz serena um condutor de uniforme azul-marinho. Quando ele picotou o bilhete de papelão grosso que me entregou, abriu-se ali um furinho em formato de lua crescente.",
          "Segundo o condutor explicou, aquele trem noturno ligava pequenas cidades costeiras cujos trilhos haviam sido desmontados anos atrás, movido apenas pela energia recolhida da luz das estrelas. “Quem viaja com pressa quase nunca o enxerga, mas nas noites em que você para um pouco para respirar, a plataforma se abre”, riu ele.",
          "De um rádio antigo num canto do vagão vinha uma voz calma anunciando o nível da maré e a direção do vento em portos distantes. Do lado de fora da janela, a faixa da Via Láctea se espelhava na água escura, e o trem avançava como se deslizasse sobre o próprio mar.",
        ],
        glossaryMeanings: [
          "luminária de leitura",
          "astrônomo(a)",
          "condutor; fiscal de trem",
          "lua crescente",
          "nível da maré",
          "Via Láctea; galáxia",
        ],
      },
      {
        subtitle: "Capítulo 3 · A estação esquecida do farol",
        paragraphTranslations: [
          "Logo o trem diminuiu a velocidade e parou à beira de uma pequena enseada onde se erguia um farol branco de pedra. Na estação de madeira balançava uma placa onde se lia “Cabo Hoshimi · Parada de 20 minutos”. Ao descer para a plataforma, uma brisa marinha fria e límpida roçou meu rosto.",
          "Perto do píer, cerca de dez moradores esperavam segurando lanternas de mão. O padeiro do trem entregou biscoitos recém-assados e recebeu em troca feixes de algas secas, ervas silvestres e cartas escritas à mão.",
          "Enquanto eu caminhava perto da arrebentação, um velho faroleiro me estendeu um copo de papel com chá quente de gengibre. “Dizem que este lugar sumiu dos mapas, mas enquanto houver quem cuide da luz, ele continua bem aqui”, disse o senhor, erguendo os olhos para o céu.",
          "Na areia aos meus pés, cacos de vidro do mar polidos pelas ondas espalhavam-se como grãos de estrela. Ao longe, o sino suave do trem tocou duas vezes, e os moradores acenaram prometendo se reencontrar na próxima lua nova.",
        ],
        glossaryMeanings: [
          "farol (marítimo)",
          "píer; cais; embarcadouro",
          "alga marinha",
          "faroleiro",
          "bebida quente e adocicada de gengibre",
          "lua nova",
        ],
      },
      {
        subtitle: "Capítulo 4 · O ponto final antes do amanhecer",
        paragraphTranslations: [
          "Na viagem de volta, o vagão estava ainda mais silencioso. O calor do chá de gengibre espalhava-se até a ponta dos dedos enquanto eu encostava a testa no vidro da janela, vendo o horizonte começar a clarear de leve. No teto, os painéis de luz estelar iam recolhendo suavemente seu brilho conforme o amanhecer chegava.",
          "Ao se levantar do banco, a astrônoma me disse: “Há distâncias neste mundo que não se medem apenas por eficiência ou velocidade.” Com um sorriso, fechou o caderninho onde registrava constelações.",
          "O trem parou suavemente e, quando atravessei a porta, estava de volta à plataforma conhecida da minha cidade, pouco antes do primeiro trem da manhã. Quando olhei para trás, o vagão azul-índigo já havia se dissolvido na névoa da alvorada, e apenas a lanterna da plataforma três se apagou de repente.",
          "Perguntando-me se tudo não passara de um sonho, enfiei a mão no bolso do casaco — e meus dedos tocaram com clareza o bilhete de papelão grosso com o furinho de lua crescente e uma única pedrinha verde-azulada de vidro do mar. Respirei fundo e segui caminhando para a luz da manhã.",
        ],
        glossaryMeanings: [
          "viagem de volta; trajeto de retorno",
          "horizonte (sobre o mar)",
          "eficiência",
          "constelação",
          "névoa da manhã; bruma matinal",
          "respiração profunda",
        ],
      },
    ],
  },

  // =========================================================================
  // JAPANESE ORIGINAL SHORT READS (3)
  // =========================================================================
  "jp-short-cat-bookstore": {
    portugueseTitle: "O Café-Livraria dos Gatos em Dia de Chuva",
    blurb:
      "Quando uma pancada de chuva surpreende no domingo à tarde, um café-livraria de bairro acolhe tanto os leitores quanto dois gatinhos malhados sonolentos.",
    chapters: [
      {
        subtitle: "O Café-Livraria dos Gatos em Dia de Chuva",
        paragraphTranslations: [
          "A uns cinco minutos a pé da estação existe um pequeno café-livraria. Lá dentro há estantes altas, e dá para ler sem pressa o livro que a gente quiser enquanto toma café. No domingo à tarde, eu tinha saído para caminhar sem guarda-chuva quando começou a chover de repente.",
          "Quando abri depressa a porta do café-livraria, fui recebida pelo cheiro quentinho de café com leite. Ao me sentar numa mesa perto da janela, vi que, bem ao lado, em cima de uma almofada, dois gatos malhados marrons dormiam lado a lado. Os nomes deles, soube depois, eram Mocha e Kinako.",
          "A pessoa da loja riu e me contou: “Em dias de chuva, os gatos também vêm se abrigar aqui dentro.” Escolhi um chocolate quente e um livro de fotografias de viagem. Pouco depois, o Mocha acordou e começou a ronronar baixinho encostado perto do meu joelho.",
          "Passada cerca de uma hora, olhei pela janela: a chuva já tinha parado e um céu azul lindo havia se aberto. A chuva inesperada deu um pouquinho de trabalho, mas, graças aos gatos e aos livros, acabou virando um domingo muito feliz.",
        ],
        glossaryMeanings: [
          "abrigar-se da chuva",
          "estante de livros",
          "listrado; padrão malhado",
          "livro de fotografias; álbum fotográfico",
          "ronronar (som de gato)",
          "parar; cessar (chuva ou vento)",
        ],
      },
    ],
  },

  "jp-short-ai-diary": {
    portugueseTitle: "Meu Diário Escrito com a IA",
    blurb:
      "Uma crônica reflexiva sobre usar a IA como uma companhia leve para conversar à noite — mantendo as palavras imperfeitas e humanas genuinamente nossas.",
    chapters: [
      {
        subtitle: "Meu Diário Escrito com a IA",
        paragraphTranslations: [
          "Há cerca de seis meses, passei a escrever meu diário conversando com uma IA por apenas dez minutos antes de dormir. O motivo foi simples: diante de um caderno em branco, eu nunca sabia o que escrever e acabava desistindo depois de três dias.",
          "No começo, eu listava em tópicos o que tinha acontecido no dia e pedia que ela transformasse tudo num texto bem arrumado. De fato, um diário gostoso de ler ficava pronto na hora. Mas, quando relia aquilo uma semana depois, sentia um estranhamento curioso, como se estivesse lendo o registro de outra pessoa.",
          "Resolvi então mudar o jeito de usar. Em vez de mandar que escrevesse o texto no meu lugar, passei a pedir que me fizesse apenas uma pergunta, como “Teve alguma coisa hoje que ficou na sua cabeça?” E, por incrível que pareça, detalhes de que eu mesmo já estava quase esquecendo — uma frase solta de um colega, a cor do pôr do sol na volta para casa — iam voltando à memória um atrás do outro.",
          "Por mais inteligentes que fiquem as ferramentas, acho que é justamente o tempo gasto hesitando para escolher as próprias palavras que organiza a mente. Até hoje, depois de receber uma pequena pergunta da IA, escrevo à mão no caderno ao menos as cinco linhas finais — ainda que meio desajeitadas, mas inteiramente minhas.",
        ],
        glossaryMeanings: [
          "diálogo; conversa",
          "fogo de palha; desistir depois de poucos dias",
          "lista em tópicos",
          "estranhamento; sensação de que algo não encaixa",
          "pergunta; questão",
          "desajeitado; imperfeito; sem polimento",
        ],
      },
    ],
  },

  "jp-short-convenience-culture": {
    portugueseTitle: "As Lojas de Conveniência do Japão e os Sabores das Estações",
    blurb:
      "Dos docinhos de flor de cerejeira na primavera ao oden fumegante no inverno, as lojas de conveniência japonesas anunciam em silêncio a passagem das estações.",
    chapters: [
      {
        subtitle: "As Lojas de Conveniência do Japão e os Sabores das Estações",
        paragraphTranslations: [
          "Quando se caminha por qualquer cidade do Japão, basta dobrar uma esquina para dar de cara com uma loja de conveniência bem iluminada. Elas são super práticas para comprar onigiri ou bebidas a qualquer hora do dia ou da noite, mas, se a gente reparar bem nas prateleiras, consegue sentir bem de perto a passagem das quatro estações japonesas.",
          "Quando chega março, as prateleiras de doces ganham todas de uma vez um tom cor-de-rosa claro. Aparecem os sakura mochi e os sanduíches de morango, lembrando que a primavera já está logo ali mesmo quando o vento ainda sopra frio. Com o verão, entram em cena o macarrão somen gelado, o sorvete de matcha e as bebidas de limão com um toque de sal para repor os sais minerais.",
          "Quem anuncia a chegada do outono são as sobremesas sazonais de castanha, batata-doce e abóbora. E, por volta de novembro, quando o ar da noite começa a esfriar, sobe ao lado do caixa o vapor junto com o cheiro delicioso dos pãezinhos no vapor e do caldo de oden.",
          "Na correria do dia a dia, às vezes a gente nem percebe as árvores mudando de cor. Nessas horas, dar uma passada na loja de conveniência na volta do trabalho e pegar um quitute da estação faz pensar “Olha só, já estamos nessa época” — e alivia um pouquinho a tensão do peito.",
        ],
        glossaryMeanings: [
          "as quatro estações",
          "sakura mochi (bolinho de arroz rosa envolto em folha salgada de cerejeira)",
          "protagonista; destaque principal",
          "vapor",
          "edição limitada da estação; sazonal",
          "relaxar; soltar-se; aliviar (tensão)",
        ],
      },
    ],
  },

  // =========================================================================
  // FRENCH ORIGINAL MINI-BOOKS (2)
  // =========================================================================
  "fr-book-bordeaux-mystery": {
    portugueseTitle: "O Enigma do Caderno Azul",
    blurb:
      "Em uma livraria ensolarada no bairro dos Chartrons, em Bordeaux, um caderno azul esquecido dá início a uma doce caça às pistas ao longo do rio Garonne.",
    chapters: [
      {
        subtitle: "O caderno esquecido na livraria",
        paragraphTranslations: [
          "Numa manhã dourada de outubro, Clara arruma os velhos atlas da livraria onde trabalha, no bairro dos Chartrons, em Bordeaux. Entre dois volumes pesados dedicados ao rio Garonne, seus dedos encontram um objeto incomum: um pequeno caderno encadernado em tecido azul-cobalto, enfiado bem no fundo da estante.",
          "Ela o abre com cuidado, imaginando encontrar o endereço de algum cliente distraído. Mas a primeira página não traz nenhum nome. Em vez disso, uma caligrafia fina em tinta sépia indica apenas uma data — “14 de outubro” — seguida de uma frase enigmática: “Não esquecer o que dorme atrás da sacada dos lírios.”",
          "Folheando as páginas encorpadas, Clara descobre cerca de dez esboços em aquarela de enorme delicadeza. Reconhece neles as fachadas de pedra dourada de Bordeaux, os mastros dos barcos no rio e, acima de tudo, o pátio interno de um prédio antigo enfeitado por uma grade de ferro forjado desenhando flores-de-lis.",
          "Ao meio-dia, durante seu intervalo, Clara senta-se num banco diante do Espelho d’Água com um café e um canelé ainda morno. A ideia de deixar aquele pequeno tesouro dormindo numa caixa de achados e perdidos de repente lhe parece impensável. Ela decide dedicar sua tarde livre a encontrar o dono.",
        ],
        glossaryMeanings: [
          "encadernado",
          "folhear",
          "um esboço; um rascunho",
          "ferro forjado",
          "achados e perdidos",
        ],
      },
      {
        subtitle: "Os esboços em pedra clara",
        paragraphTranslations: [
          "Clara sobe tranquilamente o cais dos Chartrons com o caderno azul aberto na mão. Compara as cornijas esculpidas, as venezianas cinza-pérola e os pórticos arredondados com as aquarelas. Sob a luz suave do outono, a cidade inteira parece um imenso jogo de pistas silencioso.",
          "Ao dobrar na rua Notre-Dame, seu olhar estaca de repente no primeiro andar de uma antiga casa de comerciantes de vinho. Ali, bem acima de um portão verde-oliva, estende-se exatamente a sacada de flores-de-lis desenhada no caderno. Com o coração um pouco mais acelerado, ela examina a margem do esboço correspondente.",
          "Sob o desenho, uma anotação minúscula escapara à sua primeira leitura: “Estojo deixado com o senhor Henri — ateliê no fundo do pátio.” Clara hesita dois segundos diante do portão pesado entreaberto, depois atravessa a passagem de paralelepípedos onde crescem samambaias em vasos de barro.",
          "No fundo do pátio, uma porta envidraçada deixa ver uma bancada coberta de plainas minúsculas, frascos âmbar e violinos pendurados pelo braço. Um cheiro acolhedor de madeira de bordo e resina paira no ar. Clara bate de leve no vidro.",
        ],
        glossaryMeanings: [
          "uma caça às pistas; jogo de pistas",
          "um comerciante (historicamente negociante de vinhos em Bordeaux)",
          "entreaberto",
          "uma bancada de artesão",
          "bater de leve no vidro",
        ],
      },
      {
        subtitle: "O luthier da rua Notre-Dame",
        paragraphTranslations: [
          "Um homem de cabelos prateados e avental de couro abre a porta sorrindo. “Entre, moça, não fique na corrente de ar!”, diz ele com o sotaque cantado do Sudoeste francês. Quando Clara lhe estende o caderno azul, o luthier pousa na hora seu pincel de verniz e ajeita os óculos.",
          "“Mas este é o caderno da Éléonore!”, exclama Monsieur Henri, visivelmente emocionado. “Ela procurou por toda parte no ano passado antes de ir morar em Arcachon.” Ele explica que Éléonore, antiga violoncelista da orquestra, costumava pintar as ruas de Bordeaux enquanto esperava que seu instrumento fosse regulado.",
          "O luthier vira com delicadeza as últimas páginas até chegar a um pequeno bolso colado na contracapa de papelão. Lá dentro há uma folha dobrada em quatro, amarelada pelo tempo: uma valsa manuscrita composta pelo avô de Éléonore em 1952, que ela acreditava perdida para sempre.",
          "“Ela tinha justamente deixado aqui uma velha pasta de partituras para eu consertar o fecho”, continua Henri, apontando para uma prateleira alta. “E se ligássemos para ela agora mesmo? Aposto que ela pega o primeiro trem da baía amanhã cedo.”",
        ],
        glossaryMeanings: [
          "uma corrente de ar",
          "um luthier (artesão de instrumentos de corda)",
          "o verniz",
          "uma partitura",
          "a fechadura; o fecho",
          "apostar",
        ],
      },
      {
        subtitle: "A partitura reencontrada",
        paragraphTranslations: [
          "Na tarde seguinte, o céu de Bordeaux está de um azul cristalino. Éléonore chega ao pátio de paralelepípedos vestindo um casaco caramelo, com os olhos brilhando de gratidão. Quando pega o caderno azul de volta nas mãos, acaricia de leve a encadernação como quem cumprimenta uma velha amiga há muito ausente.",
          "“Revirei três caixas da mudança sem encontrar nada”, confidencia ela a Clara. “Nunca imaginaria que o tinha deixado entre dois atlas!” Ao desdobrar a valsa de 1952, já cantarola baixinho os primeiros compassos, e um sorriso sereno ilumina todo o seu rosto.",
          "Monsieur Henri traz então um violoncelo de estudo recém-afinado e duas cadeiras de madeira perto das samambaias. Sem se fazer de rogada, Éléonore pousa o arco sobre as cordas. Uma melodia doce, levemente melancólica mas cheia de luz, logo sobe até a sacada das flores-de-lis.",
          "Alguns vizinhos abrem a janela para ouvir em silêncio, enquanto o sol desce devagar atrás dos telhados de ardósia. Voltando para a livraria com uma aquarela que Éléonore lhe deu de presente, Clara pensa que às vezes basta um pouco de curiosidade para despertar a música adormecida de uma cidade.",
        ],
        glossaryMeanings: [
          "límpido; cristalino",
          "roçar de leve; tocar suavemente",
          "revirar; vasculhar",
          "cantarolar baixinho",
          "o arco (de violino ou violoncelo)",
          "a ardósia",
        ],
      },
    ],
  },

  "fr-book-cloud-botanist": {
    portugueseTitle: "A Estufa Acima das Nuvens",
    blurb:
      "A bordo de um conservatório botânico flutuante que navega suavemente sobre um mar de nuvens, um jovem botânico cuida de plantas raras que guardam a memória da chuva.",
    chapters: [
      {
        subtitle: "O arquipélago de vidro",
        paragraphTranslations: [
          "A três mil metros de altitude, sustentado por velas solares silenciosas e balões de hélio perolados, desliza devagar o Conservatório do Mistral. Essa imensa estufa de vidro curvo e latão abriga as plantas mais frágeis do planeta, preservadas acima de um mar de nuvens brancas que se estende até o infinito.",
          "Toda manhã ao amanhecer, Marin percorre as passarelas suspensas com um borrifador de cobre na mão. Jovem botânico encarregado das espécies de altitude, ele borrifa samambaias translúcidas cujas folhas estremecem quando se aproximam tempestades e depois anota com cuidado a umidade de cada nicho num grande livro de registro encadernado.",
          "Na estufa, o tempo corre no ritmo tranquilo das gotas de condensação que escorrem pelas arcadas de vidro. De vez em quando, um pequeno planador postal atraca no convés externo para entregar cartas, amostras de solo e sementes raras enviadas pelos jardins dos vales.",
          "Naquela terça-feira, enquanto a luz rosada do nascer do sol incendeia os cúmulos, um pequeno sino de cobre ressoa no convés. Um planador azul-claro acabou de deixar uma cápsula lacrada com o selo de um vilarejo costeiro castigado há três verões por uma seca persistente.",
        ],
        glossaryMeanings: [
          "derivar; flutuar suavemente ao sabor do vento",
          "o latão",
          "uma passarela",
          "borrifar; pulverizar água fina",
          "atracar; amarrar embarcação",
          "a seca; a estiagem",
        ],
      },
      {
        subtitle: "A semente silenciosa",
        paragraphTranslations: [
          "No laboratório iluminado do conservatório, Marin e a diretora, Madame Solange, abrem a cápsula com cautela. Sobre um leito de algodão branco repousa uma única semente oval de reflexos opalinos, acompanhada de um bilhete de letra trêmula: “Última semente de brume-lune, encontrada no sótão do nosso antigo farol. Podem ajudá-la a germinar?”",
          "Madame Solange prende a respiração. A brume-lune era tida como extinta havia quase um século; antigamente, suas pétalas captavam o orvalho noturno e refrescavam encostas áridas inteiras. Mas despertar uma semente adormecida há tanto tempo beira o impossível.",
          "Durante duas semanas, Marin tenta tudo o que a botânica moderna lhe ensinou. Prepara um substrato leve enriquecido com minerais marinhos, ajusta a temperatura com precisão de grau e espalha uma névoa morna de manhã e à noite. Ainda assim, a semente opalina permanece completamente imóvel, surda a seus cuidados.",
          "Desanimado, ele fica até tarde da noite na biblioteca envidraçada onde repousam os cadernos amarelados dos antigos guardiões da estufa. Procurando qualquer menção à brume-lune, encontra uma anotação rabiscada em tinta azul em 1918: “Nunca floresce no calor. Espera o barômetro cair.”",
        ],
        glossaryMeanings: [
          "a semente (termo botânico ou literário)",
          "germinar; brotar",
          "o orvalho",
          "o substrato; terra vegetal preparada",
          "a garoa fina; névoa úmida",
          "rabiscar; anotar às pressas",
        ],
      },
      {
        subtitle: "O canto do barômetro",
        paragraphTranslations: [
          "Na manhã seguinte, Marin mostra a velha anotação a Madame Solange. Tudo se ilumina de uma vez: em seu ambiente de origem, a brume-lune não germinava na primavera ensolarada, mas no momento exato em que a pressão atmosférica despencava antes das grandes chuvas de outono. Além disso, os arquivos falam de uma vibração especial trazida pelo vento do mar.",
          "“Então vamos parar de protegê-la do mau tempo”, decide Madame Solange com um sorriso travesso. “Vamos ao encontro dele.” Juntos, inclinam os lemes solares para conduzir suavemente o conservatório rumo a um imenso banco de nuvens cinza-prateadas que se aproxima do oeste.",
          "Enquanto a estufa entra na frescura da frente nublada, o ponteiro do grande barômetro de latão começa a descer devagar. Marin leva o vaso de barro para o nicho norte, entreabre as venezianas de ventilação e pendura três finos sinos de vento de vidro acima da semente.",
          "Ao cair do crepúsculo, uma névoa fresca e salgada invade silenciosamente a galeria. Os sinos de vidro começam a tilintar numa nota grave e cristalina, como uma cantiga de ninar de tempestade distante. Marin senta-se num banquinho de madeira e decide vigiar a noite inteira.",
        ],
        glossaryMeanings: [
          "a pressão atmosférica",
          "um leme",
          "um sino de vento; carrilhão",
          "tilintar; soar de leve",
          "uma cantiga de ninar",
          "ficar acordado; fazer vigília",
        ],
      },
      {
        subtitle: "Chuva de pólen",
        paragraphTranslations: [
          "Por volta da meia-noite, quando o cansaço já pesa nas pálpebras de Marin, um leve estalo quebra o silêncio do nicho. Sob o facho suave de sua lanterna, a casca opalina acabou de se abrir. Um broto minúsculo, de um verde quase lunar, rompe devagar a terra úmida.",
          "Ao longo dos dias seguintes, a planta cresce com uma graça surpreendente no ar fresco reencontrado. Numa noite de lua cheia, suas pétalas translúcidas enfim se abrem, espalhando um brilho azul-claro e um perfume de relva molhada. Ao amanhecer, cada flor guarda em seu cálice uma pérola de água pura condensada da neblina.",
          "Algumas semanas depois, a brume-lune oferece cerca de vinte novas sementes brilhantes. Marin as acomoda uma a uma em saquinhos de papel kraft, junto com seus esboços e a antiga recomendação de 1918 copiada em letra caprichada.",
          "Quando o planador postal parte do convés e mergulha pelas nuvens rumo à costa, Marin fica um momento apoiado na amurada de latão. Agora ele sabe que certas maravilhas não pedem pressa nem perfeição, mas apenas que a gente tenha calma para escutar a estação que elas estão esperando.",
        ],
        glossaryMeanings: [
          "um facho; um feixe (de luz)",
          "um broto",
          "abrir-se; desabrochar; estender-se",
          "um clarão suave; um brilho tênue",
          "a neblina; o nevoeiro",
          "a pressa",
        ],
      },
    ],
  },

  // =========================================================================
  // FRENCH ORIGINAL SHORT READS (3)
  // =========================================================================
  "fr-short-chat-boulangerie": {
    portugueseTitle: "O Gato da Padaria da Esquina",
    blurb:
      "Todas as manhãs às sete horas, um gato cinzento gorducho cumprimenta a vizinhança do degrau de pedra morno da padaria de Madame Lemoine.",
    chapters: [
      {
        subtitle: "O Gato da Padaria da Esquina",
        paragraphTranslations: [
          "Todas as manhãs às sete horas, um cheiro gostoso de pão quentinho toma conta da minha ruazinha. É a hora em que Madame Lemoine abre a padaria da esquina. Bem diante da vitrine, sentado no degrau de pedra ainda morno, encontra-se sempre o mesmo guardião: um gatão cinza de patinhas brancas chamado Brioche.",
          "Brioche nunca entra na loja, porque conhece muito bem as regras. Prefere observar os clientes que passam, piscar devagar os olhos e aceitar alguns carinhos atrás das orelhas. Quase todas as crianças que vão para a escola param para dar bom-dia a ele antes de seguir caminho.",
          "No sábado passado, fazia muito frio e eu tinha esquecido minha carteira em casa. Antes de voltar para buscá-la, conversei dois minutos com a vizinha que estava na fila na minha frente. Enquanto isso, Brioche se esfregou devagar nos meus sapatos ronronando bem alto, como se quisesse me consolar.",
          "Ao meio-dia, quando o movimento da manhã vai diminuindo, Madame Lemoine traz para Brioche uma tigelinha de água fresca e uma almofada verde perto da porta. Graças a ele, até as segundas-feiras cinzentas começam sempre com um sorriso e uma baguete crocante debaixo do braço.",
        ],
        glossaryMeanings: [
          "a vitrine",
          "piscar os olhos",
          "um carinho; um afago",
          "a carteira; porta-moedas",
          "fazer fila; ficar na fila",
          "crocante",
        ],
      },
    ],
  },

  "fr-short-ia-creativite": {
    portugueseTitle: "A IA, os Livros e o Nosso Tempo de Atenção",
    blurb:
      "Quando a inteligência artificial consegue resumir um romance em três segundos, por que a leitura lenta e sem pressa importa mais do que nunca?",
    chapters: [
      {
        subtitle: "A IA, os Livros e o Nosso Tempo de Atenção",
        paragraphTranslations: [
          "Hoje, bastam três segundos para uma inteligência artificial resumir um romance de quatrocentas páginas em cinco tópicos claros. No papel, essa façanha parece notável: promete nos poupar tempo, absorver mais informações e nunca mais deixar escapar o essencial. No entanto, diante de um resumo perfeito, quase sempre falta alguma coisa impalpável.",
          "Porque não lemos um livro apenas para extrair fatos úteis, como quem espreme uma laranja para ficar só com o suco. A leitura lenta molda nossa maneira de pensar justamente por seus desvios: uma frase que oferece resistência, uma descrição que nos traz à mente um cheiro da infância, um silêncio entre dois capítulos em que a imaginação assume o comando.",
          "É claro que as ferramentas de IA têm todo o seu lugar quando se trata de esclarecer uma passagem difícil, traduzir uma expressão rara ou explorar um assunto novo. A armadilha só começa quando a velocidade vira nossa única bússola e nosso tempo de atenção, fragmentado pelas telas, perde o hábito de se demorar.",
          "Num mundo em que as respostas chegam na hora, escolher abrir um livro de papel ou ler uma página sem pressa torna-se quase um pequeno ato de liberdade. A IA pode certamente nos apontar o caminho mais curto, mas é caminhando devagar que descobrimos de verdade a paisagem.",
        ],
        glossaryMeanings: [
          "uma façanha; um feito impressionante",
          "impalpável; intangível",
          "moldar; dar forma",
          "assumir o comando; pegar o bastão",
          "uma bússola",
          "demorar-se; deter-se sem pressa",
        ],
      },
    ],
  },

  "fr-short-cinema-quartier": {
    portugueseTitle: "Por que os Cinemas de Bairro Resistem",
    blurb:
      "Na era do streaming em casa, como os cinemas independentes de bairro na França continuam atraindo plateias curiosas semana após semana?",
    chapters: [
      {
        subtitle: "Por que os Cinemas de Bairro Resistem",
        paragraphTranslations: [
          "Agora que as plataformas de streaming permitem assistir a milhares de filmes sem sair do sofá, seria natural temer o desaparecimento dos pequenos cinemas independentes. Na França, porém, centenas de salas de bairro continuam com ingressos esgotados várias noites por semana, das grandes cidades até pequenos municípios do interior.",
          "Esse sucesso deve-se, em primeiro lugar, a um modelo cultural singular. Graças ao selo “art et essai” e a um sistema de apoio financiado por cada ingresso vendido no país, as salas pequenas podem assumir riscos. Exibem filmes estrangeiros no idioma original, documentários e obras restauradas que um algoritmo talvez nunca nos sugerisse.",
          "Mas o segredo também está no calor humano desses espaços. As pessoas vão ali para conversar com um diretor depois da sessão, assistir a um filme com trilha tocada ao vivo ou simplesmente confiar nas indicações do programador que conhece bem o seu público. Ao contrário da escolha infinita e às vezes cansativa de um catálogo on-line, uma curadoria feita à mão tranquiliza e desperta a curiosidade.",
          "Por fim, sentar-se no escuro longe do celular oferece um prazer que se tornou raro: viver uma emoção coletiva. Seja numa risada compartilhada ou num silêncio comovido durante os créditos finais, o cinema de bairro nos lembra que a cultura continua sendo, acima de tudo, uma história de encontros.",
        ],
        glossaryMeanings: [
          "estar lotado; ter ingressos esgotados",
          "no idioma original (legendado)",
          "um(a) diretor(a) de cinema; cineasta",
          "a sessão; a exibição de um filme",
          "a programação; a curadoria de filmes",
          "os créditos finais",
        ],
      },
    ],
  },
};
