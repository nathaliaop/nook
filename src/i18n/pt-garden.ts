import type { BotanicalSpeciesId, PlantStage, UiLocale } from "@/types/nook";
import {
  BOTANICAL_SPECIES,
  DAILY_EFFORT_TARGET,
  pluralizeUnit,
  STAGE_LABELS,
} from "@/lib/garden";

export const PT_STAGE_LABELS = [
  "Semente",
  "Broto",
  "Muda",
  "Folhas",
  "Botões",
  "Abrindo",
  "Em flor",
] as const;

export function getLocalizedStageLabel(stage: PlantStage, locale: UiLocale): string {
  return locale === "pt" ? PT_STAGE_LABELS[stage] : STAGE_LABELS[stage];
}

export function getLocalizedStageLabels(locale: UiLocale): readonly string[] {
  return locale === "pt" ? PT_STAGE_LABELS : STAGE_LABELS;
}

export function getPtSpeciesGender(speciesId: BotanicalSpeciesId): "f" | "m" {
  switch (speciesId) {
    case "bamboo":
    case "moss":
    case "maple":
    case "bonsai":
    case "sunflower":
    case "ginkgo":
    case "oak":
      return "m";
    default:
      return "f";
  }
}

export function getLocalizedDailyPhrase(effortPoints: number, locale: UiLocale): string {
  const ratio = effortPoints / DAILY_EFFORT_TARGET;
  if (locale === "pt") {
    if (ratio >= 1) return "Concluído hoje";
    if (ratio >= 0.75) return "Falta pouco";
    if (ratio >= 0.35) return "Crescendo bem";
    if (effortPoints > 0) return "Começando";
    return "Tranquilo hoje";
  }
  if (ratio >= 1) return "Done for today";
  if (ratio >= 0.75) return "Almost there";
  if (ratio >= 0.35) return "Growing nicely";
  if (effortPoints > 0) return "Just started";
  return "Quiet today";
}

interface PtBotanicalSpecies {
  singleName: string;
  tierNames: readonly [string, string, string, string];
  unitNoun: [singular: string, plural: string];
  facts: readonly string[];
}

