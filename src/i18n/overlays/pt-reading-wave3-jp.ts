import type { GradedReadingPtOverlay } from "../types";

/**
 * Direct JP → PT-BR overlays for the 12 Wave 3 Japanese graded readings
 * (4 public-domain Aozora Bunko mini-books, 2 original mini-books, and 6 short reads — 26 chapters total).
 * Original JP chapter titles remain intact when `chapter.title` is omitted.
 */
export const PT_GRADED_READING_WAVE3_JP_OVERLAYS: Record<string, GradedReadingPtOverlay> = {
  // =========================================================================
  // JAPANESE PUBLIC-DOMAIN CLASSICS — AOZORA BUNKO (4 Mini-Books)
  // =========================================================================
  "jp-classic-gon": {
    portugueseTitle: "Gon, a Raposinha",
    blurb:
      "O inesquecível clássico de Niimi Nankichi (1932), sobre uma raposinha solitária e travessa que tenta se redimir em segredo diante de um aldeão enlutado.",
    chapters: [
      {
        subtitle: "Capítulo 1 · A raposinha travessa",
        paragraphTranslations: [
          "Há muito tempo, num matagal ao lado de um pequeno castelo num lugar chamado Nakayama, vivia sozinha uma raposinha chamada Gon. Dia e noite, Gon aparecia nos vilarejos das redondezas e só aprontava travessuras — desenterrava batatas das roças e arrancava pimentas vermelhas postas para secar.",
          "Certo dia de outono, a chuva que já durava dois ou três dias finalmente parou. Aliviado, Gon saiu rastejando da toca e caminhou sob o céu límpido até a margem do riacho. Foi quando avistou, dentro da água barrenta do rio, Hyōjū, um jovem do vilarejo, sacudindo uma rede de pesca.",
          "Espiando de fininho atrás do capim, Gon viu que o cesto de bambu deixado no barranco estava cheio de peixinhos e de uma enguia bem gorda. De repente, bateu uma vontade de aprontar: aproveitando um instante de distração de Hyōjū, Gon agarrou os peixes do cesto e começou a jogá-los de volta no rio, um atrás do outro.",
          "Por último, quando tentou segurar a enguia, ela escorregou toda lisa e se enrolou bem apertada em volta do seu pescoço. “Ei, sua raposa ladra!”, berrou Hyōjū, correndo atrás dele. Gon largou o cesto no chão e, com a enguia ainda enrolada no pescoço, disparou sem olhar para trás rumo à toca no morro.",
        ],
        glossaryMeanings: [
          "sozinho; solitário",
          "margem de rio; barranco; dique",
          "cesto de pesca (de bambu/vime)",
          "brecha; momento de descuido",
          "berrar; gritar com raiva",
          "em disparada; a toda velocidade",
        ],
      },
      {
        subtitle: "Capítulo 2 · A mãe de Hyōjū e a reparação",
        paragraphTranslations: [
          "Uns dez dias depois, quando Gon passava pelos fundos da casa de um vizinho chamado Yasuke, viu pessoas cozinhando alguma coisa num caldeirão enorme. Logo em seguida, gente vestida de quimono branco começou a sair em fila da casa de Hyōjū, seguindo em cortejo fúnebre rumo ao cemitério.",
          "Ao entardecer, enquanto Gon apurava os ouvidos escondido atrás do poço, Hyōjū, com o rosto avermelhado de tristeza, murmurou baixinho: “Antes de morrer, a mamãe disse que tinha vontade de comer enguia…” No instante em que ouviu aquelas palavras, o peito de Gon apertou de dor.",
          "“Ah, aquela enguia era para a mãe doente dele! Que coisa horrível eu fiz!” Tomado por um arrependimento profundo, Gon tentou compensar o erro roubando cinco ou seis sardinhas do cesto de um peixeiro e jogando-as dentro da casa de Hyōjū. No dia seguinte, porém, ao saber que Hyōjū fora acusado de furto e apanhara por causa disso, Gon sentiu ainda mais remorso.",
          "A partir daquele dia, Gon passou a subir a montanha todos os dias por conta própria, juntando com todo empenho castanhas reluzentes e cogumelos matsutake perfumados. Depois, sem deixar ninguém vê-lo, deixava tudo de mansinho na porta dos fundos de Hyōjū antes de voltar. Hyōjū, que ficara sozinho, e ele próprio, também sozinho, pareciam de algum modo muito parecidos.",
        ],
        glossaryMeanings: [
          "funeral; enterro",
          "apurar os ouvidos; escutar atentamente",
          "arrepender-se; sentir remorso",
          "reparação; expiação; compensação de uma falta",
          "cogumelo matsutake",
          "porta dos fundos",
        ],
      },
      {
        subtitle: "Capítulo 3 · A fumaça azul",
        paragraphTranslations: [
          "Numa noite clara de luar, enquanto Gon caminhava pela estradinha da aldeia, cruzou com Hyōjū e seu amigo Kasuke voltando para casa conversando. Quando Hyōjū comentou, intrigado, que alguém vinha deixando castanhas e matsutake todos os dias, Kasuke respondeu: “Isso com certeza é obra de Deus.”",
          "“É mesmo, vou agradecer a Deus todos os dias”, disse Hyōjū. Ouvindo a conversa escondido na sombra, Gon sentiu uma pontada de tristeza: “Puxa, que sem graça… sou eu quem carrega tudo com tanto esforço, e quem leva o agradecimento é Deus.” Mesmo assim, no dia seguinte, Gon voltou a juntar castanhas frescas nos braços e seguiu mais uma vez para a casa de Hyōjū.",
          "Enquanto Hyōjū trançava cordas no depósito, avistou o vulto de uma raposa esgueirando-se para dentro da entrada de chão batido. “Lá vem aquela raposa travessa de novo!”, pensou Hyōjū. Pegou a espingarda de mecha no celeiro e, no momento em que Gon ia saindo pela entrada, puxou o gatilho.",
          "Um estrondo ecoou e Gon tombou ali mesmo no chão. Ao correr para ver, Hyōjū avistou a pilha arrumadinha de castanhas no canto da entrada e perdeu o fôlego. “Gon… então era você? Era você quem sempre trazia as castanhas?” De olhos fechados e já sem forças, Gon fez um pequeno sinal afirmativo com a cabeça. Do cano da espingarda que escorregou das mãos de Hyōjū, um fio fino de fumaça azul ainda subia no ar.",
        ],
        glossaryMeanings: [
          "obra; feito; ação de alguém",
          "entrada de chão batido (em casas tradicionais)",
          "espingarda de mecha (antiga)",
          "gatilho",
          "perder o fôlego; arfar de espanto",
          "assentir com a cabeça; concordar",
        ],
      },
    ],
  },

  "jp-classic-chuumon": {
    portugueseTitle: "O Restaurante de Muitos Pedidos",
    blurb:
      "O conto bem-humorado e sinistro de Kenji Miyazawa (1924), sobre dois caçadores arrogantes da cidade que encontram um misterioso restaurante ocidental no fundo das montanhas.",
    chapters: [
      {
        subtitle: "Capítulo 1 · O restaurante ocidental no fundo da montanha",
        paragraphTranslations: [
          "Dois jovens cavalheiros, trajando vistosas roupas de caça à moda inglesa, carregando espingardas brilhantes nos ombros e conduzindo dois cães do tamanho de ursos-polares, embrenharam-se nas montanhas para caçar. “Sinceramente, estas montanhas são um absurdo — não aparece nem um passarinho, nem um bicho sequer!”, riam os dois, aborrecidos.",
          "Só que, além de se perderem do caçador que lhes servia de guia e errarem a trilha, até os dois cães ficaram tontos de repente e caíram no chão. O vento uivava forte, o capim farfalhava e as folhas das árvores tremulavam. Mortos de fome e tremendo de frio, os dois queriam voltar, mas não faziam ideia do caminho.",
          "Nesse instante, ao olharem para trás por acaso, avistaram uma bela casa em estilo ocidental bem ali. Na entrada pendia uma placa onde se lia: “Restaurante Ocidental · Casa do Gato-do-Mato”. “Que maravilha! Vamos comer alguma coisa aqui”, disseram os dois, animados, subindo a escadaria de pedra.",
          "Na porta de vidro estava escrito em letras douradas: “Por favor, entre quem quiser. Não faça cerimônia alguma.” E, do lado de dentro da porta, lia-se ainda: “Em especial, hóspedes rechonchudos e jovens são muitíssimo bem-vindos.” Cheios de bom humor, os dois cavalheiros entraram.",
        ],
        glossaryMeanings: [
          "cavalheiro; senhor",
          "fundo das montanhas; região montanhosa isolada",
          "perder-se de alguém; desgarrar-se",
          "construção em estilo ocidental",
          "cerimônia; acanhamento; hesitação",
          "de ótimo humor; radiante",
        ],
      },
      {
        subtitle: "Capítulo 2 · Os pedidos estranhos nas portas",
        paragraphTranslations: [
          "Seguindo pelo corredor, encontraram outra porta com o seguinte aviso: “Este estabelecimento é um restaurante de muitos pedidos; por favor, esteja ciente disso.” “Com certeza é um restaurante famoso e movimentado demais”, comentaram os dois, impressionados, enquanto abriam a porta.",
          "A partir da porta seguinte, porém, começaram a surgir exigências cada vez mais esquisitas. Mandavam pentear os cabelos e limpar a lama das botas, deixar as espingardas e munições de lado, tirar chapéu, sobretudo e sapatos — e até colocar sobre uma prateleira todos os objetos de metal, incluindo óculos e carteiras.",
          "Na sala seguinte, foram instruídos a passar bastante creme de um pote no rosto, nas mãos e nos pés; na outra, a borrifar perfume de um frasco sobre a cabeça. Só que o perfume tinha um cheiro fortíssimo de vinagre. “Tem alguma coisa meio esquisita aqui”, murmuraram os dois, inclinando a cabeça.",
          "Diante da última porta havia um grande pote de sal e um aviso final: “Estes são todos os nossos pedidos. Esfregue bem o sal deste pote pelo corpo inteiro.” Na mesma hora, o sangue fugiu do rosto dos dois. “Ei! ‘Muitos pedidos’ quer dizer que o restaurante é quem dá ordens aos clientes! Somos nós que vamos ser cozinhados e devorados!”",
        ],
        glossaryMeanings: [
          "estar ciente; consentir; aceitar",
          "prosperar; ter muito movimento (comércio)",
          "estranho; esquisito; bizarro",
          "sobretudo; casaco comprido",
          "pote; jarro",
          "ficar pálido de choque; gelar o sangue",
        ],
      },
      {
        subtitle: "Capítulo 3 · Olhos azuis atrás da fechadura",
        paragraphTranslations: [
          "Tremendo dos pés à cabeça, os dois se jogaram desesperados contra a porta de trás. Mas ela não cedeu nem um milímetro. Pior ainda: pelos dois buracos de fechadura da porta à frente, olhos azuis reluzentes giravam, espiando diretamente para eles.",
          "Do outro lado da porta vinham sussurros abafados: “Ora, parece que os clientes já perceberam.” “Eles não vão esfregar o sal?” “E o chefe já deixou os pratos todos alinhados esperando!” Tomados de pavor, os rostos dos dois cavalheiros encolheram e se amassaram como papel amarrotado, e eles desataram a chorar alto.",
          "Nesse exato instante, ecoou às suas costas um latido feroz — “Au, au, grrr!” — e os dois cães enormes como ursos-polares, que antes haviam caído, arrombaram a porta dos fundos e saltaram para dentro. Assim que os cães avançaram com fúria para a sala atrás das fechaduras, a casa inteira se desfez num piscar de olhos como fumaça.",
          "Quando deram por si, estavam de pé, tremendo no meio do capim gelado da montanha, com os casacos, botas e espingardas espalhados pelos galhos e raízes ao redor. Logo o guia apareceu, deu-lhes bolinhos de arroz e os ajudou a voltar para Tóquio — mas os rostos amassados feito papel dos dois nunca mais voltaram ao normal, nem depois de muito banho quente.",
        ],
        glossaryMeanings: [
          "não ceder nem um milímetro; não se mexer nada",
          "buraco de fechadura",
          "chefe; patrão; líder",
          "papel amassado; lixo de papel",
          "arrombar; romper com força",
          "desaparecer sem deixar vestígio; sumir",
        ],
      },
    ],
  },

  "jp-classic-toshishun": {
    portugueseTitle: "Toshishun",
    blurb:
      "A célebre fábula filosófica de Ryūnosuke Akutagawa (1920), sobre um jovem desiludido da capital Tang que busca tornar-se imortal — até redescobrir o valor de um coração humano.",
    chapters: [
      {
        subtitle: "Capítulo 1 · O crepúsculo em Luoyang e Tekkanshi",
        paragraphTranslations: [
          "Num fim de tarde de primavera, sob o Portão Oeste de Luoyang, a capital da dinastia Tang, um jovem chamado Toshishun olhava distraidamente para o céu. Filho de um homem riquíssimo no passado, ele havia esbanjado toda a fortuna e agora não tinha sequer um lugar onde dormir naquela noite.",
          "Foi então que apareceu um ancião caolho e lhe disse: “Esta noite, sob a luz da lua, cave exatamente no ponto onde cair a cabeça da sua sombra.” Obedecendo ao conselho, ele cavou a terra e encontrou nada menos que uma carroça inteira de ouro. De volta à condição de milionário da noite para o dia, viu os antigos conhecidos que o desprezavam mudarem de atitude num instante e correrem para bajulá-lo.",
          "Contudo, levando uma vida de luxos, em três anos o ouro chegou ao fim, e toda a gente que o cercava se dispersou como filhotes de aranha. O ancião lhe concedeu ouro uma segunda vez, mas, no fim, a mesma história se repetiu exatamente igual.",
          "Quando se reencontraram pela terceira vez sob o Portão Oeste, Toshishun balançou a cabeça em silêncio. “Não quero mais dinheiro. Fiquei completamente enojado da frieza e da ingratidão dos seres humanos. Por favor, aceite-me como discípulo e ensine-me a arte de me tornar um imortal.” O velho, que se apresentou como Tekkanshi, assentiu gravemente e decidiu levá-lo até o Monte Emei.",
        ],
        glossaryMeanings: [
          "gastar tudo; esbanjar até o fim",
          "mudar radicalmente de atitude (virar a casaca)",
          "chegar ao fim; secar; esgotar-se",
          "frieza; insensibilidade; ingratidão",
          "perder toda a paciência; encher-se de desgosto",
          "imortal taoista; sábio eremita da montanha",
        ],
      },
      {
        subtitle: "Capítulo 2 · A provação no Monte Emei",
        paragraphTranslations: [
          "Montados num único cajado de bambu, os dois atravessaram as nuvens e pousaram sobre um penhasco íngreme do Monte Emei. “Enquanto eu subo aos céus, permaneça sentado sobre esta rocha. Aconteça o que acontecer, jamais profira uma única palavra”, advertiu Tekkanshi antes de desaparecer.",
          "Assim que caiu a noite, visões pavorosas assaltaram Toshishun uma após a outra. Um tigre gigantesco e uma serpente branca arreganhavam as presas diante dele, raios partiam a pedra a seus pés vindos do céu escuro, e um guerreiro celestial de armadura dourada encostava a lança em seu peito para intimidá-lo. Ainda assim, ele cerrou firmemente os lábios e não moveu um único músculo.",
          "Por fim, sua alma foi arrastada para o inferno tenebroso e levada diante do Grande Rei Enma, no salão do julgamento. “Por que te recusas a falar? Se não responderes, sofrerás tormentos terríveis!”, trovejou a voz do soberano. Mesmo arremessado sobre a montanha de espadas e queimado em chamas furiosas, Toshishun manteve o silêncio absoluto.",
          "Sem saber o que fazer diante de tamanha obstinação, o Rei Enma deixou escapar um sorriso gelado. “Pois bem: tragam aqui o pai e a mãe dele.” No exato instante em que ouviu aquela ordem, o coração de Toshishun, até então duro como ferro, estremeceu violentamente pela primeira vez.",
        ],
        glossaryMeanings: [
          "penhasco íngreme; precipício",
          "ilusão; miragem; visão fantasmagórica",
          "não mover um músculo; permanecer imóvel",
          "Rei Enma (juiz do submundo)",
          "tormento; tortura; suplício",
          "vacilar; abalar-se; estremecer",
        ],
      },
      {
        subtitle: "Capítulo 3 · Apenas uma palavra: “Mãe!”",
        paragraphTranslations: [
          "O que os demônios trouxeram arrastando foram dois cavalos esquálidos, só pele e osso. Mas aqueles rostos desamparados guardavam, sem sombra de dúvida, as feições de seus falecidos pais. Erguendo chicotes de ferro, os demônios começaram a açoitar os dois animais sem piedade.",
          "Toshishun fechou os olhos com força tentando resistir. Foi quando a égua caída no chão, coberta de sangue — que era sua mãe — falou-lhe num fio de voz: “Não se preocupe conosco, meu filho. Não importa o que aconteça com a gente; se isso vai te fazer feliz, continue calado.”",
          "No segundo em que ouviu aquelas palavras tão ternas, a proibição de Tekkanshi sumiu por completo da sua mente. Com os olhos transbordando de lágrimas, Toshishun correu até ela, abraçou o pescoço da mãe e gritou com toda a força da alma: “Mãe!” No mesmo instante, tudo se dissipou como névoa, e ele deu por si novamente de pé sob o Portão Oeste de Luoyang, naquela tarde de primavera.",
          "Parado ao seu lado, Tekkanshi sorriu de leve: “Se você tivesse ficado em silêncio até o fim, eu pretendia tirar a sua vida ali mesmo. Pelo visto, não conseguiu virar imortal.” Com o rosto sereno, Toshishun respondeu: “Sim. Mas já não faço questão de ser imortal. Seja o que for que eu me torne, daqui em diante quero viver com honestidade, como um ser humano de verdade.” Assentindo com satisfação, o sábio lhe presenteou uma casinha e um pomar de pessegueiros ao pé do Monte Tai.",
        ],
        glossaryMeanings: [
          "feições; vestígio; lembrança do rosto de alguém",
          "sem piedade; implacavelmente",
          "advertência; mandamento; proibição",
          "ao lado; junto a",
          "humano; digno de um ser humano",
          "pé da montanha; sopé",
        ],
      },
    ],
  },

  "jp-classic-akai-rousoku": {
    portugueseTitle: "As Velas Vermelhas e a Sereia",
    blurb:
      "O conto poético e melancólico de Mimei Ogawa (1921), sobre uma menina sereia criada por um casal de fabricantes de velas à beira do mar do norte e as velas carmesim deixadas numa noite de tempestade.",
    chapters: [
      {
        subtitle: "Capítulo 1 · A criança confiada pelo mar do norte",
        paragraphTranslations: [
          "Nas águas frias do mar do norte vivia uma sereia solitária. À noite, ela subia numa rocha para observar as luzes acolhedoras que brilhavam na cidade distante, acreditando com sinceridade que os seres humanos deviam ter um coração muito mais bondoso do que os peixes e os animais.",
          "Logo chegou a hora de a sereia dar à luz. Pensando que seria cruel demais criar a filha nas profundezas escuras e geladas do oceano, a mãe desejou a felicidade da recém-nascida, deixou-a delicadamente perto de um santuário à beira-mar e retornou às águas.",
          "Aos pés daquele santuário vivia um casal de idosos bondosos que ganhava a vida fazendo velas todos os dias com paciência. Certa noite chuvosa, voltando das orações, a senhora ouviu um choro de bebê, encontrou a menina encantadora e a pegou no colo.",
          "Ao levá-la para casa, perceberam que da cintura para cima ela era uma criança humana de beleza translúcida, mas da cintura para baixo possuía uma cauda de peixe. Mesmo assim, o casal, que nunca tivera filhos, alegrou-se dizendo tratar-se de uma dádiva dos deuses e passou a criá-la com todo carinho, longe dos olhares curiosos.",
        ],
        glossaryMeanings: [
          "sereia",
          "vela",
          "visita a um santuário ou templo para rezar",
          "translúcido; transparente; límpido",
          "dádiva divina; bênção",
          "chamar atenção; ficar à vista de outras pessoas",
        ],
      },
      {
        subtitle: "Capítulo 2 · Tinta vermelha e velas milagrosas",
        paragraphTranslations: [
          "A filha da sereia cresceu e tornou-se uma jovem quieta e belíssima de olhos escuros. Embora não pudesse sair de casa, queria ajudar os pais adotivos e todos os dias pintava com capricho peixes, conchas e algas em tinta vermelha nas velas brancas.",
          "Por um mistério curioso, logo se espalhou a fama de que, se os marinheiros oferecessem uma daquelas velas de desenho vermelho no santuário e guardassem o toquinho restante como amuleto, o navio jamais afundaria, mesmo sob a pior tempestade. Navegantes de portos distantes vinham comprá-las, e a casa outrora pobre do casal enriqueceu depressa.",
          "Contudo, enquanto movia o pincel até tarde da noite, a jovem às vezes parava para escutar o som longínquo das ondas e suspirava. Certo dia, um mercador ambulante de espetáculos vindo das terras do sul bateu à loja e propôs: “Ouvi boatos de que vocês escondem uma sereia aqui. Pago uma fortuna se a venderem para mim.”",
          "No começo, o velho e a velha recusaram na hora; porém, diante do brilho das moedas de ouro empilhadas pelo homem, a cobiça acabou cegando os dois. Por fim, inventando para si mesmos a desculpa de que ela nem sequer era humana de verdade, selaram o acordo de vender a jovem.",
        ],
        glossaryMeanings: [
          "pais adotivos; pais de criação",
          "oferecer em oferenda (num santuário)",
          "fama; reputação; boato",
          "mercador ambulante de feiras e espetáculos",
          "ficar cego pela ganância",
          "desculpa; justificativa",
        ],
      },
      {
        subtitle: "Capítulo 3 · Chamas rubras na noite de tempestade",
        paragraphTranslations: [
          "Ao descobrir que seria vendida para o sul distante, a jovem sereia chorou e implorou: “Por favor, deixem-me ficar aqui! Prometo pintar ainda mais velas!” Mas o coração do casal já não se comovia. Na véspera da partida, chorando em silêncio, ela pintou duas ou três velas completamente de vermelho, de cima a baixo, sem desenho algum, e deixou-as ali.",
          "No dia seguinte, a moça foi trancada numa jaula de ferro, colocada no navio do mercador e levada mar adentro. Naquela mesma tarde, uma mulher desconhecida de cabelos molhados visitou a loja de velas, comprou uma das velas inteiramente vermelhas deixadas para trás e subiu em silêncio a escadaria de pedra do santuário.",
          "Mal uma chama rubra tremulou lá no alto do santuário, o mar do norte, antes calmo, cobriu-se num instante de nuvens negras como breu. Trovões terríveis e ondas gigantescas açoitaram o povoado, e o navio do mercador, que mal acabara de zarpar, foi engolido em segundos pelo mar revolto.",
          "Desde então, em toda noite em que uma vela vermelha acendia no santuário da colina, uma tempestade medonha desabava sem falta. Com o tempo, a loja de velas desapareceu, e dizem que na cidade portuária abandonada hoje ecoa solitário apenas o murmúrio gelado das ondas do mar do norte.",
        ],
        glossaryMeanings: [
          "pintar por completo; cobrir inteiramente de tinta",
          "jaula; gaiola",
          "mar aberto; alto-mar",
          "desconhecido; estranho",
          "mar revolto; águas tempestuosas",
          "extinguir-se; chegar ao fim; cessar",
        ],
      },
    ],
  },

  // =========================================================================
  // JAPANESE ORIGINAL MINI-BOOKS (2 Multi-Genre Stories, 4 chapters each)
  // =========================================================================
  "jp-orig-komorebi-inn": {
    portugueseTitle: "A Chave Secreta da Pousada Komorebi",
    blurb:
      "Em uma acolhedora pousada de águas termais num vale de cedros, uma chave de latão esquecida com o número “304” leva Haruka a um caderno de esboços de quarenta anos atrás — e a uma hóspede que enfim volta para casa.",
    chapters: [
      {
        subtitle: "Capítulo 1 · O dia em que a chave antiga apareceu",
        paragraphTranslations: [
          "Num vale entre as montanhas de Izu fica a “Pousada Komorebi”, uma pequena hospedaria de águas termais cuidada há décadas pela minha avó. Numa tarde de outubro, quando a grande árvore de ginkgo do jardim começava a ficar dourada, eu ajudava a arrumar o depósito tradicional antes da temporada das folhas de outono.",
          "Ao afastar uma caixa de almofadas antigas, uma pequena chave de latão rolou lá do fundo da prateleira. Tinha uma fita verde desbotada amarrada, e na plaquinha de madeira lia-se em letra caprichada: “304 · Akari”.",
          "Inclinei a cabeça, intrigada. Os quartos da Pousada Komorebi só iam até o quarto 303, no terceiro andar. Em toda a minha vida, eu jamais tinha visto um quarto com o número 304.",
          "Quando mostrei a chave para a minha avó, que preparava chá na sala, seus olhos se apertaram num sorriso nostálgico. “Ora, estava guardada lá todo esse tempo… Essa letra é do seu falecido avô.” Dizendo isso, ela trouxe um antigo livro de registros de hóspedes.",
        ],
        glossaryMeanings: [
          "vale entre montanhas; região serrana",
          "depósito tradicional (de paredes grossas)",
          "latão",
          "quarto de hóspedes",
          "livro de registro de hóspedes de pousada",
        ],
      },
      {
        subtitle: "Capítulo 2 · O número sumido do livro de registros",
        paragraphTranslations: [
          "Tirando a poeira e abrindo um livro de registros de quarenta anos atrás, encontrei o mesmo nome anotado nas páginas de outono por três anos seguidos: “Akari Shiraishi · Pintora · Quarto 304”. E, em todas as vezes, ela havia se hospedado durante uma semana no final de outubro.",
          "“Vó, onde ficava esse Quarto 304?”, perguntei. Ela apontou para o bambuzal atrás do banho termal ao ar livre. “Antigamente, havia um pequeno pavilhão de cedro logo atrás daquelas árvores. O seu avô gostava de brincar e chamava o anexo de ‘304’.”",
          "Akari era uma jovem pintora recém-formada em belas-artes que se hospedava naquele anexo todos os outonos para pintar em aquarela o jardim de ginkgo e o vapor subindo das fontes termais. No quarto outono, porém, um tufão forte danificou a trilha e o pavilhão acabou ficando fechado.",
          "“Pensando bem, no último ano, antes de viajar para estudar fora, tenho a impressão de que a Akari pediu para guardarmos uma coisa preciosa para ela”, comentou minha avó. Ao ouvir aquilo, meu coração se encheu de empolgação. “Vó, posso ir abrir o anexo para dar uma olhada?”",
        ],
        glossaryMeanings: [
          "banho termal ao ar livre (rotenburo)",
          "anexo separado; pavilhão de jardim",
          "vapor; fumaça de água quente",
          "aquarela",
          "guardar em confiança; ficar responsável por algo",
        ],
      },
      {
        subtitle: "Capítulo 3 · Atrás da porta treliçada do pavilhão",
        paragraphTranslations: [
          "Na manhã seguinte, varrendo as folhas secas das pedras cobertas de musgo, caminhei fundo no bambuzal. Entre os galhos das árvores, revelou-se discretamente um pequeno pavilhão encantador com janela redonda.",
          "Quando encaixei a chave de latão na fechadura antiga e girei devagar, ouviu-se um estalo suave e agradável. Ao deslizar a porta treliçada de madeira, um perfume fresco de cedro, vivo mesmo depois de tantos anos, envolveu o ar.",
          "Abrindo uma pequena caixa de madeira de paulônia pousada no canto do tatame, encontrei um caderno de esboços encorpado e uma carta. Ao virar as páginas, surgiram desenhos em cores vivas e intactas do jardim da Pousada Komorebi banhado de sol suave e dos sorrisos jovens dos meus avós.",
          "Na carta que acompanhava o caderno estava escrito: “A origem das minhas pinturas será sempre a luz acolhedora desta pousada. Até o dia em que eu voltar já realizada como pintora, por favor, deixem este caderno descansar aqui no Quarto 304.” Sem dizer nada, abracei a caixa contra o peito.",
        ],
        glossaryMeanings: [
          "pedras de caminho no jardim",
          "fechadura",
          "porta deslizante com treliça de madeira",
          "madeira de paulônia (kiri)",
          "origem; ponto de partida",
        ],
      },
      {
        subtitle: "Capítulo 4 · O retorno quarenta anos depois",
        paragraphTranslations: [
          "Justamente naquele fim de semana, uma senhora elegante usando um lenço verde fez check-in sozinha. No segundo em que li o nome “Akari Shiraishi” escrito no livro de registros, deixei escapar um “Ah!” sem querer.",
          "Depois do jantar, enquanto Akari descansava no saguão, minha avó e eu colocamos delicadamente diante dela a caixa de paulônia e a chave de latão. “Seja muito bem-vinda de volta, dona Akari. Aqui está o que a senhora deixou guardado no Quarto 304.”",
          "Akari arregalou os olhos e abriu o caderno de esboços com os dedos trêmulos. “Nossa… vocês guardaram com tanto carinho durante quarenta anos.” Enxugando as lágrimas que brilhavam no canto dos olhos, ela segurou com firmeza as mãos da minha avó.",
          "Na manhã seguinte, Akari sentou-se no banco do jardim e pintou uma nova aquarela da pousada banhada pelos raios de sol filtrados entre as folhas de ginkgo. Hoje, esse quadro enfeita nossa entrada e recebe com carinho cada novo hóspede todos os dias.",
        ],
        glossaryMeanings: [
          "elegante; refinado; distinto",
          "objeto deixado sob guarda",
          "canto do olho",
          "luz do sol filtrada entre as folhas (komorebi)",
          "pintura em aquarela",
        ],
      },
    ],
  },

  "jp-orig-sky-post": {
    portugueseTitle: "O Carteiro Acima das Nuvens",
    blurb:
      "Todo entardecer, quando o céu fica alaranjado, o jovem carteiro Sora pedala sua bicicleta azul voadora até as nuvens para entregar cartas que as pessoas só escreveram no coração.",
    chapters: [
      {
        subtitle: "Capítulo 1 · A bicicleta azul que voa para o céu",
        paragraphTranslations: [
          "Numa cidadezinha tranquila com vista para o mar mora um jovem carteiro chamado Sora. Durante o dia, ele anda numa bicicleta comum entregando cartões-postais e encomendas de casa em casa. Ouvir o chamado alegre de Sora — “Olá, chegou correspondência!” — é sempre uma alegria para os moradores.",
          "Mas, quando chega o fim da tarde e o céu se tinge de laranja, começa o segundo trabalho de Sora. Ele pedala até a pracinha no alto da colina e toca — trim-trim — a campainha prateada da sua velha bicicleta azul.",
          "Então, de um jeito mágico, as rodas da bicicleta descolam de leve do chão e sobem suavemente rumo ao céu. A brisa acaricia seu rosto e, quando olha para baixo, as luzes da cidade cintilam feito estrelinhas.",
          "Ao pousar sobre uma nuvem branca e fofinha, surge diante dele uma pequena agência de telhado vermelho. A placa diz “Correio Acima das Nuvens” e, nesta noite como em todas as outras, uma lâmpada acolhedora brilha lá dentro.",
        ],
        glossaryMeanings: [
          "encomenda; pacotinho",
          "tingir-se; ganhar cor",
          "roda",
          "chão; superfície da terra",
          "agência dos correios",
        ],
      },
      {
        subtitle: "Capítulo 2 · A caixa das cartas que não chegaram",
        paragraphTranslations: [
          "Quando Sora abriu a porta dos correios, foi recebido pelo senhor coruja, o chefe da agência, com seus óculos redondos. “Boa noite, Sora! Hoje também se juntaram muitas cartas por aqui.”",
          "As cartas que chegam a esse correio são aquelas que as pessoas escreveram apenas dentro do coração. Um “obrigado” que a timidez impediu de dizer, um “desculpa” depois de uma briga ou um “como você está?” para um amigo distante vêm todos flutuando até ali na brisa noturna.",
          "Olhando para dentro da caixa de madeira, Sora viu um envelope amarelo que emitia um brilho suave e quentinho. O chefe pegou o envelope nas mãos e disse: “Parece que esta aqui precisa ser entregue depressa.”",
          "A remetente era uma menininha chamada Mei, que tinha se mudado para uma cidade distante no mês passado. O destinatário era Yūto, seu melhor amigo na cidade antiga. Sora guardou a carta amarela com todo cuidado dentro da bolsa.",
        ],
        glossaryMeanings: [
          "diretor; chefe da agência",
          "brisa noturna",
          "envelope",
          "remetente",
          "destinatário; endereço de destino",
        ],
      },
      {
        subtitle: "Capítulo 3 · Atravessando as nuvens de chuva",
        paragraphTranslations: [
          "Sora subiu na bicicleta azul e avançou firme pelo mar de estrelas. No meio do caminho, porém, uma nuvem de chuva enorme e escura se estendia à sua frente, e gotinhas frias começaram a bater em seu rosto.",
          "“Vou entregar o carinho da Mei de qualquer jeito!” Sora acendeu bem forte a lanterna presa no guidão e pedalou com toda a energia. Dentro da bolsa, a carta amarela também brilhava suavemente, como se estivesse torcendo por ele.",
          "Depois de um tempo, atravessou a nuvem de chuva e viu surgir à frente uma cidade linda iluminada pelo luar. Sora desceu devagar até bem perto do telhado da casa de Yūto. Pela janela do segundo andar, via-se Yūto dormindo num sono bem tranquilo.",
          "Sem fazer barulho nenhum, Sora pousou a carta amarela de mansinho no peitoril da janela. Na mesma hora, a carta virou grãozinhos de luz dourada, atravessou a cortina e chegou direitinho ao sonho de Yūto.",
        ],
        glossaryMeanings: [
          "nuvem de chuva",
          "gota (de chuva ou água)",
          "torcer por; apoiar; encorajar",
          "noite de luar",
          "peitoril; beira da janela",
        ],
      },
      {
        subtitle: "Capítulo 4 · A luz da manhã e uma resposta carinhosa",
        paragraphTranslations: [
          "Na manhã seguinte, ao acordar, Yūto se lembrou de ter tido um sonho muito quentinho. No sonho, Mei sorria para ele dizendo: “Vou me esforçar na escola nova, viu? Não vou me esquecer de você, Yūto.”",
          "Yūto correu na hora para a escrivaninha e pegou um cartão-postal em branco. Com giz de cera, desenhou um mar azul e girassóis, e escreveu em letras bem grandes: “Mei, tudo bem? Vamos brincar juntos de novo nas férias de verão!”",
          "Ao meio-dia daquele mesmo dia, quem recolheu o cartão-postal de Yūto na caixa vermelha dos correios foi, claro, o próprio Sora. Ao ver o desenho todo colorido de giz de cera, Sora ficou radiante e abriu um sorriso espontâneo.",
          "As palavras pensadas de todo coração atravessam o céu e sempre encontram quem precisam alcançar. Tocando — trim-trim — a campainha da bicicleta azul, Sora saiu pedalando outra vez pela cidade ensolarada.",
        ],
        glossaryMeanings: [
          "acordar; despertar",
          "cartão-postal",
          "colorido; de várias cores",
          "colocar o coração em; fazer com todo carinho",
          "sair correndo; partir pedalando",
        ],
      },
    ],
  },

  // =========================================================================
  // JAPANESE ORIGINAL SHORT READS (6 Multi-Genre Pieces, 1 chapter each)
  // =========================================================================
  "jp-short-cat-stationmaster": {
    portugueseTitle: "A Gata Chefe de Estação da Pequena Ferrovia",
    blurb:
      "Em uma pacata estação de trem nas montanhas, uma gata tricolor de quepe azul-marinho recebe os passageiros e devolve sorrisos a uma pequena linha interiorana.",
    chapters: [
      {
        subtitle: "A Gata Chefe de Estação da Pequena Ferrovia",
        paragraphTranslations: [
          "Numa linha ferroviária local que serpenteia devagar pelas montanhas existe uma pequena estação de madeira chamada Momijidani. A figura mais querida da estação é a chefe de estação tricolor chamada “Mikan”. Todos os dias às oito da manhã, Mikan veste um pequeno quepe azul-marinho e se senta ao lado da catraca.",
          "Quando os estudantes do ensino médio e os trabalhadores passam dizendo “Bom dia, chefe Mikan!”, ela responde com um “miau” bem mansinho. Mesmo nas manhãs frias de inverno, basta olhar para as costas redondinhas de Mikan para todo mundo abrir um sorriso sem perceber.",
          "Até alguns anos atrás, pouquíssima gente usava aquela estação, e o lugar parecia bem vazio. Mas, desde que a senhora da lojinha da estação acolheu Mikan — que antes era uma gatinha perdida — e ela foi nomeada oficialmente chefe de estação, aumentou muito o número de visitantes que vêm de longe de trem nos fins de semana só para conhecê-la.",
          "Depois do almoço, Mikan tira um cochilo gostoso num banco batido de sol. Basta ouvir o barulhinho — taca-taca — do trem chegando para ela arregalar os olhos na hora e observar a plataforma. Hoje também, graças à gata chefe de estação, o tempo corre mais quentinho naquela pequena estação.",
        ],
        glossaryMeanings: [
          "construção de madeira",
          "gato tricolor",
          "catraca; portão de bilhetes",
          "lojinha; quiosque de estação",
          "lugar ensolarado; cantinho de sol",
        ],
      },
    ],
  },

  "jp-short-kyoto-books": {
    portugueseTitle: "A Carta Encontrada no Sebo",
    blurb:
      "Dentro de um livro antigo de crônicas comprado em Kyoto, uma folha seca de bordo e um bilhete de trinta anos atrás revelam uma ligação inesperada bem no balcão.",
    chapters: [
      {
        subtitle: "A Carta Encontrada no Sebo",
        paragraphTranslations: [
          "Numa tarde de outono em que passeava por Demachiyanagi, em Kyoto, entrei em um sebo com uma placa antiga de madeira. Em meio ao cheiro tranquilo de papel envelhecido e tinta, comprei uma coletânea de ensaios de lombada levemente desbotada pelo sol e a levei para casa.",
          "Enquanto folheava o livro no meu quarto, deslizaram da página oitenta e quatro uma folha seca de bordo e uma folha de papel de carta dobrada. Trazia uma data de trinta anos atrás, escrita em tinta azul de caneta-tinteiro: “O livro que você me emprestou era ótimo! Mesmo depois de formados, vamos conversar de novo algum dia no encontro dos rios no Kamo. — Kenta.”",
          "Olhando bem para a contracapa interna do livro, notei as iniciais “S.M.” anotadas bem de leve a lápis. Curiosa, voltei ao sebo na semana seguinte e mostrei com cuidado a carta ao dono de cabelos brancos e expressão bondosa.",
          "No instante em que leu o bilhete, o livreiro tirou os óculos surpreso e deu uma risada serena. “Este livro era meu — emprestei ao meu melhor amigo na época da faculdade. Ele foi transferido de repente e perdemos contato, mas, depois de tantas voltas, o livro acabou voltando para a minha loja.” Lá fora, na janela, o vento de outono carregava justamente mais folhas de bordo.",
        ],
        glossaryMeanings: [
          "lombada (de um livro)",
          "coletânea de ensaios ou crônicas",
          "papel de carta",
          "dono da loja; proprietário",
          "interromper-se; perder contato",
          "depois de dar muitas voltas; fechando o ciclo",
        ],
      },
    ],
  },

  "jp-short-matcha-craft": {
    portugueseTitle: "Manhã nos Campos de Chá de Uji",
    blurb:
      "Entre na névoa de uma madrugada de maio em Uji, Kyoto, onde folhas de chá cultivadas à sombra são colhidas à mão e moídas devagar em moinhos de pedra até virar matcha verde-esmeralda.",
    chapters: [
      {
        subtitle: "Manhã nos Campos de Chá de Uji",
        paragraphTranslations: [
          "Nas primeiras horas de maio, a névoa branca que sobe do rio Uji envolve suavemente os campos de chá pelas colinas onduladas de Kyoto. Essa umidade delicada e a diferença de temperatura entre o dia e a noite são justamente a dádiva natural que cultiva o chá de Uji, macio e intensamente aromático.",
          "As folhas destinadas ao matcha são protegidas da luz direta do sol por duas ou três semanas antes da colheita, sob esteiras de junco ou coberturas escuras. Dizem que, ao suavizar a luz solar, reduz-se o amargor e surgem um umami profundo e um verde vivo inconfundível.",
          "Quando começa a colheita, os artesãos colhem com a ponta dos dedos, folha por folha e em ritmo constante, cuidando para não machucar os brotos novos. As folhas colhidas são cozidas no vapor imediatamente, secas e separadas com esmero de talos e nervuras.",
          "Por fim, ao serem moídas lentamente nos tradicionais moinhos de pedra, nasce enfim o matcha de textura finíssima — em uma hora, um moinho produz apenas algumas dezenas de gramas. Por trás do perfume fresco que sobe de uma tigela de chá vivem em silêncio a névoa da manhã e o cuidado paciente das mãos humanas.",
        ],
        glossaryMeanings: [
          "névoa de rio",
          "bloquear; proteger da luz; sombrear",
          "adstringência; amargor suave",
          "broto novo; folha tenra",
          "moinho de pedra",
          "tempo e dedicação cuidadosa; trabalho artesanal",
        ],
      },
    ],
  },

  "jp-short-ramen-midnight": {
    portugueseTitle: "A Barraquinha de Lámen na Noite Chuvosa",
    blurb:
      "Depois de um longo dia chuvoso de trabalho, uma lanterna vermelha à beira do rio convida quem passa cansado para debaixo da lona quentinha e de uma tigela fumegante de shoyu lámen.",
    chapters: [
      {
        subtitle: "A Barraquinha de Lámen na Noite Chuvosa",
        paragraphTranslations: [
          "Numa sexta-feira à noite, quando saí da estação depois de trabalhar até tarde, caía uma chuva fria. Eu estava com fome e com o corpo inteirinho gelado. Caminhando de guarda-chuva pela rua à beira do rio, avistei adiante a luz acolhedora de uma lanterna de papel vermelha.",
          "Era uma pequena barraquinha de lámen que existe nesse bairro há muito tempo. Ao passar por baixo da cortina da entrada, fui recebida pelo aroma apetitoso de caldo de shoyu e por um vapor quentinho. “Seja bem-vinda, que trabalheira sair nessa chuva, hein?”, cumprimentou com um sorriso o senhor simpático do balcão.",
          "Pedi uma tigela de shoyu lámen. No banquinho ao lado, um universitário voltando do trabalho de meio período saboreava feliz o macarrão pelando de quente. Enquanto eu escutava a chuva batendo no toldo, logo chegou diante de mim uma tigela fumegante.",
          "Bastou o primeiro gole do caldo para o calor se espalhar devagar até o fundo do corpo. O chashu macio e a cebolinha crocante estavam uma maravilha. Quando disse “muito obrigada pela refeição” e saí da barraquinha, todo o cansaço de antes parecia muito mais leve.",
        ],
        glossaryMeanings: [
          "lanterna de papel tradicional (chōchin)",
          "barraca de comida de rua (yatai)",
          "cortina tradicional de entrada de loja (noren)",
          "pelando de quente; bem quentinho",
          "o fundo do corpo; até os ossos",
        ],
      },
    ],
  },

  "jp-short-robot-barista": {
    portugueseTitle: "Café Coado por um Robô",
    blurb:
      "Em uma cafeteria moderna de Tóquio onde um braço robótico prepara café coado com precisão milimétrica, uma tarde chuvosa desperta uma reflexão sobre técnica e calor humano.",
    chapters: [
      {
        subtitle: "Café Coado por um Robô",
        paragraphTranslations: [
          "Dias atrás, visitei uma cafeteria muito comentada no centro comercial de Tóquio. Instalado bem no meio do balcão está um braço robótico branco. Assim que o cliente escolhe num tablet o grão e o grau de torra preferidos, o robô acomoda o pó recém-moído no filtro e inicia a extração coada com movimentos suaves.",
          "Dizem que a temperatura da água, os segundos de pré-infusão e até o movimento circular delicado ao despejar a água reproduzem com exatidão os dados de baristas experientes. Ao levar à boca o primeiro gole, espalhou-se um aroma limpo, sem notas ásperas — e, para ser sincero, fiquei surpreso com o quanto estava gostoso, muito além do que eu imaginava.",
          "O curioso, porém, é que também havia dois atendentes humanos na loja, conversando sobre o tempo com clientes habituais e escolhendo a música ideal para a tarde chuvosa. Os funcionários sorriem ao explicar que, justamente por o robô cuidar da extração precisa, as pessoas ganham mais tranquilidade para se dedicar ao atendimento.",
          "À medida que a tecnologia avança, não é raro sentir receio de que as máquinas tomem o trabalho humano. Mas, saboreando aquela xícara precisa enquanto trocava algumas palavras despretensiosas com a equipe, senti que a exatidão das máquinas e o calor humano talvez não precisem competir — podem simplesmente se complementar.",
        ],
        glossaryMeanings: [
          "grau de torra (do café)",
          "experiente; habilidoso; veterano",
          "sabor áspero ou impuro; notas indesejadas",
          "extração (de café); preparo",
          "folga; tranquilidade; margem de tempo",
          "complementar-se mutuamente",
        ],
      },
    ],
  },

  "jp-short-autumn-shrine": {
    portugueseTitle: "A Escadaria de Bordo e o Sino Antigo",
    blurb:
      "Subindo uma escadaria de pedra forrada de folhas vermelhas de bordo, um viajante toca um velho sino de bronze e ouve a lenda local que guiava caminhantes antes do anoitecer.",
    chapters: [
      {
        subtitle: "A Escadaria de Bordo e o Sino Antigo",
        paragraphTranslations: [
          "Numa tarde límpida de novembro, visitei um antigo santuário na borda de um vilarejo serrano. Os cento e oito degraus de pedra que levam ao recinto estavam cobertos de folhas vermelhas de bordo caídas, formando quase um tapete macio.",
          "Quando terminei de subir, já meio sem fôlego, avistei diante do salão silencioso de orações um sino antigo de bronze, com a cor escurecida pelo tempo. Ao balançar de leve a corda de cânhamo, um “caram” surpreendentemente cristalino ecoou pelo ar fresco de outono.",
          "Um idoso sacerdote que varria folhas secas por perto sorriu e me contou: “Esse sino tem uma lenda antiga. Quando ainda não existiam postes de luz, dizem que os viajantes que se perdiam na montanha ao entardecer eram guiados pelo som límpido desse sino e conseguiam voltar sãos e salvos ao vilarejo.”",
          "Logo o céu a oeste se tingiu de vermelho-crepuscular, e uma brisa fria do fim de tarde farfalhou suavemente os galhos de bordo. No meio da descida pelos degraus de pedra, olhei para trás sem querer: banhado pelo sol poente, o velho sino reluzia em silêncio, como se velasse pelo caminho adiante.",
        ],
        glossaryMeanings: [
          "vilarejo serrano; aldeia nas montanhas",
          "recinto ou pátio de santuário/templo",
          "tapete; carpete",
          "salão de orações (de um santuário xintoísta)",
          "lenda; tradição oral passada entre gerações",
          "vermelho-garança; carmesim profundo do pôr do sol",
        ],
      },
    ],
  },
};
