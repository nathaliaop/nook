import type { GradedReadingPtOverlay } from "../types";
export { PT_UNIT_TITLES } from "./pt-unit-titles";

/**
 * Direct JP → PT-BR and FR → PT-BR overlays for all 18 graded reading items.
 * Original JP/FR chapter titles remain intact when `chapter.title` is omitted.
 */
export const PT_GRADED_READING_OVERLAYS: Record<string, GradedReadingPtOverlay> = {
  // =========================================================================
  // JAPANESE MINI-BOOKS (3)
  // =========================================================================
  "jp-book-rainy-cat": {
    portugueseTitle: "A Gatinha dos Dias de Chuva",
    blurb:
      "Uma pequena gata tricolor se abriga sob o toldo de uma papelaria tranquila, dando início a uma doce amizade em dias chuvosos.",
    chapters: [
      {
        subtitle: "Capítulo 1 · Uma terça-feira chuvosa",
        paragraphTranslations: [
          "Na ponta de uma antiga rua comercial fica a minha pequena papelaria. Vendo cadernos, lápis e cartões-postais bonitos. Em dias de chuva aparecem poucos clientes, então a loja fica bem silenciosa.",
          "Foi numa terça-feira chuvosa, por volta das três da tarde. Do lado de fora da porta de vidro, ouvi uma vozinha baixa — um “miau” bem fininho. Quando espiei lá fora sem fazer barulho, havia uma gata tricolor sentada sob o toldo da loja.",
          "Ela estava com o pelo um pouco molhado, toda encolhidinha. Fui até os fundos da loja buscar uma toalha quentinha e um pires pequeno. Coloquei um pouco de leite morno no pires e deixei com cuidado perto da porta.",
          "Quando dei um passo para trás, a gata tricolor foi se aproximando devagar. Bebeu só um pouquinho de leite e se ajeitou direitinho em cima da toalha. Ouvindo o barulho da chuva, passamos um bom tempo ali em silêncio.",
        ],
        glossaryMeanings: [
          "papelaria",
          "toldo; beiral",
          "gato tricolor (calico)",
          "pires; pratinho",
          "devagar; com cuidado; sem fazer barulho",
        ],
      },
      {
        subtitle: "Capítulo 2 · O encontro das três horas",
        paragraphTranslations: [
          "Três dias depois, na sexta-feira, choveu de novo desde cedo. Enquanto abria a loja de manhã, fiquei pensando: “Será que ela vem hoje também?” Eu estava arrumando os cadernos na prateleira quando deram três da tarde.",
          "Bem nessa hora, apareceu na frente da porta um rabinho branco, marrom e preto. Era aquela gata tricolor. Hoje ela parecia um pouco mais tranquila do que da outra vez e olhava para mim através do vidro.",
          "Preparei na hora uma toalha quentinha e leite e abri um pouco a porta. Então a gata enxugou as patinhas da frente na toalha e entrou na loja dando passinhos miúdos.",
          "Depois de tomar todo o leite, subiu numa caixa de madeira ao lado da estante de cartões-postais e fechou os olhos, com cara de quem estava muito confortável. Em meio ao cheiro de papel e tinta, dava para ouvir sua respiração baixinha enquanto dormia.",
        ],
        glossaryMeanings: [
          "prateleira; estante",
          "rabo; cauda",
          "acalmar-se; ficar tranquilo",
          "preparar; providenciar",
          "respiração suave de quem dorme",
        ],
      },
      {
        subtitle: "Capítulo 3 · O cartão-postal da Ame-chan",
        paragraphTranslations: [
          "A partir daí, toda vez que chovia, a gata tricolor passou a aparecer na loja para fazer visita. No meu íntimo, decidi chamá-la de “Ame-chan”.",
          "Quando chegavam clientes em dias de chuva, a Ame-chan os cumprimentava quietinha lá de cima da caixa de madeira. Tanto as crianças da escola quanto as senhoras da vizinhança abriam um sorriso assim que a viam.",
          "Numa tarde chuvosa, fiz um desenho da Ame-chan com lápis de cor — ela toda enroladinha em cima da toalha. Quando deixei o cartão-postal exposto perto da janela, a Ame-chan aproximou o focinho, toda curiosa.",
          "Mas, sempre que davam cinco da tarde, a Ame-chan saía sem falta para a rua. “Para onde será que ela volta?”, eu começava a me perguntar, com uma pontinha de curiosidade.",
        ],
        glossaryMeanings: [
          "chamar; dar nome",
          "vizinhança; redondezas",
          "lápis de cor",
          "expor; enfeitar",
          "ficar curioso; não sair da cabeça",
        ],
      },
      {
        subtitle: "Capítulo 4 · O segredo depois da chuva",
        paragraphTranslations: [
          "No quarto dia de chuva, a garoa parou no fim da tarde e uma luz suave passou por entre as nuvens. A Ame-chan parou na frente da porta e soltou um “miau” mais alto do que de costume.",
          "Mesmo depois que abri a porta, ela não foi embora na hora. Andava uns passinhos, parava e olhava para trás várias vezes, como se dissesse: “Vem comigo”. Pendurei na porta da loja a plaquinha de “Volto já” e fui atrás dela.",
          "A Ame-chan dobrou numa ruela estreita atrás da rua comercial e me levou até um pequeno depósito ao lado de um antigo santuário. Ali havia uma caixa de papelão seca e, quando espiei lá dentro, três filhotinhos que cabiam na palma da mão dormiam bem grudadinhos uns nos outros.",
          "Senti o peito se aquecer. “Que bom que você me mostrou, Ame-chan”, disse baixinho para ela. Daquele dia em diante, o cantinho aconchegante nos fundos da papelaria virou o novo lar da Ame-chan e de seus três filhotes.",
        ],
        glossaryMeanings: [
          "parar de andar; deter-se",
          "olhar para trás; virar-se",
          "guiar; mostrar o caminho",
          "depósito; quartinho de guardar coisas",
          "palma da mão",
        ],
      },
    ],
  },

  "jp-book-forest-bakery": {
    portugueseTitle: "A Padaria da Floresta",
    blurb:
      "Depois de perder o ônibus cedo em uma cidadezinha cercada de cedros e névoa, um viajante segue o cheiro de pão de canela até uma padaria que abre ao nascer do sol.",
    chapters: [
      {
        subtitle: "Capítulo 1 · Manhã de névoa e cheiro doce",
        paragraphTranslations: [
          "Fui passar uma única noite de viagem numa cidadezinha tranquila nas colinas, cheia de cedros. No domingo de manhã, acabei dormindo demais um pouquinho e perdi o ônibus das seis e quinze.",
          "O próximo ônibus só passaria dali a duas horas. O ar da manhã estava fresquinho e uma névoa branca cobria a estrada. Sem ter muito o que fazer, peguei minha mochila e resolvi caminhar por uma ruazinha estreita perto da floresta.",
          "Depois de andar um pouco, um cheiro muito doce e quentinho veio trazido pelo vento: era cheiro de pão de canela recém-saído do forno. Meu estômago roncou baixinho e fui subindo a ladeira seguindo aquele aroma.",
          "Entre os cedros, avistei uma casinha de madeira. Na entrada havia uma placa pintada à mão onde estava escrito: “Padaria da Floresta — Do nascer do sol até acabar”. Uma luz alaranjada e acolhedora escapava pelas janelas.",
        ],
        glossaryMeanings: [
          "cedro (árvore)",
          "perder (ônibus, trem)",
          "névoa; neblina",
          "recém-assado; quentinho do forno",
          "esgotado; tudo vendido",
        ],
      },
      {
        subtitle: "Capítulo 2 · O pequeno forno do padeiro",
        paragraphTranslations: [
          "Quando abri a porta, um sininho tocou bem suave. Por dentro, a padaria estava tomada pelo calor dos pães. Um senhor simpático, com o avental branco salpicado de farinha de trigo, me recebeu sorrindo: “Seja bem-vindo! Acordou cedo, hein?”",
          "Contei a ele que tinha perdido o ônibus. O senhor concordou com a cabeça e serviu no balcão um pão de canela quentinho e um copo de leite morno. Na primeira mordida — crocante por fora e bem fofinho por dentro — não resisti e soltei um “Que delícia!”",
          "Bem nessa hora, o telefone da padaria tocou. O senhor colocou o fone no gancho com o rosto meio preocupado. “A moça aqui da vizinhança que sempre me ajuda pegou um resfriado”, murmurou. “Logo hoje que é domingo, daqui a pouco vai encher de clientes.”",
          "Olhei no relógio. Ainda faltava uma hora e meia para o próximo ônibus. “Se o senhor quiser, posso ajudar?”, perguntei, e na mesma hora os olhos dele se iluminaram.",
        ],
        glossaryMeanings: [
          "farinha de trigo",
          "madrugador; acordar cedo",
          "fone (do telefone)",
          "ajudar; dar uma mão",
          "murmurar; falar baixinho consigo mesmo",
        ],
      },
      {
        subtitle: "Capítulo 3 · Uma manhã de domingo animada",
        paragraphTranslations: [
          "Peguei emprestado um avental reserva, lavei as mãos e logo os clientes começaram a chegar: gente passeando com cachorro, pessoas indo fazer trilha na montanha, crianças da escola ainda com carinha de sono. Todos abriam a porta dando um “Bom dia!” animado.",
          "Enquanto o senhor tirava do forno uma fornada atrás da outra de pãezinhos redondos e pão de nozes, eu ia colocando tudo em saquinhos de papel pardo e entregando aos clientes. Deu bastante trabalho, mas como todo mundo abria um sorriso só de sentir o cheiro do pão, meu coração também ficou quentinho.",
          "Pouco depois das oito horas, todos os pães das prateleiras de madeira já tinham acabado. Sem que eu percebesse, a névoa havia se dissipado e um sol da manhã bem brilhante atravessava os cedros. “Você me salvou de verdade”, disse o senhor, colocando dois pães de canela num saquinho de papel para mim.",
          "“Volte quando quiser para tomar café da manhã!”, gritou ele acenando, e eu agradeci de coração. No caminho para o ponto de ônibus, sentindo o calor do saquinho nas mãos, pensei que tinha sido ótimo perder aquele ônibus.",
        ],
        glossaryMeanings: [
          "reserva; extra",
          "um após o outro; sem parar",
          "saco de papel",
          "sol da manhã",
          "agradecimento; gratidão",
        ],
      },
    ],
  },

  "jp-book-clock-tower": {
    portugueseTitle: "A Velha Torre do Relógio à Beira-Mar",
    blurb:
      "Em visita à cidade litorânea da avó, uma estudante descobre a história de uma torre do relógio silenciosa e do relojoeiro que guardou sua chave de latão.",
    chapters: [
      {
        subtitle: "Capítulo 1 · Os ponteiros parados",
        paragraphTranslations: [
          "Nas férias de verão, voltei à pequena cidade litorânea onde mora a minha avó. No alto da colina que dá para o porto, ergue-se uma velha torre do relógio de tijolos vermelhos. No mostrador branco, os ponteiros continuam imóveis, marcando cinco e quinze.",
          "Enquanto tomava chá de cevada gelado na varanda, resolvi perguntar sobre a torre. “Aquele relógio está parado faz muito tempo, né? Por que será?”",
          "Minha avó olhou para a colina com um ar nostálgico. “Depois de um grande tufão há dez anos, as engrenagens pararam de girar direito. Quem sabia consertar também foi envelhecendo. Antigamente, todo fim de tarde, um som lindo de sino ecoava pelo porto inteiro.”",
          "Envolvida pelo cheiro de maresia trazido pelo vento, fiquei olhando para a torre do relógio em silêncio. Aos poucos, nasceu dentro de mim uma vontade calma de ouvir o toque daquele sino mais uma vez.",
        ],
        glossaryMeanings: [
          "porto",
          "mostrador (de relógio)",
          "engrenagem; roda dentada",
          "sino",
          "maré; maresia; brisa do mar",
        ],
      },
      {
        subtitle: "Capítulo 2 · O caderno desenhado à mão",
        paragraphTranslations: [
          "Na tarde seguinte, como o sol estava forte demais, fui à biblioteca da cidade para me refrescar um pouco. Era um prédio acolhedor cujo assoalho de madeira rangia devagar. Enquanto procurava algo na estante de acervo histórico local lá nos fundos, um caderno desbotado chamou minha atenção.",
          "Na capa, estava escrito em letra caprichada: “Torre do Relógio à Beira-Mar · Registros”. Ao folhear as páginas, encontrei desenhos minúsculos das engrenagens, anotações sobre as marés de cada estação e até os pontos exatos onde passar óleo — tudo feito à mão.",
          "No meio do caderno, havia também este trecho: “Nas tardes de neblina densa, os barcos pesqueiros em alto-mar têm dificuldade para enxergar as luzes do porto. O sino das cinco horas é o guia para que voltem sem se perder.” A torre não servia apenas para marcar as horas.",
          "Na última página, ao lado de um pequeno carimbo, estava anotado o nome: “Relojoaria Morita — Kenichi Morita”. Perguntei à bibliotecária, e ela me contou que o senhor Morita ainda morava na rua comercial em frente à estação.",
        ],
        glossaryMeanings: [
          "acervo histórico local",
          "desenhado à mão",
          "barco pesqueiro",
          "guia; ponto de referência",
          "bibliotecário(a)",
        ],
      },
      {
        subtitle: "Capítulo 3 · A chave de latão",
        paragraphTranslations: [
          "Na esquina da rua comercial ficava a “Relojoaria Morita”, com sua antiga vitrine de vidro. Lá dentro, dezenas de relógios pendurados nas paredes marcavam o tempo num “tique-taque” sereno. Atrás do balcão, um senhor de cabelos brancos e olhar gentil levantou o rosto.",
          "Mostrei a ele uma foto do caderno que tinha encontrado na biblioteca e perguntei sobre a torre do relógio. O senhor Morita apertou os olhos, surpreso, e sorriu satisfeito: “Quem diria que ainda tem alguém lendo aquilo!”",
          "Ele tirou de uma gaveta uma caixa antiga de madeira e pegou de lá uma chave de latão pesada. Aquele dourado fosco brilhava de tão bem polido. “Na verdade, a peça eu já deixei consertada há tempo”, explicou. “O problema é que subir aquela escada em espiral estreita sozinho ficou difícil demais para mim.”",
          "“Eu levo as ferramentas! Vamos subir juntos?”, acabei dizendo sem pensar. O senhor Morita olhou para a chave por alguns instantes e assentiu com firmeza: “Obrigado. Então vamos tentar amanhã no fim da tarde?”",
        ],
        glossaryMeanings: [
          "cabelos brancos ou grisalhos",
          "latão",
          "polir; lustrar",
          "peças; componentes",
          "escada em espiral; escada caracol",
        ],
      },
      {
        subtitle: "Capítulo 4 · O sino das cinco ecoa pelo porto",
        paragraphTranslations: [
          "Às quatro da tarde do dia seguinte, seguimos para a torre do relógio na colina. Minha avó, a bibliotecária e alguns pescadores que tinham ficado sabendo da novidade acompanhavam tudo lá de baixo, da praça.",
          "Subindo degrau por degrau a escada estreita coberta de poeira, chegamos à sala do topo, onde enormes engrenagens repousavam em silêncio. Com gestos experientes, o senhor Morita espanou o pó, aplicou óleo, encaixou a chave de latão e girou-a devagar.",
          "Ecoou um “tique, taque” grave e firme, e o grande pêndulo, parado há tanto tempo, começou a balançar suavemente. Trocamos um olhar e não seguramos uma pequena salva de palmas.",
          "Logo o mar se tingiu de dourado e, no exato instante em que os ponteiros alcançaram as cinco horas, um “blém, blém” límpido espalhou-se pela cidade pela primeira vez em dez anos. Então, lá em alto-mar, dois barcos pesqueiros responderam com longos apitos que ecoaram sobre a água.",
        ],
        glossaryMeanings: [
          "acompanhar com o olhar; zelar por",
          "pêndulo",
          "aplausos; palmas",
          "ficar límpido; soar cristalino",
          "apito de navio; buzina de barco",
        ],
      },
    ],
  },

  // =========================================================================
  // JAPANESE SHORT READS (6)
  // =========================================================================
  "jp-short-cafe": {
    portugueseTitle: "A Pequena Cafeteria em Frente à Estação",
    blurb:
      "Uma cafeteria retrô aconchegante a poucos passos da estação movimentada, onde o tempo desacelera ao sabor de um café coado na hora.",
    chapters: [
      {
        subtitle: "A Pequena Cafeteria em Frente à Estação",
        paragraphTranslations: [
          "Basta dobrar uma única travessa a partir da avenida movimentada em frente à estação para encontrar uma pequena cafeteria cercada por paredes de tijolo. Ao empurrar a velha porta de madeira, o barulho dos trens lá fora parece ficar distante de repente, e a gente é envolvido pelo aroma tostado do café.",
          "Lá dentro há apenas seis lugares no balcão e três mesinhas bem aconchegantes. Sob luminárias de luz quente, toca um jazz baixinho. O meu lugar favorito é a última mesa junto à janela.",
          "Só de observar o dono moer os grãos e despejar a água quente devagar com a chaleira de bico fino, a agitação do dia já vai assentando. A torrada grossa com manteiga que peço para acompanhar vem douradinha na medida certa, e a manteiga derrete na boca a cada mordida.",
          "Mesmo nos dias em que saio exausto do trabalho, basta passar vinte minutos aqui lendo um livro e tomando café para sentir, quase sem perceber, o peso sair dos ombros. Ter um cantinho assim para dar uma passada no caminho de casa é, para mim, uma das pequenas felicidades do dia a dia.",
        ],
        glossaryMeanings: [
          "aromático; com cheiro agradável de torrado",
          "despejar; servir (líquido)",
          "agitado; corrido; inquieto",
          "cortado grosso; fatia grossa",
          "dar uma passada; passar rapidinho em",
        ],
      },
    ],
  },

  "jp-short-library": {
    portugueseTitle: "A Biblioteca em Dia de Chuva",
    blurb:
      "Quando a chuva de sábado desmarca o passeio ao ar livre, a biblioteca do bairro vira o refúgio mais acolhedor da cidade.",
    chapters: [
      {
        subtitle: "A Biblioteca em Dia de Chuva",
        paragraphTranslations: [
          "No sábado à tarde, eu pretendia caminhar no parque, mas pouco depois do meio-dia começou a cair uma chuva fininha. Abri meu guarda-chuva amarelo e decidi ir até a biblioteca que fica a dez minutos a pé de casa.",
          "Assim que fechei o guarda-chuva na entrada, fui recebido pelo cheiro de papel e por um ar sereno. Junto à grande janela havia mesas de madeira enfileiradas, e justamente uma estava livre.",
          "Escolhi na estante de viagens um livro de fotografias de ilhas no oceano e uma coletânea de crônicas curtas. O som suave das páginas virando se misturava às gotas de chuva batendo no vidro, fazendo o tempo passar de um jeito delicioso.",
          "Quando saí, depois de ler por umas duas horas, a chuva já tinha parado e as folhas molhadas das árvores brilhavam. Coloquei o livro emprestado na bolsa e voltei para casa com passos um pouco mais leves.",
        ],
        glossaryMeanings: [
          "abrir / usar o guarda-chuva",
          "dobrar; fechar (guarda-chuva, roupa)",
          "livro de fotografias; álbum fotográfico",
          "virar (uma página)",
          "passo; andar; ritmo da caminhada",
        ],
      },
    ],
  },

  "jp-short-market": {
    portugueseTitle: "A Feira de Domingo de Manhã",
    blurb:
      "Verduras frescas, geleia caseira e conversas amigáveis perto do rio em uma manhã fresca de domingo.",
    chapters: [
      {
        subtitle: "A Feira de Domingo de Manhã",
        paragraphTranslations: [
          "Aos domingos, acordo um pouco mais cedo do que de costume para ir à feira matinal perto do rio. Quando chego à praça pouco depois das sete, as barracas brancas já estão enfileiradas e cheias de movimento.",
          "Na primeira barraca, tomates vermelhos e brilhosos e espinafre recém-colhido formam verdadeiras montanhas. Ao lado, vendem geleia caseira de morango e pães redondos ainda quentinhos. Tudo tem cores tão vivas que dá ânimo só de olhar.",
          "Conversando sobre o tempo bonito com a senhora da barraca de frutas, comprei dois pêssegos bem doces. Ela riu e colocou uma tangerina pequena na sacola: “É um brinde por ter vindo tão cedo!”",
          "Por fim, tomei uma xícara de chá hojicha quentinho na barraca de chá. Com a sacola de pano agradavelmente pesada nas mãos, o meu domingo começou com a melhor sensação possível.",
        ],
        glossaryMeanings: [
          "feira matinal",
          "ficar movimentado; estar animado",
          "recém-colhido",
          "brinde; chorinho; agrado extra",
          "hojicha (chá verde torrado)",
        ],
      },
    ],
  },

  "jp-short-train": {
    portugueseTitle: "O Trem Parador do Fim de Tarde",
    blurb:
      "Trocar o trem expresso lotado na sexta-feira à tarde por uma volta calma para casa, banhada pelo pôr do sol.",
    chapters: [
      {
        subtitle: "O Trem Parador do Fim de Tarde",
        paragraphTranslations: [
          "Nas sextas-feiras no fim da tarde, normalmente pego o trem expresso para voltar logo para casa, mas naquele dia resolvi embarcar no trem parador sem muito motivo. Depois que o expresso lotado passou correndo pelo outro lado da plataforma, sentei-me no canto de um vagão quase vazio.",
          "Assim que o trem começou a deslizar devagar, um céu pintado de laranja se abriu do lado de fora da janela. Ao atravessar a ponte de ferro sobre o rio, a superfície da água cintilava e dava para ver a sombra alongada de alguém passeando com um cachorro na margem.",
          "A cada pequena estação onde parávamos, subiam e desciam estudantes voltando dos clubes da escola e moradores carregando sacolas de compras. Nas casas espalhadas pela colina, sem que eu notasse, as luzes acolhedoras das cozinhas começavam a se acender uma a uma.",
          "Cheguei em casa uns dez minutos mais tarde do que teria chegado no expresso. Ainda assim, ficar admirando o pôr do sol no embalo do trem fez o cansaço da semana inteira parecer bem mais leve.",
        ],
        glossaryMeanings: [
          "trem parador (para em todas as estações)",
          "ponte ferroviária de ferro",
          "margem; dique à beira do rio",
          "acender-se; iluminar-se",
          "arrebol; céu alaranjado do pôr do sol",
        ],
      },
    ],
  },

  "jp-short-bookshop": {
    portugueseTitle: "O Marcador de Página do Sebo",
    blurb:
      "Dentro de um livro de viagem fora de catálogo encontrado em um sebo estreito, esconde-se um bilhete silencioso de quinze anos atrás.",
    chapters: [
      {
        subtitle: "O Marcador de Página do Sebo",
        paragraphTranslations: [
          "Numa ruela estreita perto da universidade existe um sebo onde as estantes vão até o teto. Ao abrir a porta, sente-se aquele cheiro levemente adocicado e nostálgico de papel antigo. Gosto de caminhar sem pressa pelos corredores tão estreitos que duas pessoas mal conseguem passar ao mesmo tempo.",
          "Num dia de outono, no cantinho da prateleira de viagens, encontrei um pequeno livro de relatos com capa de tecido. Eram crônicas sobre percorrer de trem cidadezinhas litorâneas do norte. As bordas das páginas estavam um pouco amareladas, mas dava para perceber que tinha sido lido com muito carinho.",
          "Saí da loja, sentei-me num banco de um parque ali perto e abri o livro; bem do meio das páginas, caiu flutuando uma folha seca e delicada de bordo junto com uma passagem de trem antiga. No verso do bilhete, escrito bem miúdo a lápis ao lado de uma data de quinze anos atrás, lia-se: “Lá fora, pela janela, o mar estava tão azul.”",
          "Quase pude enxergar diante dos olhos a pessoa que foi dona daquele livro — de quem nunca saberei o nome nem o rosto — segurando aquele volume no trem. Guardei a folha e o bilhete de volta na mesma página e decidi que, um dia, eu também iria ver aquele mar.",
        ],
        glossaryMeanings: [
          "ruela; viela estreita",
          "relato de viagem; crônicas de viagem",
          "folha seca prensada",
          "dono(a); proprietário(a)",
          "vir à mente; imaginar com clareza",
        ],
      },
    ],
  },

  "jp-short-onsen": {
    portugueseTitle: "O Pequeno Onsen entre as Montanhas",
    blurb:
      "Vapor no fim do outono, aroma de cedro e o murmúrio constante de um riacho de montanha em uma pousada termal isolada.",
    chapters: [
      {
        subtitle: "O Pequeno Onsen entre as Montanhas",
        paragraphTranslations: [
          "Num sábado de fim de outono, sentindo vontade de fugir da agitação da cidade, peguei um ônibus de linha rumo a uma pequena pousada termal encravada entre as montanhas. Conforme subíamos a estrada sinuosa, a paisagem lá fora mudava do verde profundo para o vermelho e o dourado das folhas de outono. No instante em que desci do ônibus, o aroma límpido dos cedros e um leve cheiro de enxofre tocaram meu rosto.",
          "A pousada de madeira, construída havia cinquenta anos, tinha um ar sereno com apenas seis quartos. Deixei a bagagem e segui direto para o banho ao ar livre à beira do rio. O vapor branco se dissolvia suavemente no ar do entardecer e, assim que mergulhei até os ombros na água quente, um suspiro profundo me escapou sem querer.",
          "Sobre as águas do riacho de montanha que corria bem à minha frente, flutuavam várias folhas de bordo recém-caídas. Embora de vez em quando uma brisa fria da serra roçasse meu rosto, o corpo se aquecia por dentro, e os compromissos e notificações que costumam me preocupar pareciam ir ficando muito distantes.",
          "Depois do banho, vesti um yukata, sentei-me na varanda e saboreei devagar um copo de chá bancha gelado. Quando a crista da montanha à frente mergulhou no azul-índigo e a primeira estrela começou a brilhar sobre o vale, apenas o sussurro agradável da correnteza ecoava ao redor.",
        ],
        glossaryMeanings: [
          "agitação; burburinho; barulho da cidade",
          "atmosfera; aparência; charme tranquilo",
          "banho termal ao ar livre",
          "riacho de montanha; córrego serrano",
          "crista; linha das montanhas",
          "murmúrio suave de um riacho",
        ],
      },
    ],
  },

  // =========================================================================
  // FRENCH MINI-BOOKS (3)
  // =========================================================================
  "fr-book-chat-toits": {
    portugueseTitle: "O Gato dos Telhados de Lyon",
    blurb:
      "Um gato ruivo com uma fita azul desbotada visita o parapeito da janela de Camille na Croix-Rousse todo entardecer — e carrega bilhetes secretos pelos telhados.",
    chapters: [
      {
        subtitle: "O visitante do crepúsculo",
        paragraphTranslations: [
          "Faz três semanas que Camille mora no quinto andar de um prédio antigo na Croix-Rousse, em Lyon. Seu apartamento é minúsculo, mas tem uma janela grande aberta para um mar de telhados de telha vermelha. À noite, quando termina o trabalho, ela prepara uma xícara de chá de hortelã e fica observando o céu passar do rosa ao alaranjado.",
          "Numa terça-feira, ao cair da tarde, uma silhueta silenciosa surge no parapeito da janela. É um gato ruivo de olhos verdes, um tanto rechonchudo, que caminha com a segurança de um velho contramestre. No pescoço, leva uma fita azul desbotada, amarrada com capricho, mas um pouco desfiada pelo vento.",
          "Camille fica imóvel para não assustá-lo. O gato observa o cômodo, fareja o aroma do chá quente e se senta tranquilamente de frente para ela. Quando ela estende a mão devagar, ele inclina a cabeça sob seus dedos e começa a ronronar na mesma hora, como se os dois já se conhecessem desde sempre.",
          "No dia seguinte, ele volta exatamente no mesmo horário, e dois dias depois também. Nunca pede para entrar; apenas aproveita o calorzinho da noite por uns quinze minutos antes de desaparecer atrás de uma chaminé. Camille fica se perguntando de quem é aquele viajante discreto — e de onde veio aquela fita azul tão charmosa.",
        ],
        glossaryMeanings: [
          "crepúsculo; entardecer",
          "parapeito da janela",
          "desbotado; lavado (cor)",
          "ronronar",
          "dois dias depois; depois de amanhã",
        ],
      },
      {
        subtitle: "O bilhetinho dobrado",
        paragraphTranslations: [
          "Na sexta-feira à noite, a curiosidade de Camille vence a timidez. Ela recorta uma tira fina de papel de um caderno, escolhe sua melhor caneta e pensa por alguns segundos. Com uma letra pequena e redondinha, escreve: “Olá! Seu gato vem tomar chá aqui em casa toda noite. Como ele se chama? — Camille, 5º andar.”",
          "Quando o gato ruivo chega sobre a calha de zinco ainda morna, ela primeiro faz carinho no queixo dele para deixá-lo à vontade. Em seguida, dobra o bilhete em quatro e o encaixa com delicadeza sob o nó da fita azul. O gato pisca devagar, sacode uma orelha e sai trotando pela cumeeira do telhado.",
          "Durante todo o sábado, Camille vigia o horizonte entre uma saída e outra na feira. Tem um pouco de receio de ter parecido indiscreta, ou de o papel ter caído numa calha pelo caminho. Passadas as sete da noite, o céu fica violeta e o parapeito continua vazio. Ela suspira e se prepara para fechar as venezianas.",
          "De repente, um ruído leve ressoa sobre as telhas. O gato está ali, com ar todo orgulhoso, e um papel novo desponta de sua coleira. Camille o desdobra emocionada. Em tinta verde, numa caligrafia elegante e inclinada, alguém respondeu: “O nome dele é Safran. Obrigado por cuidar dos passeios dele! Não lhe dê queijo, ele mente sobre a dieta. — J.”",
        ],
        glossaryMeanings: [
          "um bilhetinho; um recado curto",
          "deixar à vontade; tranquilizar",
          "espreitar; ficar de olho em",
          "uma calha (de telhado)",
          "as venezianas; as folhas de janela",
        ],
      },
      {
        subtitle: "Correspondência sobre as telhas",
        paragraphTranslations: [
          "A partir daquela noite, Safran vira o carteiro mais pontual da Croix-Rousse. Duas ou três vezes por semana, um recado dobrado atravessa a rua preso à sua fita azul. Camille e “J.” trocam pequenas coisas simples do cotidiano: um livro que os fez rir, a chuva tamborilando nas águas-furtadas ou o canto de um melro bem cedinho.",
          "Aos poucos, Camille vai descobrindo detalhes sobre seu correspondente misterioso. “J.” mora no prédio em frente, cultiva alecrim e gerânios numa sacada minúscula e conhece todas as histórias antigas do bairro. Numa noite de neblina, o bilhete traz até a receita manuscrita de um bolo de peras com cheirinho de canela.",
          "De sua parte, Camille confessa que acabou de se mudar para Lyon por causa de um novo trabalho como ilustradora e que vinha se sentindo um pouco sozinha na cidade grande. Ela coloca junto ao bilhete um pequeno esboço a lápis azul de Safran sentado diante da basílica de Fourvière.",
          "No dia seguinte, Safran não volta de patas abanando — ou quase isso. Sob a fita, um papel um pouco mais grosso traz um desenho desajeitado, mas cheio de ternura: um bule fumegante cercado por duas xícaras. Logo abaixo, a tinta verde propõe: “No domingo o sol volta. E se deixássemos os telhados para tomar um chá de verdade?”",
        ],
        glossaryMeanings: [
          "o carteiro",
          "aos poucos; gradualmente",
          "em frente; do outro lado da rua",
          "um esboço; um rascunho",
          "desajeitado; sem jeito",
        ],
      },
      {
        subtitle: "Um chá acima da cidade",
        paragraphTranslations: [
          "No domingo à tarde, Camille assa o famoso bolo de peras e o envolve ainda morno num pano de prato limpo. Atravessa a rua de paralelepípedos, empurra a pesada porta de madeira do prédio em frente e sobe os quatro lances de uma escada de pedra gasta. Seu coração bate um pouco mais depressa diante da porta enfeitada com uma guirlanda de lavanda seca.",
          "Quem abre é uma senhora de uns sessenta anos, de cabelos prateados e sorriso vivo. “Sou Jeanne, muito prazer!”, diz ela, apertando-lhe a mão com carinho. “E aqui está nosso carteiro oficial, já esperando a fatia de bolo dele.” No fundo do corredor, Safran se espreguiça preguiçosamente sob um raio de sol.",
          "O apartamento de Jeanne parece um pequeno ateliê cheio de luz. Nas paredes, aquarelas de flores e de telhados de Lyon dividem espaço com o esboço a lápis azul de Camille, já apoiado num bule de cerâmica. Jeanne conta que foi florista antes de se aposentar e que Safran adora visitar os moradores novos do bairro.",
          "Acomodadas na pequena sacada florida, elas tomam chá perfumado de bergamota enquanto observam as nuvens deslizando acima do Ródano. Entre as duas xícaras, Safran cai num sono profundo, com a fita azul finalmente livre de qualquer correspondência. Pela primeira vez desde que chegou, Camille se sente verdadeiramente em casa em Lyon.",
        ],
        glossaryMeanings: [
          "um pano de prato",
          "muito prazer; encantado(a)",
          "espreguiçar-se; esticar-se",
          "a aposentadoria",
          "sentir-se em casa",
        ],
      },
    ],
  },

  "fr-book-libraire": {
    portugueseTitle: "A Livraria da Galeria Coberta",
    blurb:
      "Ao se abrigar de uma tempestade de outubro em uma galeria coberta parisiense, Léo descobre um sebo onde cada romance guarda uma pista escrita à mão.",
    chapters: [
      {
        subtitle: "A chuva forte de outubro",
        paragraphTranslations: [
          "Naquela quinta-feira de outubro, o céu de Paris desaba sem avisar bem quando Léo sai do escritório perto dos Grands Boulevards. Sem guarda-chuva e já encharcado até os ombros, ele aperta o passo e se enfia sob o arco discreto de uma galeria coberta que nunca havia notado antes. Lá no alto, a chuva crepita contra o teto de vidro, transformando o barulho da rua num murmúrio relaxante.",
          "No meio da galeria, entre um encadernador e uma pequena casa de chá, uma vitrine iluminada por uma luz âmbar chama sua atenção. A placa pintada à mão anuncia apenas: “L’Encre Grise — Livros usados”. Léo empurra a porta, fazendo soar uma sineta de latão, e logo se deixa envolver pelo cheiro reconfortante de papel antigo e madeira encerada.",
          "A loja é tão estreita que dois visitantes precisariam se espremer para passar um pelo outro. Mesmo assim, as estantes sobem até o teto, abarrotadas de romances, relatos de viagem e livros de poesia. Atrás de um balcão tomado por pilhas instáveis, um livreiro de óculos redondos levanta os olhos por um instante e lhe faz um aceno acolhedor antes de voltar à sua organização.",
          "Ao se aproximar das prateleiras, Léo repara num detalhe curioso: de quase todos os volumes desponta uma tira fina de papel creme, como um marcador esquecido. Ele puxa uma com cuidado e descobre uma única frase manuscrita em tinta azul: “Para quem ama trens noturnos e partidas sem mala.” Intrigado, confere uma segunda, depois uma terceira, esquecendo por completo a tempestade que ruge lá fora.",
        ],
        glossaryMeanings: [
          "uma pancada de chuva; um aguaceiro",
          "a claraboia; o teto de vidro",
          "a livraria",
          "usado; de segunda mão",
          "o tilintar; o toque de sineta",
        ],
      },
      {
        subtitle: "A frase escondida entre duas páginas",
        paragraphTranslations: [
          "Bem ao fundo da seção dedicada à literatura francesa, um livro de bolso de capa gasta prende a atenção de Léo. Em sua ficha creme, a mesma letra viva e levemente inclinada afirma: “Para ler numa noite de chuva, quando ainda se hesita em mudar de vida.” Léo fica parado por alguns instantes, tocado pela precisão daquelas palavras: há meses pensa em deixar seu cargo de contador sem nunca ter coragem de dar o primeiro passo.",
          "No balcão, o livreiro — Monsieur Vasseur, segundo o cartão pousado junto ao caixa — coloca o livro e a ficha num saco de papel kraft. “É o senhor quem escreve todos esses bilhetinhos?”, pergunta Léo, curioso. Monsieur Vasseur sorri sob a barba grisalha: “Ah, não, já não tenho paciência para tanto! Digamos que a livraria tem uma cúmplice muito fiel.”",
          "Como a chuva enfraqueceu, Léo se senta no café da esquina da galeria e pede um expresso longo. Logo nas primeiras páginas, a história de um relojoeiro que decide viajar ao longo do Loire consertando relógios antigos o absorve por inteiro. Não é uma obra-prima famosa, mas um relato sensível e lúcido que parece conversar diretamente com o seu cansaço dos últimos meses.",
          "Perto da metade do romance, Léo encontra um trecho sublinhado com um traço de lápis quase apagado: “A gente sempre acha que está esperando o momento certo, quando na verdade só está esperando ter coragem.” Léo fecha o livro por um segundo e sorri. Alguém, naquela cidade imensa, havia lido aquelas mesmas linhas antes dele e achado que mereciam chegar às mãos de um desconhecido.",
        ],
        glossaryMeanings: [
          "dar o primeiro passo; criar coragem para agir",
          "um café longo (expresso mais diluído)",
          "deparar-se com; encontrar por acaso",
          "sublinhado",
          "um(a) cúmplice",
        ],
      },
      {
        subtitle: "Uma resposta em papel creme",
        paragraphTranslations: [
          "Uma semana depois, tendo devorado o romance até a última linha, Léo sente vontade de retribuir o gesto. Percorre a própria estante e retira de lá um livro de que gosta muito: uma coletânea de contos sobre artesãos das montanhas que havia lido aos vinte anos. Numa folha cortada no mesmo formato das fichas da livraria, escreve com capricho sua própria recomendação.",
          "“Para quem gosta do cheiro de madeira recém-cortada e ainda procura o ofício de suas mãos”, registra ele de caneta preta. Na parte de baixo da ficha, hesita um segundo antes de acrescentar: “P.S.: Obrigado pelo relojoeiro do Loire. Ele me deu vontade de arriscar.”",
          "Na quinta-feira seguinte, sob um céu cinzento mas seco, Léo volta à L’Encre Grise na hora do almoço. Monsieur Vasseur aceita a doação com prazer e pergunta se ele mesmo quer deixar a obra na mesa de novidades. Léo desliza discretamente sua ficha entre as páginas, despede-se do livreiro e sai de volta à galeria sentindo-se estranhamente leve.",
          "Alguns metros adiante, ele para diante de uma vitrine de gravuras antigas e lança, quase sem pensar, um último olhar para a livraria. Pelo vidro embaçado, avista uma jovem de casaco verde-pinheiro que acabou de entrar carregando uma caixa cheia de livros. Ela para diante da mesa de novidades, pega a coletânea que Léo acabou de deixar, lê a ficha… e abre um sorriso silencioso que ilumina a loja inteira.",
        ],
        glossaryMeanings: [
          "retribuir o gesto; pagar na mesma moeda",
          "ter muito apreço por; fazer questão de",
          "uma obra; um livro",
          "maquinalmente; sem pensar; por reflexo",
          "embaçado",
        ],
      },
      {
        subtitle: "A caligrafia em tinta azul",
        paragraphTranslations: [
          "No sábado de manhã, Léo retorna à galeria coberta sem nem precisar da desculpa da chuva. O sol de outono atravessa o teto de vidro e projeta grandes quadrados dourados no piso antigo de pedra. Quando ele abre a porta da L’Encre Grise, a sineta tilinta e seu olhar corre direto para a mesa de novidades.",
          "Sua coletânea de contos ainda está lá, bem em destaque. Mas a ficha que ele deixou dentro agora traz uma segunda linha, escrita logo abaixo da sua com aquela inconfundível letra inclinada em tinta azul: “Então não espere o inverno para começar. E, se passar no sábado de manhã, o chá da galeria é excelente. — Clara.”",
          "Uma voz clara surge então de trás da estante de romances estrangeiros: “Eu bem esperava que você viesse conferir se o seu livro tinha encontrado dono.” A jovem do casaco verde-pinheiro aparece, ainda com uma caneta-tinteiro entre os dedos. Ela explica rindo que é sobrinha de Monsieur Vasseur e passa os sábados lendo os livros recém-chegados para deixar uma pequena bússola aos leitores perdidos.",
          "Dez minutos depois, sentados na pequena casa de chá ao lado, Léo e Clara conversam sobre livros queridos, profissões sonhadas e passagens secretas de Paris. Léo conta a ela que na véspera se inscreveu num curso noturno de marcenaria fina. Lá fora, os transeuntes apressados cruzam a galeria, enquanto, entre duas xícaras fumegantes, uma história totalmente nova acaba de começar.",
        ],
        glossaryMeanings: [
          "bem à vista; em destaque",
          "encontrar comprador / interessado",
          "uma bússola",
          "uma oficina de marcenaria fina",
          "a véspera; o dia anterior",
        ],
      },
    ],
  },

  "fr-book-lettres": {
    portugueseTitle: "Três Cartões-Postais da Bretanha",
    blurb:
      "No sótão da avó, perto de Saint-Malo, Inès encontra três cartões-postais de 1978 que nunca foram enviados e decide seguir suas pistas pela costa ventosa da Bretanha.",
    chapters: [
      {
        subtitle: "A caixa do sótão",
        paragraphTranslations: [
          "O vento do Canal da Mancha faz vibrar as telhas de ardósia enquanto Inès ajuda a mãe a organizar as caixas acumuladas no sótão da avó Odette, perto de Saint-Malo. Por toda parte se empilham lençóis antigos bordados, cadernos de receitas e potes vazios. Bem no fundo de um baú de vime, Inès encontra uma lata antiga de biscoitos cuidadosamente amarrada com um pedaço de corda naval.",
          "Lá dentro, ao lado de uma concha perolada e de um bilhete de balsa amarelado, repousam três cartões-postais datados de julho de 1978. Nenhum tem selo: nunca chegaram a ser enviados. Os três trazem o mesmo endereço de destinatária: “Mademoiselle Solène Kervella, Casa do Farol, Pointe du Grouin.”",
          "Intrigada, Inès lê em voz baixa a caligrafia delicada de Odette. Cada cartão lembra uma enseada diferente da Costa de Esmeralda: a pequena baía de seixos cinzentos onde elas se abrigavam das rajadas de chuva, o banco de pedra acima dos tojos onde Odette desenhava a carvão, e a pequena rampa branca perto do farol onde prometeram se reencontrar no fim do verão.",
          "“A vovó nunca me falou dessa Solène”, murmura Inès ao mostrar os cartões à mãe. Ela balança a cabeça suavemente: “Em 1978, Odette teve de ir trabalhar em Rennes bem antes do previsto. Talvez nunca tenha tido coragem de mandar essas palavras depois.” Guardando os três cartões no bolso, Inès toma sua decisão na mesma hora: neste fim de semana, vai seguir a costa até a ponta.",
        ],
        glossaryMeanings: [
          "o sótão",
          "encontrar; pôr a mão em",
          "de folha-de-flandres; de lata",
          "uma enseada pequena; calheta rochosa",
          "uma rajada de chuva repentina no litoral",
        ],
      },
      {
        subtitle: "A trilha dos aduaneiros",
        paragraphTranslations: [
          "No sábado de manhã, agasalhada na velha capa de chuva amarela do avô, Inès pega a trilha dos aduaneiros. O ar cheira a maresia, samambaia molhada e espuma do mar que o vento levanta em gotículas finas. Na maré baixa, o mar revela rochas escuras cobertas de algas reluzentes, enquanto as gaivotas planam sem esforço no céu mutável.",
          "Depois de meia hora de caminhada, uma escadaria esculpida no granito desce até a primeira enseada mencionada por Odette. É uma pequena baía estreita, forrada de seixos lisos que rolam suavemente sob os pés. Inès tira o primeiro cartão: “Solène, ainda tenho na cabeça o som da chuva no seu capuz ontem à noite, quando esperamos o tempo abrir debaixo da rocha.” Ao olhar o abrigo natural cavado na falésia, Inès quase tem a impressão de ouvir as risadas delas quando jovens.",
          "Mais adiante, a trilha sobe entre moitas de tojos amarelos que resistem às rajadas. Bem no alto de um promontório, Inès enfim descobre o banco de pedra citado no segundo cartão. Dali, a vista abraça toda a baía verde-esmeralda, com a silhueta branca do farol ao longe vigiando as correntezas. Ela se senta por alguns minutos para recuperar o fôlego e ver as nuvens correrem sobre a água.",
          "Nesse segundo cartão, Odette havia acrescentado uma linha mais séria: “Se eu partir sem me despedir, guarde este farol por nós duas; voltarei para te encontrar num dia de vento forte.” Com o coração apertado, Inès guarda com cuidado o cartão amarelado no bolso interno da capa. O farol já está a apenas dois quilômetros, e o vento, justamente agora, começa a soprar mais forte.",
        ],
        glossaryMeanings: [
          "capa de chuva impermeável (tradicional da Bretanha)",
          "trilha dos aduaneiros (trilha costeira bretã)",
          "a maresia; a névoa de água salgada",
          "uma abertura no tempo; uma estiada",
          "ficar com o coração apertado; sentir um nó na garganta",
        ],
      },
      {
        subtitle: "A casa na ponta do cabo",
        paragraphTranslations: [
          "No começo da tarde, Inès chega à terceira enseada, aninhada bem aos pés do farol. A casa dos antigos faroleiros ainda está de pé: suas venezianas azul-marinho contrastam com o branco da cal das paredes. No pequeno pátio protegido do vento, uma mulher de cabelos curtos grisalhos pinta pacientemente velhas boias de madeira apoiadas numa bancada.",
          "Inès hesita junto ao portão e arrisca baixinho: “Olá… A senhora por acaso é Solène Kervella?” A mulher pousa o pincel, limpa as mãos no avental e a observa com surpresa. “Sou eu mesma”, responde. “Mas nós não nos conhecemos, conhecemos?” Então Inès se apresenta como neta de Odette e lhe estende em silêncio os três cartões-postais de 1978.",
          "Ao reconhecer a letra, Solène leva uma das mãos à boca e fica muda por um longo momento. Seus olhos brilham com uma emoção que ela nem tenta esconder. “Odette…”, sussurra. “Durante anos achei que ela tivesse se esquecido de mim quando foi para a cidade.” Na mesma hora, convida Inès a entrar na cozinha, onde a chaleira já está no fogo e um far breton com ameixas secas termina de esfriar sobre a mesa.",
          "Por duas horas, diante de duas tigelas de sidra morna, Solène conta sobre o verão dos seus vinte anos: as tempestades observadas da lanterna do farol, as canções na rampa e a amizade luminosa que as unia. Quando Inès pega o caminho de volta ao entardecer, o farol se acende atrás dela. Ela sabe que a avó teria sorrido: mesmo quarenta anos depois, as promessas feitas num dia de vento forte sempre acabam chegando a bom porto.",
        ],
        glossaryMeanings: [
          "a cal (pintura branca de cal)",
          "grisalho (cabelo misturado de escuro e branco)",
          "fitar; observar atentamente o rosto de alguém",
          "far breton (bolo cremoso tradicional da Bretanha, geralmente com ameixas)",
          "chegar a bom porto; chegar em segurança",
        ],
      },
    ],
  },

  // =========================================================================
  // FRENCH SHORT READS (6)
  // =========================================================================
  "fr-short-boulangerie": {
    portugueseTitle: "Manhã na Padaria",
    blurb:
      "Às sete e quinze da manhã, o cheiro quente de fermento fresco e casca crocante transforma uma rua sonolenta em um ritual de bairro.",
    chapters: [
      {
        subtitle: "Manhã na Padaria",
        paragraphTranslations: [
          "Às sete e quinze, a rua ainda está silenciosa e o ar friozinho arde de leve nas bochechas. Mesmo assim, já na esquina da praça, um aroma quente de manteiga e pão dourado paira pela calçada. As vidraças da padaria estão cobertas por uma leve camada de vapor, sinal discreto de que a primeira fornada acabou de sair do forno.",
          "Lá dentro, três ou quatro fregueses habituais já fazem fila num clima suave de começo de dia. Ouve-se o farfalhar do papel branco, o barulho rápido do caixa e os “Bom dia, dormiu bem?” trocados com um sorriso. Atrás do balcão, a padeira sabe de cor a preferência de quase todo mundo: dois croissants para o vizinho do terceiro andar, um brioche fatiado para Madame Leroy.",
          "Quando chega a minha vez, repito a pequena frase de ritual: “Uma baguete tradition bem assada, por favor, e um pain au chocolat.” A baguete que ela me entrega ainda está tão quente que aquece meus dedos através da folha de papel. A casca estala de leve, cor de avelã, exatamente do jeito que eu gosto.",
          "No caminho de volta para casa, é quase impossível resistir. Antes mesmo de chegar à minha porta, quebro devagar a pontinha — aquele pedacinho crocante que nunca sobrevive ao trajeto. O sabor simples do pão quentinho e da farinha já basta para dar ao resto do dia um ritmo muito mais leve.",
        ],
        glossaryMeanings: [
          "a fornada (de pães ou doces)",
          "fazer fila; entrar na fila",
          "um freguês habitual; cliente assíduo",
          "bem assada; bem dourada e crocante (para baguete)",
          "a pontinha crocante da baguete",
        ],
      },
    ],
  },

  "fr-short-marche": {
    portugueseTitle: "A Feira de Sábado de Manhã",
    blurb:
      "Toldos listrados, pêssegos perfumados, uma fatia fina de queijo comté maturado na ponta da faca e uma cesta que sempre volta mais pesada do que o combinado.",
    chapters: [
      {
        subtitle: "A Feira de Sábado de Manhã",
        paragraphTranslations: [
          "Todo sábado de manhã, a pracinha do bairro se transforma por completo. Já às oito horas, os feirantes montam seus toldos listrados de vermelho e branco, alinham caixotes de madeira e escrevem os preços do dia a giz em pequenas lousas. A gente chega com uma grande cesta de vime, uma lista curtinha — e a certeza quase absoluta de comprar o dobro do que planejou.",
          "As cores e os aromas se misturam a cada passo. Na primeira banca, tomates carnudos brilham ao lado de maços de manjericão fresco e bandejinhas de morangos que perfumam o corredor inteiro. Um pouco mais adiante, o produtor chama quem passa com voz animada: “Provem meus pêssegos, estão doces como mel!”",
          "Minha parada preferida é sempre o caminhão do queijeiro. Antes mesmo de eu escolher, ele corta uma lasca fina de queijo comté maturado e me oferece na ponta da faca. “Este aqui tem dezoito meses, tem um fundinho de avelã”, comenta sorrindo. Impossível ir embora sem levar um pedaço, acompanhado de um queijinho de cabra fresco embrulhado em papel encerado.",
          "Por volta das onze horas, a cesta já está pesada e um buquê de girassóis desponta alegremente de lado. Antes de voltar para casa para cozinhar, me dou de presente quinze minutos na calçada do café em frente. Com um cafezinho expresso na mão, observo os vizinhos que se cruzam, param para bater papo e seguem embora com os braços cheios das promessas do fim de semana.",
        ],
        glossaryMeanings: [
          "uma banca de feira",
          "uma bandejinha ou caixinha (para frutas, tomates)",
          "perfumar o ambiente; espalhar um aroma delicioso",
          "o produtor de hortaliças; horticultor",
          "maturado; curado (queijo)",
          "bater papo; conversar animadamente",
        ],
      },
    ],
  },

  "fr-short-bouquiniste": {
    portugueseTitle: "As Caixas Verdes do Sena",
    blurb:
      "Quando os cadeados se abrem ao longo dos muros de pedra de Paris, as icônicas caixas verdes revelam romances amarelados, gravuras antigas e descobertas silenciosas.",
    chapters: [
      {
        subtitle: "As Caixas Verdes do Sena",
        paragraphTranslations: [
          "Assim que o céu abre sobre Paris, um tilintar metálico familiar percorre as margens do Sena. Um após o outro, os bouquinistes destrancam seus cadeados, levantam as pesadas tampas de metal e revelam seus tesouros presos ao parapeito de pedra. Pintadas de um verde escuro apelidado de “verde vagão”, essas caixas formam juntas a livraria a céu aberto mais bonita do mundo.",
          "Ninguém vem aqui com uma ideia fixa demais; toda a graça está justamente em garimpar ao acaso. Entre livros de bolso de páginas amareladas e edições encadernadas do século passado, encontram-se cartazes antigos de cinema, mapas dobráveis e gravuras que retratam uma Paris que já não existe. Cada tampa aberta lembra um pequeno gabinete de curiosidades.",
          "Os livreiros, por sua vez, nunca apressam ninguém. Alguns leem tranquilos num banquinho dobrável, de cachecol enrolado no pescoço; outros puxam conversa com gosto assim que veem um passante se demorar diante de um autor que admiram. Se você procura uma coletânea difícil de achar, às vezes basta perguntar: eles costumam saber qual colega, duas pontes adiante, guarda o exemplar no fundo da terceira caixa.",
          "No fim da tarde, a luz inclinada doura as torres de Notre-Dame enquanto uma barcaça desliza devagar pelo rio lá embaixo. Quase sempre a gente vai embora com um livro simples, que custou poucos euros, mas que ainda traz na primeira página uma dedicatória esquecida de 1962. É essa a magia discreta das margens do Sena: dar uma segunda vida a histórias que só esperavam por um novo leitor.",
        ],
        glossaryMeanings: [
          "um cadeado",
          "garimpar; procurar achados em feiras e sebos",
          "amarelado (pelo tempo)",
          "demorar-se; deter-se com atenção",
          "uma barcaça fluvial; barco-casa",
          "lá embaixo; em nível inferior",
        ],
      },
    ],
  },

  "fr-short-dimanche": {
    portugueseTitle: "Um Domingo sem Celular",
    blurb:
      "Guardar o celular desligado numa gaveta da cozinha parece estranho na primeira hora — até o domingo de repente se abrir largo e sereno.",
    chapters: [
      {
        subtitle: "Um Domingo sem Celular",
        paragraphTranslations: [
          "No domingo de manhã, às nove horas, tomei uma decisão quase revolucionária: desliguei o celular e o guardei no fundo de uma gaveta da cozinha, debaixo dos panos de prato. Fazia semanas que eu tinha a sensação de que meus fins de semana passavam voando, fatiados em dezenas de mensagens, alertas e vídeos assistidos no piloto automático. Eu só queria redescobrir o gosto de um dia inteiro, sem interrupções.",
          "A primeira hora, preciso confessar, foi estranhamente cômica. Três vezes seguidas, minha mão direita pousou sobre a mesa procurando uma tela que não estava lá, como um reflexo teimoso. Enquanto fazia o café, me perguntei como ficaria o tempo à tarde, antes de rir de mim mesmo e simplesmente abrir a janela para olhar o céu com os próprios olhos.",
          "Depois, aos poucos, alguma coisa relaxou. Sem notificações ao alcance da mão, o tempo começou a correr mais devagar, quase com generosidade. Li três capítulos de um romance sem conferir as horas nenhuma vez, descasquei legumes para uma sopa ouvindo rádio e até parei para observar as manchas de sol caminhando lentamente pelo assoalho.",
          "Quando a noite chegou e finalmente liguei o aparelho de novo, nenhuma urgência mundial tinha ficado à minha espera — apenas algumas mensagens de amigos que podiam muito bem esperar até segunda-feira. Percebi que o leve tédio do qual fugimos a semana inteira é, na verdade, um luxo precioso: é o espaço silencioso onde nossas ideias finalmente voltam a respirar.",
        ],
        glossaryMeanings: [
          "passar voando; correr em alta velocidade",
          "ao alcance da mão; bem perto",
          "descascar (legumes ou frutas)",
          "perceber; dar-se conta",
          "o tédio (também: problema, aborrecimento no plural)",
        ],
      },
    ],
  },

  "fr-short-cinema": {
    portugueseTitle: "O Pequeno Cinema de Bairro",
    blurb:
      "Poltronas de veludo vermelho que rangem baixinho, nada de propagandas ensurdecedoras e a companhia silenciosa de desconhecidos numa sessão chuvosa de terça-feira.",
    chapters: [
      {
        subtitle: "O Pequeno Cinema de Bairro",
        paragraphTranslations: [
          "A duas ruas do metrô, espremida entre uma farmácia e uma floricultura, resiste uma pequena sala de cinema de arte que parece ter escapado do tempo. Sua fachada não pisca com letreiros luminosos; tem apenas três vitrines de madeira onde os cartazes são trocados à mão toda quarta-feira de manhã. Quando chove numa terça-feira à noite, não existe, aos meus olhos, refúgio mais acolhedor.",
          "Na bilheteria, uma mulher de óculos coloridos ainda destaca ingressos de papel grosso e às vezes solta um comentário cúmplice sobre o filme da noite: “Você vai ver, a trilha sonora é linda.” Aqui não há baldes gigantes de pipoca barulhenta nem vinte minutos de propagandas ensurdecedoras. Descemos cinco degraus até uma sala modesta de poltronas de veludo vermelho que rangem suavemente quando a gente se acomoda.",
          "Na plateia, reconhecem-se rostos familiares: um casal de aposentados sempre fiel à terceira fileira, dois estudantes que cochicham folheando a programação do mês e alguns espectadores que vieram sozinhos, como eu. Quando as arandelas das paredes vão se apagando devagar, um silêncio atento desce sobre a sala. Dividir o escuro com trinta desconhecidos cria uma camaradagem curiosa e muito bonita: rimos no mesmo segundo, prendemos a respiração juntos.",
          "Ao fim da sessão, quase ninguém sai correndo antes da última nota dos créditos. Quando as luzes enfim se acendem, piscamos um pouco ao voltar para a realidade, ainda meio habitados pelas imagens que acabaram de passar na tela. Lá fora, as calçadas brilham sob os postes, e a cidade comum de repente parece um pouco mais cinematográfica.",
        ],
        glossaryMeanings: [
          "cinema de arte; cinema independente",
          "a bilheteria; o guichê",
          "a poltrona (de cinema ou de sala)",
          "a sessão de cinema",
          "os créditos (de abertura ou encerramento de um filme)",
          "desfilar; passar em sequência na tela",
        ],
      },
    ],
  },

  "fr-short-savoie": {
    portugueseTitle: "Primeira Neve na Saboia",
    blurb:
      "Antes mesmo de abrir as venezianas de madeira, um silêncio abafado inconfundível anuncia que o inverno chegou de mansinho ao vale da Saboia.",
    chapters: [
      {
        subtitle: "Primeira Neve na Saboia",
        paragraphTranslations: [
          "Antes mesmo de abrir as venezianas, a gente já adivinha que nevou durante a noite. Não é um barulho que nos acorda, mas sim uma qualidade de silêncio muito particular: uma calma abafada, profunda, como se alguém tivesse estendido um cobertor grosso de lã sobre o vale inteiro. Pelas frestas da madeira passa uma claridade branca e incomum que deixa pálidas as paredes do chalé.",
          "Num gesto rápido, empurro as duas folhas da janela e o ar gelado invade o quarto. Lá fora, a paisagem da véspera desapareceu sob uma neve fresca e intacta que se estende a perder de vista. Os galhos dos pinheiros curvam-se de leve sob o peso fofo, enquanto lá no fundo do vilarejo fios finos de fumaça sobem retos das chaminés contra um céu de um azul quase mineral.",
          "Impossível resistir ao chamado dessa manhã suspensa no tempo. Visto um suéter grosso de lã, gorro e botas forradas para descer até a fonte do vilarejo. A cada passo, a neve seca range nitidamente sob minhas solas, único som nesse imenso cenário imóvel. Na borda do antigo lavadouro de pedra, a geada desenha samambaias de cristal em volta de um fio fino de água que ainda se recusa a congelar.",
          "De volta ao chalé, com as bochechas ardendo de frio, me encolho perto do fogão a lenha onde já estalam duas toras de faia. Minhas mãos vão se aquecendo devagar em volta de uma caneca grande de chocolate quente, enquanto novos flocos voltam a rodopiar diante da janela. O inverno acaba de se instalar oficialmente na Saboia — e, curiosamente, dá vontade de recebê-lo de coração aberto.",
        ],
        glossaryMeanings: [
          "abafado; macio; silencioso",
          "invadir; entrar com força (vento, ar)",
          "a perder de vista",
          "ranger; estalar (como passos na neve fresca)",
          "a geada",
          "encolher-se; aconchegar-se bem perto",
        ],
      },
    ],
  },
};