export const PT_BOTANICAL_SPECIES: Record<BotanicalSpeciesId, PtBotanicalSpecies> = {
  camellia: {
    singleName: "Camélia japonesa",
    tierNames: [
      "Camélia japonesa",
      "Buquê de camélias",
      "Canteiro de camélias",
      "Jardim de camélias",
    ],
    unitNoun: ["flor", "flores"],
    facts: [
      "As flores de camélia caem inteiras do galho em vez de pétala por pétala, o que fazia samurais evitarem plantá-las por lembrar uma cabeça caindo.",
      "Cada xícara de chá verde, chá preto, oolong e matcha vem de uma prima próxima desta flor (Camellia sinensis).",
      "As camélias de inverno não esperam pelas abelhas. Elas dependem de pequenos pássaros verdes que bebem seu néctar no frio.",
      "O óleo extraído das sementes de camélia é tão puro e demora tanto a oxidar que ferreiros japoneses o usavam para proteger lâminas de aço contra ferrugem.",
      "A ilha vulcânica de Izu Oshima, ao sul de Tóquio, é coberta por mais de três milhões de camélias silvestres.",
      "A madeira da camélia é tão densa e fina que artesãos a entalhavam em pentes tradicionais, carimbos e matrizes de xilogravura.",
      "Como as camélias florescem no auge do inverno quando tudo está seco, um único botão fechado valia mais do que uma flor aberta nas salas de chá.",
      "As sementes de camélia concentram tanto óleo natural que moradores de ilhas japonesas chegavam a queimá-las como mini velas.",
    ],
  },
  bamboo: {
    singleName: "Bambu",
    tierNames: [
      "Bambu",
      "Touceira de bambu",
      "Bambuzal",
      "Grande bambuzal",
    ],
    unitNoun: ["haste", "hastes"],
    facts: [
      "Algumas espécies de bambu gigante conseguem crescer quase um metro em um único dia, rápido o bastante para quase se ver o broto subir.",
      "Botanicamente, o bambu não é uma árvore. Ele é o maior integrante da família das gramíneas, parente do trigo e do arroz.",
      "Certas espécies de bambu florescem apenas uma vez a cada 60 a 120 anos e, quando isso acontece, todas as plantas do mesmo clone florescem juntas no mundo inteiro.",
      "Thomas Edison testou mais de 6.000 materiais para o filamento da lâmpada antes de escolher bambu japonês carbonizado de Quioto, que acendeu por mais de 1.200 horas.",
      "O bambu passa anos formando silenciosamente uma rede de raízes subterrâneas antes de disparar até sua altura máxima em uma única primavera.",
      "O batedor tradicional de matcha é esculpido em uma única peça de bambu seco, dividida à mão em até 120 cerdas finíssimas.",
      "O bambu libera cerca de 35% mais oxigênio do que uma área equivalente de árvores comuns e se regenera pela raiz sem precisar de replantio.",
      "O som do vento atravessando o bambuzal de Arashiyama, em Quioto, faz parte da lista oficial das 100 Paisagens Sonoras do Japão.",
    ],
  },
  moss: {
    singleName: "Vaso de musgo",
    tierNames: [
      "Vaso de musgo",
      "Trio de musgo",
      "Pátio de musgo",
      "Jardim zen de musgo",
    ],
    unitNoun: ["vaso", "vasos"],
    facts: [
      "O musgo não tem raízes verdadeiras. Ele absorve névoa e água da chuva direto pelas folhinhas, por isso consegue crescer em pedra nua e telhados.",
      "Um tapete de musgo florestal chega a reter até vinte vezes seu peso seco em água, funcionando como uma pequena esponja viva.",
      "Os musgos colonizaram a terra há mais de 400 milhões de anos, muito antes de existirem dinossauros, árvores ou flores.",
      "Alguns musgos podem secar completamente por décadas e ainda voltar ao verde vivo poucos minutos depois de receber água.",
      "Na Primeira Guerra Mundial, musgo seco foi usado como curativo cirúrgico por absorver o dobro de líquido que o algodão e ser naturalmente antisséptico.",
      "O musgo não produz sementes nem flores. Em vez disso, ele dispara esporos microscópicos no ar por hastes minúsculas que funcionam como molas.",
      "O famoso Templo do Musgo, em Quioto, abriga mais de 120 variedades aveludadas sob uma única floresta sombreada.",
      "O hino nacional do Japão menciona o musgo crescendo espesso sobre os seixos como imagem de algo que dura eras.",
    ],
  },
  sakura: {
    singleName: "Cerejeira",
    tierNames: [
      "Cerejeira",
      "Ramo de cerejeira",
      "Alameda de cerejeiras",
      "Bosque de cerejeiras",
    ],
    unitNoun: ["ramo", "ramos"],
    facts: [
      "A maioria das cerejeiras do Japão são clones geneticamente idênticos de uma única árvore híbrida criada em Tóquio no século XIX, por isso cidades inteiras florescem na mesma semana.",
      "A agência meteorológica e os telejornais do Japão exibem diariamente uma previsão da floração das cerejeiras subindo de Okinawa a Hokkaido como uma frente fria.",
      "As pétalas de cerejeira são comestíveis: conservadas no sal e mergulhadas em água quente, elas se abrem em um chá rosado tradicionalmente servido em casamentos.",
      "Em 1912, Tóquio presenteou Washington, D.C. com 3.000 cerejeiras depois que um envio anterior de 2.000 árvores precisou ser queimado por causa de insetos.",
      "As cerejeiras precisam do frio do inverno para acordar direito. Sem horas suficientes de baixas temperaturas, seus botões se recusam a abrir na primavera.",
      "A moeda japonesa de 100 ienes traz um ramo de cerejeira gravado porque a floração da primavera marca o início do ano escolar e do ano fiscal.",
      "As cerejeiras ornamentais não dão as cerejas doces de mercado. Em geral, produzem frutinhas roxas minúsculas e azedas que os pássaros adoram.",
      "Quando as pétalas caídas se juntam em fitas rosadas sobre um rio, os poetas japoneses chamam a cena de jangada de flores.",
    ],
  },
  maple: {
    singleName: "Bordo japonês",
    tierNames: [
      "Bordo japonês",
      "Trio de outono",
      "Encosta de bordos",
      "Jardim de outono",
    ],
    unitNoun: ["muda", "mudas"],
    facts: [
      "Em Minoh, Osaka, as pessoas fritam folhas caídas de bordo em massa doce de tempurá depois de curtir as folhas em barris de sal por um ano inteiro para amaciá-las.",
      "As sementes do bordo japonês crescem em pares alados que giram como pequenos helicópteros, permitindo que o vento as leve para longe da sombra da árvore-mãe.",
      "Uma folha de bordo não fica vermelha apenas perdendo cor. A árvore produz ativamente pigmento vermelho no outono como protetor solar enquanto recolhe nutrientes para os galhos.",
      "Noites frias combinadas com dias bem ensolarados prendem mais açúcar dentro das folhas, criando os tons de vermelho-escarlate mais intensos.",
      "Existem mais de 1.000 variedades cultivadas de bordo japonês, com folhas que vão do verde-limão e coral até o roxo quase preto.",
      "O famoso bolinho em forma de folha de bordo de Hiroshima foi criado em 1906 para visitantes da ilha de Miyajima, inspirado no vale vermelho atrás do santuário.",
      "Um único bordo japonês pode ter várias cores ao mesmo tempo: folhas internas na sombra continuam verdes enquanto as pontas ao sol ficam vermelhas.",
      "Bordos japoneses crescem naturalmente sob árvores mais altas na floresta, por isso preferem luz filtrada em vez de sol forte de meio-dia.",
    ],
  },
  wisteria: {
    singleName: "Glicínia",
    tierNames: [
      "Glicínia",
      "Cacho de glicínia",
      "Pérgola de glicínias",
      "Túnel de glicínias",
    ],
    unitNoun: ["trepadeira", "trepadeiras"],
    facts: [
      "Os ramos da glicínia japonesa sempre se enrolam no sentido horário ao subir, enquanto a glicínia chinesa gira no sentido anti-horário.",
      "Botanicamente, a glicínia pertence à família da ervilha e do feijão. Depois que as flores roxas caem, a planta forma vagens longas e aveludadas.",
      "Quando as vagens da glicínia secam no fim do verão, elas estalam com um som audível e arremessam as sementes a metros de distância.",
      "Uma glicínia de 150 anos no Parque de Flores de Ashikaga ficou tão pesada que sua copa de 1.000 metros quadrados precisa ser sustentada por uma floresta de vigas de aço.",
      "Um único cacho de glicínia japonesa madura pode passar de um metro de comprimento, abrindo aos poucos de cima para baixo como uma cascata roxa.",
      "A glicínia exige paciência: uma trepadeira plantada por semente pode levar de 7 a 15 anos até dar sua primeira flor.",
      "Os ramos da glicínia são fortes o bastante para entortar grades metálicas de varanda ou sufocar árvores vizinhas se não forem podados.",
      "A maior glicínia já registrada no mundo, plantada na Califórnia em 1894, pesa mais de 250 toneladas e cobre mais de meio hectare.",
    ],
  },
  hydrangea: {
    singleName: "Hortênsia",
    tierNames: [
      "Hortênsia",
      "Buquê de hortênsias",
      "Cerca viva de hortênsias",
      "Caminho das hortênsias",
    ],
    unitNoun: ["haste", "hastes"],
    facts: [
      "As hortênsias funcionam como papel tornassol vivo: solo ácido libera alumínio e deixa as flores azuis, enquanto solo alcalino bloqueia o alumínio e torna a mesma planta rosa.",
      "O que parece um grande cacho de pétalas coloridas na hortênsia são, na verdade, folhas modificadas chamadas sépalas. As flores verdadeiras são pontinhos minúsculos no centro.",
      "Um mesmo arbusto de hortênsia pode dar flores azuis e rosas ao mesmo tempo se a química do solo variar ao redor das raízes.",
      "As hortênsias brancas são a única exceção: elas não têm o pigmento que reage ao alumínio, então ficam brancas em qualquer pH de solo.",
      "Folhas secas de uma variedade japonesa de hortênsia são naturalmente centenas de vezes mais doces que o açúcar e servem para preparar um chá cerimonial.",
      "Como os cachos mudam lentamente de verde-claro para azul ou rosa vivo e depois tons antigos, poetas japoneses as apelidaram de sete transformações.",
      "O nome científico da hortênsia vem do grego para vaso de água, porque suas cápsulas de sementes lembram jarrinhas redondas e a planta bebe muita água.",
      "Hortênsias das montanhas japonesas geraram uma febre botânica na Europa no século XIX depois que comerciantes holandeses levaram mudas de Nagasaki.",
    ],
  },
  bonsai: {
    singleName: "Bonsai de pinheiro",
    tierNames: [
      "Bonsai de pinheiro",
      "Trio de pinheiros",
      "Pátio de pinheiros",
      "Bosque sagrado de pinheiros",
    ],
    unitNoun: ["pinheiro", "pinheiros"],
    facts: [
      "Bonsais não são espécies anãs por genética. São árvores comuns de porte normal mantidas em miniatura com podas de raízes e galhos, e crescem gigantes se plantadas no chão.",
      "Um bonsai de pinheiro-branco plantado em 1625 sobreviveu à bomba atômica de Hiroshima a menos de três quilômetros do epicentro e segue vivo até hoje em Washington, D.C.",
      "Alguns bonsais de pinheiro japoneses passam pela mesma família há mais de 400 anos e valem mais do que uma casa.",
      "Mesmo com a árvore em miniatura, seus frutos e flores continuam de tamanho normal, então um bonsai de macieira dá uma maçã de tamanho comum.",
      "Cultivadores de bonsai enrolam fios de cobre e alumínio nos galhos por meses para moldar o tronco como pinheiros varridos pelo vento em montanhas.",
      "O bonsai vivo mais antigo conhecido no Japão é um zimbro com cerca de 1.000 anos, coletado originalmente em um penhasco selvagem.",
      "Todo palco tradicional de teatro Nô traz um único pinheiro pintado ao fundo porque as primeiras apresentações aconteciam ao ar livre diante de um pinheiro sagrado.",
      "Pinheiros mantêm suas agulhas por dois a cinco anos antes de trocá-las, por isso continuam verdes mesmo sob neve pesada.",
    ],
  },
  lavender: {
    singleName: "Lavanda francesa",
    tierNames: [
      "Lavanda francesa",
      "Buquê de lavanda",
      "Fileira de lavanda",
      "Campo da Provença",
    ],
    unitNoun: ["haste", "hastes"],
    facts: [
      "A lavanda pertence à família da hortelã, por isso seus caules são quadrados em vez de redondos quando você rola um entre os dedos.",
      "Os romanos antigos perfumavam a água do banho com lavanda com tanta frequência que seu nome vem do latim para lavar.",
      "Na França medieval, fabricantes de luvas em Grasse perfumavam couro com óleo de lavanda para disfarçar o cheiro do curtume e acabaram criando a capital mundial do perfume.",
      "A lavanda fina verdadeira da Provença só prospera nas montanhas acima de 800 metros. A maioria dos campos de cartão-postal mais baixos é de um híbrido maior chamado lavandin.",
      "A rainha Elizabeth I bebia chá de lavanda contra enxaqueca e exigia compota fresca de lavanda na mesa real todos os dias.",
      "Traças e mosquitos detestam o cheiro de lavanda, por isso armários franceses de roupa de cama guardam sachês secos há séculos.",
      "Abelhas que polinizam exclusivamente campos de lavanda na Provença produzem um mel floral claro, quase branco.",
      "Um único metro quadrado de lavanda florida alimenta dezenas de abelhas ao mesmo tempo sem disputa, porque suas florzinhas recarregam néctar o dia inteiro.",
    ],
  },
  olive: {
    singleName: "Oliveira",
    tierNames: [
      "Oliveira",
      "Trio de oliveiras",
      "Olival",
      "Pomar de oliveiras",
    ],
    unitNoun: ["árvore", "árvores"],
    facts: [
      "Azeitonas verdes e pretas não são espécies diferentes. Nascem na mesma árvore: as verdes são colhidas cedo e as pretas amadurecem mais tempo ao sol.",
      "Não dá para comer azeitona direto do pé. Azeitonas cruas são extremamente amargas até passarem por cura em salmoura, sal ou soda.",
      "Oliveiras podem viver mais de 2.000 anos, e mesmo um tronco antigo e oco continua produzindo frutos.",
      "O verso prateado das folhas da oliveira funciona como um espelho, refletindo o sol forte do Mediterrâneo para manter a árvore fresca na seca.",
      "Gregos antigos levaram a oliveira para Marselha por volta de 600 a.C., muito antes de os romanos chegarem à França.",
      "Vincent van Gogh pintou 15 telas de olivais em um único ano enquanto se recuperava em Saint-Rémy-de-Provence.",
      "O sabão de Marselha tradicional precisava conter pelo menos 72% de azeite puro por um decreto real de Luís XIV em 1688.",
      "Se um incêndio ou geada matar o tronco de uma oliveira, suas raízes profundas podem lançar novos brotos e reconstruir a árvore inteira.",
    ],
  },
  fig: {
    singleName: "Figueira",
    tierNames: [
      "Figueira",
      "Trio de figueiras",
      "Bosque de figueiras",
      "Pomar de figueiras",
    ],
    unitNoun: ["árvore", "árvores"],
    facts: [
      "O figo não é tecnicamente um fruto. É um ramo invertido cheio de centenas de florzinhas escondidas que florescem no escuro total.",
      "O rei Luís XIV era tão obcecado por figos que seu jardineiro real cultivava mais de 700 figueiras em vasos na Orangerie de Versalhes para abastecê-lo.",
      "Figos selvagens dependem de uma vespa microscópica do tamanho de uma mosquinha de fruta para polinização, embora a maioria dos figos cultivados hoje amadureça sem vespas.",
      "Muitas figueiras do sul da França dão duas colheitas totalmente diferentes por ano: uma no começo do verão em galhos antigos e outra mais doce no outono em ramos novos.",
      "As figueiras estão entre as primeiras plantas domesticadas pela humanidade, com figos fossilizados no Vale do Jordão de mais de 11.000 anos atrás.",
      "O sol quente do Mediterrâneo faz as próprias folhas da figueira liberarem um perfume verde e cremoso que inspirou todo um gênero da perfumaria francesa.",
      "A expressão francesa “meio figo, meio uva” significa sentimentos mistos e teria surgido de comerciantes misturando figos baratos em sacos de uvas-passas mais caras.",
      "Figos frescos são uma das poucas frutas que param de amadurecer no instante em que são colhidos, por isso são tão delicados para transportar.",
    ],
  },
  poppy: {
    singleName: "Papoula",
    tierNames: [
      "Papoula",
      "Ramalhete de papoulas",
      "Canteiro de papoulas",
      "Prado da Normandia",
    ],
    unitNoun: ["haste", "hastes"],
    facts: [
      "Sementes de papoula podem ficar adormecidas sob a terra por até 80 anos e brotar de repente assim que o solo é revolvido à luz do sol.",
      "As pétalas da papoula ficam tão apertadas dentro do botão que, ao abrir ao amanhecer, parecem papel de seda amassado antes de alisar ao sol.",
      "O nome francês coquelicot vem da crista vermelha do galo e ainda imita o som do seu canto.",
      "Na cidade de Nemours, ao sul de Paris, confeiteiros fazem balas vermelhas florais com pétalas de papoula silvestre desde 1850.",
      "Os botões de papoula pendem de cabeça para baixo como lanterninhas tímidas até a manhã da floração, quando o caule se endireita em poucas horas.",
      "Uma única cápsula de sementes de papoula funciona como um saleiro em miniatura, espalhando até 2.000 sementes por furinhos sempre que o vento a balança.",
      "Como as pétalas de papoula silvestre murcham quase na hora após o corte, floristas franceses raramente as vendem e dizem que pertencem ao campo aberto.",
      "O famoso quadro de papoulas de Claude Monet (1873) foi pintado perto de Argenteuil, onde elas ainda florescem nas bordas de campos recém-arados.",
    ],
  },
  grapevine: {
    singleName: "Videira",
    tierNames: [
      "Videira",
      "Parreira",
      "Fileira de vinhedo",
      "Vinhedo de encosta",
    ],
    unitNoun: ["videira", "videiras"],
    facts: [
      "Viticultores plantam roseiras na ponta de cada fileira de vinhedo como alarme antecipado: as rosas pegam fungos dias antes das videiras.",
      "Quase toda videira francesa viva hoje está enxertada em raízes americanas, que salvaram o vinho europeu depois que um pulgão de raiz devastou vinhedos na década de 1860.",
      "Videiras dão frutos melhores quando passam aperto. Encostas secas e pedregosas forçam as raízes a descer metros fundo e concentram o sabor nas uvas.",
      "No início da primavera, videiras recém-podadas gotejam seiva transparente por dias, fenômeno chamado na França de “as lágrimas da videira”.",
      "As gavinhas enroladas de uma videira sentem o toque em minutos e se prendem ao arame da parreira como molas em miniatura.",
      "São necessárias cerca de 600 a 800 uvas para fazer uma única garrafa de vinho, e uma videira saudável pode produzir por mais de 100 anos.",
      "Na Borgonha, pequenos vinhedos murados mapeados por monges medievais são hoje protegidos como Patrimônio Mundial da UNESCO.",
      "Todo outono após a colheita, as folhas da videira ficam douradas, acobreadas ou vermelhas conforme a planta produza uvas brancas ou tintas.",
    ],
  },
  sunflower: {
    singleName: "Girassol",
    tierNames: [
      "Girassol",
      "Trio de girassóis",
      "Canteiro de girassóis",
      "Campo ensolarado",
    ],
    unitNoun: ["haste", "hastes"],
    facts: [
      "Um único girassol não é só uma flor. São de 1.000 a 2.000 florzinhas individuais em espiral, e cada semente nasce da sua própria flor em miniatura.",
      "Girassóis foram plantados em Chernobyl e Fukushima porque suas raízes absorvem naturalmente isótopos radioativos de solo e água contaminados.",
      "Botões jovens de girassol acompanham o sol de leste a oeste durante o dia e voltam para o leste à noite guiados por um relógio biológico de 24 horas.",
      "Depois de abrir por completo, o girassol para de seguir o sol e fica virado para o leste para sempre, pois o calor da manhã atrai até cinco vezes mais abelhas.",
      "As espirais de sementes no miolo quase sempre seguem números de Fibonacci, como 34 espirais num sentido e 55 no outro, para caber o máximo sem desperdício de espaço.",
      "O girassol mais alto já registrado cresceu mais de 9 metros na Alemanha, mais alto do que uma casa de dois andares.",
      "Nos quadrinhos originais de Tintim em francês, o genial e distraído Professor Girassol se chama Professeur Tournesol.",
      "Os girassóis foram domesticados na América do Norte há mais de 4.000 anos e só chegaram à França no século XVI trazidos por navegadores.",
    ],
  },
  rose: {
    singleName: "Rosa",
    tierNames: [
      "Rosa",
      "Buquê de rosas",
      "Canteiro de rosas",
      "Roseiral",
    ],
    unitNoun: ["haste", "hastes"],
    facts: [
      "São necessários cerca de 350 quilos de pétalas frescas colhidas em Grasse para produzir um único quilo de essência de rosa para perfumaria.",
      "Rosas são parentes próximas de maçãs, peras, morangos e amêndoas, e seus frutos alaranjados (cinórrodos) têm mais vitamina C do que laranjas.",
      "A roseira viva mais antiga do mundo cresce no muro de uma catedral na Alemanha há mais de 1.000 anos e até rebrotou das raízes após bombardeios na Segunda Guerra.",
      "Botanicamente, rosas não têm espinhos de verdade. Aqueles ganchos afiados são acúleos presos apenas à casca do caule, por isso se soltam facilmente.",
      "Em Grasse, capital francesa do perfume, as rosas de maio são colhidas à mão ao amanhecer porque o sol do meio-dia evapora suas moléculas mais delicadas.",
      "A imperatriz Josefina montou um dos primeiros grandes roseirais no Château de Malmaison, e navios até recebiam salvo-conduto em bloqueios navais para lhe trazer rosas raras.",
      "Em 1998, uma rosa em miniatura foi levada ao espaço no ônibus espacial Discovery para testar se a gravidade zero mudaria seu aroma. E mudou.",
      "Ainda não existe rosa verdadeiramente azul na natureza porque a espécie não tem o gene para pigmento azul, então toda rosa azul é tingida ou lilás clara.",
    ],
  },
  mimosa: {
    singleName: "Mimosa",
    tierNames: [
      "Mimosa",
      "Ramos de mimosa",
      "Bosque dourado de mimosa",
      "Colina de mimosas",
    ],
    unitNoun: ["ramo", "ramos"],
    facts: [
      "Cada pompom amarelo fofinho da mimosa não é feito de pétalas. É uma esferinha com dezenas de estames dourados reunidos.",
      "A mimosa que cobre a Riviera Francesa não é nativa da França. Aristocratas britânicos a trouxeram da Austrália no século XIX e ela se adaptou tanto ao inverno ameno que se espalhou.",
      "Todo inverno, de janeiro a março, uma estrada litorânea de 130 km na Riviera fica amarela e recebe o nome oficial de Route du Mimosa.",
      "O drinque de brunch mimosa foi inventado no Ritz Paris em 1925 e recebeu o nome desta flor porque sua cor dourada e borbulhante lembrava a floração de inverno.",
      "A mimosa é na verdade uma espécie de acácia, parente das árvores de copa achatada que girafas comem na savana africana.",
      "Floristas da Côte d’Azur acordam os ramos cortados em salas mornas e úmidas para que todos os pompons amarelos se abram ao mesmo tempo antes do envio.",
      "As folhas da mimosa se dobram levemente à noite para economizar umidade, um movimento de sono comum a muitas plantas da família das acácias.",
      "Na França, um buquê de mimosa é apelidado de “o sol de inverno” por explodir em dourado nas semanas mais cinzentas de fevereiro.",
    ],
  },
  ginkgo: {
    singleName: "Ginkgo",
    tierNames: [
      "Ginkgo",
      "Ramo de ginkgo",
      "Bosque de ginkgos dourados",
      "Alameda de ginkgos",
    ],
    unitNoun: ["folha", "folhas"],
    facts: [
      "O ginkgo é um fóssil vivo cujas folhas em formato de leque permaneceram quase idênticas por mais de 200 milhões de anos, sobrevivendo até aos dinossauros.",
      "A famosa alameda de Meiji Jingu Gaien, em Tóquio, vira um túnel dourado todo mês de novembro quando os ginkgos soltam suas folhas.",
      "Uma única árvore de ginkgo pode viver mais de mil anos, e vários ginkgos antigos em templos japoneses são protegidos como monumentos naturais.",
      "A folha de ginkgo (ichou) é o símbolo oficial de Tóquio, escolhida por representar resiliência, longevidade e equilíbrio.",
      "Os ginkgos resistem de forma impressionante à poluição, pragas e fogo. Seis árvores sobreviveram em Hiroshima e brotam até hoje toda primavera.",
      "No outono, o ginkgo costuma derrubar quase todas as suas folhas douradas em apenas uma ou duas manhãs frias, cobrindo o chão de ouro.",
      "Diferente da maioria das árvores modernas, as nervuras da folha de ginkgo se dividem em pares sem formar rede, uma herança das samambaias antigas.",
      "As sementes assadas de ginkgo (ginnan) são uma iguaria clássica de outono no Japão, servidas com sal leve ou dentro do chawanmushi.",
    ],
  },
  oak: {
    singleName: "Carvalho",
    tierNames: [
      "Carvalho",
      "Carvalho jovem",
      "Bosque de carvalhos",
      "Floresta de carvalhos",
    ],
    unitNoun: ["árvore", "árvores"],
    facts: [
      "Florestas francesas de carvalho como Tronçais e Fontainebleau são cuidadas desde o século XVII, originalmente plantadas para marcenaria e tanoaria.",
      "Um único carvalho maduro pode produzir milhares de bolotas em anos fartos e abrigar centenas de espécies de aves, insetos e fungos.",
      "O rei Luís IX da França ficou famoso por ouvir o povo à sombra de um grande carvalho na floresta de Vincennes, tornando a árvore símbolo de sabedoria.",
      "Os barris de carvalho francês (fûts de chêne) são valorizados no mundo inteiro porque seu crescimento lento cria fibras finas que arredondam o vinho.",
      "A raiz principal do carvalho desce fundo na terra antes que a copa se abra, firmando a árvore contra séculos de tempestades.",
      "O antigo Chêne d’Allouville, na Normandia, tem mais de 800 anos estimados e abriga até duas pequenas capelas dentro do tronco oco.",
      "Folhas secas de carvalho jovem costumam permanecer presas nos galhos durante o inverno, protegendo os novos brotos da primavera contra o gelo.",
      "Na tradição botânica europeia, o carvalho representa raízes profundas e memória duradoura, exatamente como o conhecimento que se firma com o tempo.",
    ],
  },
};

