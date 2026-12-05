import type { BotanicalSpeciesId, PlantStage, UiLocale } from "@/types/nook";
import { BOTANICAL_SPECIES, DAILY_EFFORT_TARGET, STAGE_LABELS } from "@/lib/garden";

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
      "O kanji 椿 une árvore (木) e primavera (春), pois as camélias florescem justamente na passagem do inverno para a primavera.",
      "O óleo de tsubaki, extraído das sementes de camélia, é usado há séculos no Japão para cuidar dos cabelos e de pentes de madeira.",
      "As flores de camélia caem inteiras do galho, e não pétala por pétala, pontilhando o musgo de inverno de vermelho vivo.",
      "A Camellia sinensis, parente botânica próxima da camélia japonesa, é a própria planta do chá verde e do matcha.",
      "Izu Ōshima, ilha vulcânica ao sul de Tóquio, abriga mais de três milhões de camélias silvestres e celebra um festival anual de tsubaki.",
      "Nas salas de chá tradicionais (chashitsu), um único botão de camélia de inverno num vaso de bambu expressa a simplicidade wabi-sabi.",
      "Ao contrário das flores polinizadas por abelhas na primavera, as tsubaki de inverno dependem dos pequenos pássaros verdes mejiro.",
      "A madeira de camélia é tão densa e fina que artesãos japoneses tradicionalmente a entalhavam em pentes e matrizes de xilogravura.",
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
      "No Japão, o bambu (竹) forma com o pinheiro e a ameixeira o trio Shōchikubai (松竹梅), símbolo de resiliência e flexibilidade.",
      "O bambu passa anos tecendo uma rede silenciosa de raízes subterrâneas antes de disparar para o céu em uma única primavera.",
      "O som do vento atravessando o bambuzal de Arashiyama, em Quioto, faz parte da lista oficial das 100 Paisagens Sonoras do Japão.",
      "Botanicamente, o bambu não é uma árvore. É o maior integrante da família das gramíneas, com colmos ocos e articulados.",
      "O conto japonês mais antigo preservado, Taketori Monogatari (O Conto do Cortador de Bambu), começa com um colmo iluminado.",
      "Os brotos tenros de bambu (takenoko, 筍) são uma iguaria típica de primavera, muito preparados no arroz takenoko-gohan.",
      "Os batedores tradicionais de matcha (chasen) são esculpidos em uma única peça de bambu seco dividida em até 120 cerdas finíssimas.",
      "No Tanabata, todo mês de julho, as pessoas escrevem desejos em tiras de papel colorido (tanzaku) penduradas em galhos de bambu.",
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
      "O templo Saihō-ji, em Quioto, conhecido como Templo do Musgo (苔寺), abriga mais de 120 variedades aveludadas.",
      "O musgo não tem raízes verdadeiras. Ele absorve névoa e chuva diretamente pelas folhinhas, prosperando na sombra úmida.",
      "O kokedama (苔玉, bola de musgo) nasceu da arte do bonsai no período Edo como uma forma leve de exibir plantas sem vaso.",
      "Os musgos estão entre as plantas terrestres mais antigas da Terra, cobrindo pedras úmidas há mais de 400 milhões de anos.",
      "Na estética japonesa, o musgo sobre pedra antiga encarna o sabi: a beleza aprofundada pelo tempo e pela paciência.",
      "Mesmo quase seco após um período de estiagem, o musgo volta ao verde-esmeralda minutos depois de uma chuva suave.",
      "O hino nacional do Japão, Kimigayo, menciona o musgo crescendo sobre os seixos como imagem poética de paz duradoura.",
      "Um tapete de musgo florestal chega a reter até vinte vezes seu peso seco em água, funcionando como uma pequena esponja viva.",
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
      "Toda primavera, o Japão acompanha a sakura-zensen (桜前線), a frente de floração que sobe de Okinawa até Hokkaido.",
      "Em japonês, uma nevasca de pétalas de cerejeira caindo ao vento se chama sakura-fubuki (桜吹雪).",
      "Folhas e pétalas de sakura levemente salgadas envolvem o sakura-mochi, um doce clássico de primavera.",
      "Grande parte das cerejeiras ornamentais do Japão são Somei Yoshino, clones enxertados desde o fim do período Edo.",
      "Contemplar cerejeiras iluminadas à noite se chama yozakura (夜桜), um ritual silencioso nos jardins de templos.",
      "Quando as pétalas deslizam sobre um rio formando fitas rosadas, a poesia japonesa chama isso de hana-ikada (“jangada de flores”).",
      "A moeda de 100 ienes traz flores de sakura gravadas, refletindo o início do ano letivo e profissional na primavera.",
      "Pétalas de cerejeira em conserva preparadas em água quente formam o sakura-yu, um chá perfumado servido em casamentos.",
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
      "Momijigari (紅葉狩り, literalmente “caçar folhas vermelhas”) é o equivalente de outono ao hanami de primavera.",
      "Noites frias combinadas com dias ensolarados intensificam o vermelho-escarlate nas folhas do bordo japonês.",
      "O kanji 紅葉 pode ser lido tanto momiji (bordo japonês) quanto kōyō (a folhagem de outono nas montanhas).",
      "No Parque Minoh, em Osaka, folhas reais de bordo são conservadas em sal por um ano e fritas em tempurá doce (momiji tempura).",
      "O famoso bolinho momiji manjū, de Hiroshima, tem formato de folha de bordo em homenagem às árvores da ilha de Miyajima.",
      "As sementes do bordo japonês crescem em pares alados (sâmaras) que giram como pequenos helicópteros na brisa de outono.",
      "No fim de novembro em Quioto, templos como o Eikandō iluminam os bordos vermelhos refletidos em lagos escuros.",
      "Artesãos de quimono batizaram dezenas de tons sazonais com as transições do bordo, do verde-novo (wakakaede) ao carmesim.",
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
      "Os ramos da glicínia japonesa (藤) se enrolam naturalmente no sentido horário, enquanto a glicínia chinesa gira no sentido anti-horário.",
      "A grande glicínia centenária do Parque de Flores de Ashikaga tem mais de 150 anos e forma uma copa imensa.",
      "O kanji fuji (藤) aparece em vários sobrenomes japoneses clássicos, como Satō (佐藤) e Katō (加藤).",
      "Em O Conto de Genji, a dama Fujitsubo (“Pátio das Glicínias”) recebe o nome do pavilhão cercado por essas flores.",
      "Botanicamente, a glicínia pertence à família das leguminosas. Depois da floração, produz vagens aveludadas.",
      "As pérgolas tradicionais (fujidana) são construídas acima da cabeça para caminhar sob cortinas perfumadas lilases.",
      "Na dança kabuki clássica, Fuji Musume (“A Donzela da Glicínia”) dá vida ao espírito de uma pintura sob cachos pendentes.",
      "Um único cacho de glicínia japonesa madura pode ultrapassar um metro de comprimento, abrindo aos poucos de cima para baixo.",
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
      "As ajisai (紫陽花) são as flores símbolo da estação chuvosa de junho no Japão (梅雨 / tsuyu), brilhando na garoa.",
      "As hortênsias mudam de cor conforme o pH do solo: solos ácidos puxam para o azul, enquanto solos alcalinos tendem ao rosa.",
      "O templo Meigetsu-in, em Kamakura, ganhou o apelido carinhoso de Ajisai-dera (“Templo das Hortênsias”).",
      "Acredita-se que o nome ajisai venha de azusai (“reunião de índigo verdadeiro”), em referência aos cachos azulados.",
      "Por mudarem suavemente de tonalidade com o tempo, poetas antigos as apelidaram de nanahenge (“sete transformações”).",
      "O que parece ser pétala colorida na hortênsia são, na verdade, sépalas que protegem florzinhas minúsculas no centro.",
      "Espécies nativas das encostas japonesas encantaram botânicos no século XIX e moldaram jardins no mundo inteiro.",
      "Nas manhãs chuvosas de junho em Quioto e Kamakura, escadarias de pedra cercadas de ajisai azuis são um retrato clássico da estação.",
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
      "A palavra bonsai (盆栽) significa literalmente “plantado em bandeja rasa”, com o mesmo 盆 usado para bandejas.",
      "Por permanecer sempre verde sob a neve de inverno, o pinheiro (matsu, 松) simboliza paciência, longevidade e constância.",
      "Alguns bonsais de pinheiro japoneses são cuidados por várias gerações da mesma família e passam de 400 anos.",
      "Na poesia japonesa, matsu (松, pinheiro) tem o mesmo som de matsu (待つ, esperar), inspirando trocadilhos há séculos.",
      "Bonsais não são espécies anãs por genética. São pinheiros comuns mantidos em miniatura com podas pacientes de raízes e agulhas.",
      "O pinheiro-negro (kuromatsu) e o pinheiro-branco de cinco agulhas (goyōmatsu) estão entre os mais valorizados no bonsai.",
      "Todo palco tradicional de teatro Nô traz um único pinheiro pintado no fundo (kagami-ita) como cenário atemporal.",
      "No Ano-Novo japonês, os arranjos kadomatsu ficam nas entradas das casas para receber boa sorte no ano que começa.",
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
      "A palavra lavande vem do latim lavare (“lavar”), pois os romanos perfumavam a água do banho com seus ramos.",
      "Na Provença, a lavanda fina cresce acima de 800 metros de altitude e tinge os planaltos de violeta todo mês de julho.",
      "Sachês de lavanda seca perfumam armários de roupa de cama na França há gerações.",
      "Abelhas que polinizam os campos provençais produzem o miel de lavande, um mel claro e floral muito apreciado.",
      "Todo agosto, vilarejos como Sault celebram a Fête de la Lavande com feiras aromáticas e colheitas tradicionais.",
      "A lavanda pertence à família da hortelã (Lamiaceae), por isso seus caules têm formato levemente quadrado ao toque.",
      "Nas tradicionais herbes de Provence, uma pitada de flores de lavanda acrescenta aroma floral ao tomilho e ao alecrim.",
      "No planalto de Valensole, campos dourados de trigo se estendem lado a lado com fileiras profundas de lavanda violeta.",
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
      "Gregos antigos trouxeram a oliveira para Marselha por volta de 600 a.C., moldando as colinas e a cozinha do sul da França.",
      "O verso prateado das folhas da oliveira reflete o sol intenso do Mediterrâneo para manter a árvore fresca no verão seco.",
      "Oliveiras podem viver mais de mil anos. Mesmo troncos antigos e retorcidos continuam lançando brotos tenros.",
      "Vincent van Gogh pintou quinze telas luminosas de olivais enquanto viveu em Saint-Rémy-de-Provence em 1889.",
      "O pequeno vilarejo provençal de Nyons foi a primeira região produtora de azeite da França a receber selo AOC.",
      "Azeitonas verdes e pretas nascem na mesma árvore: as verdes são colhidas cedo no outono e as pretas amadurecem mais ao sol.",
      "O tradicional sabão de Marselha (savon de Marseille) é feito com azeite provençal desde a Idade Média.",
      "No folclore provençal, o olivier é chamado de árvore da paciência, pois leva anos até oferecer sua primeira colheita farta.",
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
      "A Violette de Solliès, cultivada na região do Var na Provença, é o famoso figo escuro e doce com selo AOC da França.",
      "O rei Luís XIV adorava tanto figos que seu jardineiro cultivava mais de 700 figueiras em vasos na Orangerie de Versalhes.",
      "O figo não é tecnicamente um único fruto. É um cacho invertido com centenas de florzinhas escondidas lá dentro.",
      "Muitas figueiras do sul da França são bifères, oferecendo duas colheitas por ano: no começo do verão e no início do outono.",
      "Nas tardes quentes mediterrâneas, as próprias folhas da figueira liberam um perfume verde e amadeirado que inspira perfumes franceses.",
      "A expressão francesa « mi-figue, mi-raisin » (“meio figo, meio uva”) descreve sentimentos mistos: meio contente, meio hesitante.",
      "Na Provença rural, figueiras costumavam ser plantadas perto das portas de pedra pela sombra larga e fresca no verão.",
      "Figos assados com queijo de cabra morno (chèvre) e mel de tomilho são um clássico francês de fim de verão.",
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
      "O nome francês coquelicot vem da crista vermelha do galo (coq), e até imita seu canto!",
      "O quadro famoso de Claude Monet, Les Coquelicots (1873), retratou papoulas silvestres nos campos perto de Argenteuil.",
      "Sementes de papoula podem dormir décadas sob a terra até brotar assim que o solo é revolvido à luz do sol.",
      "Em Nemours, ao sul de Paris, confeiteiros fazem balas florais de papoula (bonbons au coquelicot) desde 1850.",
      "Os botões de papoula pendem tímidos para baixo como lanterninhas antes de se erguer na manhã em que as pétalas se abrem.",
      "Como suas pétalas finíssimas murcham quase na hora ao serem colhidas, jardineiros franceses dizem que elas pertencem ao campo aberto.",
      "Na França, oito anos de casamento são celebrados com bom humor como les noces de coquelicot.",
      "Entre maio e junho, na Normandia e no Loire, papoulas escarlates salpicam os trigais dourados ao lado das centáureas azuis (bleuets).",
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
      "Nos vinhedos franceses, les vendanges (a vindima de outono) são um ritual comunitário festivo há séculos.",
      "Viticultores costumam plantar roseiras na ponta de cada fileira: além da beleza, elas funcionam como alerta precoce para fungos.",
      "O conceito francês de terroir celebra como solo, inclinação, chuva e sol dão personalidade própria às uvas de cada encosta.",
      "A seiva de primavera que escorre dos ramos recém-podados se chama poeticamente les pleurs de la vigne (“as lágrimas da videira”).",
      "Na Borgonha, os vinhedos murados centenários chamados climats tornaram-se Patrimônio Mundial da UNESCO em 2015.",
      "Videiras preferem encostas pedregosas e ensolaradas. Um leve esforço estimula raízes mais fundas e frutos mais concentrados.",
      "Todo outono após a colheita, as colinas da Borgonha e de Champagne viram faixas de ouro, cobre e carmesim.",
      "As gavinhas enroladas com que a videira se agarra à parreira se chamam vrilles em francês.",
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
      "Tournesol significa literalmente “gira com o sol”. Botões jovens acompanham o sol de leste a oeste antes de se fixarem para o leste.",
      "No verão, os campos dourados de tournesols da Occitânia e do Vale do Loire se estendem por quilômetros nas estradas rurais.",
      "Um único girassol não é só uma flor. Seu miolo reúne até 2.000 florzinhas em espirais de Fibonacci.",
      "Enquanto morou em Arles, no sul da França, Vincent van Gogh pintou sua célebre série de Girassóis para receber Paul Gauguin.",
      "Depois de se abrir por completo, o girassol fica voltado para o leste para que o sol da manhã aqueça as abelhas mais cedo.",
      "Nos quadrinhos de Tintim, o genial e distraído Professor Girassol se chama Professeur Tournesol no original francês!",
      "Os girassóis chegaram à Europa vindos das Américas no século XVI e logo conquistaram o sudoeste ensolarado da França.",
      "Agricultores gostam de plantar girassóis porque suas raízes fundas soltam o solo seco de verão e abrigam polinizadores.",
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
      "Em Grasse, capital francesa da perfumaria, as pétalas da Rose de Mai são colhidas à mão ao amanhecer antes de o sol dissipar o aroma.",
      "São necessários cerca de 350 quilos de pétalas frescas de Rose de Grasse para obter um único quilo de concreto de rosa.",
      "A imperatriz Josefina criou um dos primeiros grandes roseirais do mundo no Château de Malmaison, reunindo mais de 250 variedades.",
      "O savoir-faire centenário de Grasse no cultivo de jasmim e rosas para perfumaria é Patrimônio Imaterial da UNESCO.",
      "A expressão francesa « voir la vie en rose » (“ver a vida cor-de-rosa”) ficou eterna na voz de Édith Piaf.",
      "A Rose de Mai também é chamada Rosa centifolia, literalmente “rosa de cem pétalas”, por suas camadas densas e macias.",
      "Em O Pequeno Príncipe, de Saint-Exupéry, a flor amada do protagonista é uma rosa orgulhosa e delicada em seu pequeno asteroide.",
      "Confeiteiros franceses usam água de rosas delicada em macarons, madeleines e tortas de framboesa de verão.",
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
      "Entre janeiro e março, a Route du Mimosa, de 130 km, cobre de dourado as colinas de inverno da Riviera Francesa.",
      "A mimosa chegou à Côte d’Azur vinda da Austrália no século XIX e se adaptou tão bem ao inverno ameno que ficou de vez.",
      "Seu aroma adocicado e atalcado é celebrado todo fevereiro em cidades como Mandelieu-la-Napoule, na Fête du Mimosa.",
      "Na França, um buquê de mimosa de inverno é apelidado de « le soleil d’hiver » (“o sol de inverno”) por iluminar fevereiro.",
      "Cada pompom amarelo fofinho não é uma pétala, mas dezenas de estames dourados reunidos numa esfera leve.",
      "Floristas da Riviera mantêm ramos cortados em salas mornas e úmidas (forceries) para que todos os pompons se abram juntos.",
      "As flores de mimosa são colhidas na Provença tanto para buquês quanto para a perfumaria de Grasse e xaropes florais.",
      "Nas ruelas de Bormes-les-Mimosas, mais de noventa variedades de mimosa florescem em ondas de dezembro até a primavera.",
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
  const plural =
    count === 1
      ? noun
      : noun.endsWith("ch") || noun.endsWith("sh") || noun.endsWith("s")
        ? `${noun}es`
        : `${noun}s`;
  return `${count} ${plural}`;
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
      ? `Conquistada por 3 redações em ${langName} com nota 60+.`
      : `Earned for 3 ${langName} essays scoring 60+.`;
  }
  if (bloom.reason.startsWith("Chat Milestone")) {
    return isPt
      ? `Conquistada ao concluir 10 conversas em ${langName}.`
      : `Earned for completing 10 ${langName} chats.`;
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
  if (bloom.reason.toLowerCase().includes("book")) {
    return isPt
      ? `Conquistada ao terminar um livro em ${langName}.`
      : `Earned for finishing a ${langName} book.`;
  }
  return bloom.reason;
}