export function getLocalizedSpeciesName(
  speciesId: BotanicalSpeciesId,
  locale: UiLocale,
  tier: 1 | 2 | 3 | 4 = 1
): string {
  if (locale === "pt") {
    return PT_BOTANICAL_SPECIES[speciesId].tierNames[tier - 1];
  }
  return BOTANICAL_SPECIES[speciesId].tierNames[tier - 1];
}

export function getLocalizedSpeciesCountLabel(
  speciesId: BotanicalSpeciesId,
  count: number,
  locale: UiLocale
): string {
  if (locale === "pt") {
    const [singular, plural] = PT_BOTANICAL_SPECIES[speciesId].unitNoun;
    return `${count} ${count === 1 ? singular : plural}`;
  }
  const noun = BOTANICAL_SPECIES[speciesId].unitNoun;
  return `${count} ${pluralizeUnit(noun, count)}`;
}

export function getLocalizedPlantFact(
  speciesId: BotanicalSpeciesId,
  priorBloomsCount: number,
  locale: UiLocale
): string {
  const facts =
    locale === "pt"
      ? PT_BOTANICAL_SPECIES[speciesId].facts
      : BOTANICAL_SPECIES[speciesId].facts;
  return facts[priorBloomsCount % facts.length];
}

export function formatSpecialBloomReason(
  bloom: { reason: string; language: "JP" | "FR" },
  locale: UiLocale
): string {
  const isPt = locale === "pt";
  const langName =
    bloom.language === "JP"
      ? isPt
        ? "japonês"
        : "Japanese"
      : isPt
        ? "francês"
        : "French";

  if (bloom.reason.startsWith("Essay Milestone")) {
    return isPt
      ? `Conquistada por 3 redações em ${langName} com nota 80+.`
      : `Earned for 3 ${langName} essays scoring 80+.`;
  }
  if (bloom.reason.startsWith("Chat Milestone")) {
    return isPt
      ? `Conquistada ao concluir 15 conversas em ${langName}.`
      : `Earned for completing 15 ${langName} chats.`;
  }
  if (bloom.reason.startsWith("Weekly Essay")) {
    return isPt
      ? `Conquistada ao concluir sua redação em ${langName}.`
      : `Earned for finishing your ${langName} essay.`;
  }
  if (bloom.reason.startsWith("Weekly Chat")) {
    return isPt
      ? `Conquistada ao concluir sua meta semanal de conversa em ${langName}.`
      : `Earned for completing your weekly ${langName} chat goal.`;
  }
  if (bloom.reason.startsWith("Graduated ")) {
    const label = bloom.reason.slice("Graduated ".length).trim();
    return isPt
      ? `Conquistada ao concluir ${label}.`
      : `Earned for graduating ${label}.`;
  }
  if (bloom.reason.startsWith("Mastered ")) {
    const label = bloom.reason.slice("Mastered ".length).trim();
    return isPt
      ? `Conquistada ao dominar ${label}.`
      : `Earned for mastering ${label}.`;
  }
  if (bloom.reason.toLowerCase().includes("book")) {
    return isPt
      ? `Conquistada ao terminar um livro em ${langName}.`
      : `Earned for finishing a ${langName} book.`;
  }
  return bloom.reason;
}
