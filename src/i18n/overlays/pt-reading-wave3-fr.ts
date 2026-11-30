import type { GradedReadingPtOverlay } from "../types";

/**
 * Direct FR → PT-BR overlays for the 12 Wave 3 French graded readings
 * (4 public-domain classics, 2 multi-genre original mini-books, and 6 short reads).
 * Original FR chapter titles remain intact when `chapter.title` is omitted.
 */
export const PT_GRADED_READING_WAVE3_FR_OVERLAYS: Record<string, GradedReadingPtOverlay> = {
  // =========================================================================
  // FRENCH PUBLIC-DOMAIN CLASSICS (4)
  // =========================================================================
  "fr-classic-etoiles": {
    portugueseTitle: "As Estrelas",
    blurb:
      "O delicado conto provençal de Alphonse Daudet sobre um jovem pastor na montanha do Luberon que passa uma noite mágica sob as estrelas com a filha de seus patrões.",
    chapters: [
      {
        subtitle: "Sozinho na montanha",
        paragraphTranslations: [
          "Quando eu era jovem pastor na montanha do Luberon, passava semanas inteiras sem ver ninguém. Vivia sozinho nas pastagens com meu cachorro Labri e minhas ovelhas. A cada quinze dias, um rapaz da fazenda ou uma tia idosa subia para me trazer pão, queijo e algumas notícias do vale.",
          "Entre todas essas notícias, havia uma que me interessava mais do que as outras: a de Stéphanette, a filha dos nossos patrões. Era a moça mais bonita da região. Mesmo sendo apenas um pobre pastor, eu adorava ouvir falar de seus passeios, de seus vestidos de domingo e das festas do vilarejo.",
          "Num domingo de verão, eu esperava minhas provisões desde de manhã, mas ninguém aparecia. Ao meio-dia, uma forte tempestade desabou sobre as colinas, com muita chuva e vento. Depois, o sol voltou por volta das três horas, e a montanha, lavada pelo aguaceiro, brilhava com mil gotas d’água.",
          "De repente, ouvi os guizos de uma mula na trilha. Mas não era nem o rapaz da fazenda nem a tia idosa: era a própria Stéphanette! Sentada entre os dois grandes cestos de vime, com o rosto todo rosado pelo ar fresco da montanha, ela sorriu para mim e contou que o rapaz estava doente e que sua tia tinha errado o caminho.",
        ],
        glossaryMeanings: [
          "um pastor (de ovelhas)",
          "uma pastagem; campo de pasto",
          "uma tempestade; temporal",
          "um aguaceiro; pancada de chuva",
          "um guizo; pequeno sino redondo",
          "um cesto de vime",
        ],
      },
      {
        subtitle: "O rio transbordado",
        paragraphTranslations: [
          "Eu mal acreditava no que via. Enquanto Stéphanette observava com curiosidade o meu curral de ovelhas, meu grande manto de lã e minha cama de palha fresca, eu me sentia ao mesmo tempo muito orgulhoso e muito tímido. Ela achava que a minha vida lá no alto parecia tranquila, quase como num conto de fadas.",
          "Ela deixou as provisões na relva, brincou comigo com jeitinho sobre a minha vida solitária e depois subiu de volta na mula para descer antes de anoitecer. Fiquei olhando enquanto ela desaparecia pela trilha íngreme e pensei comigo que aquela visita iluminaria todo o resto do meu verão.",
          "Mas a tarde já caía e o vale ia ficando roxo quando ouvi alguém me chamar no meio do vento. Era Stéphanette voltando, toda molhada e tremendo de frio! Por causa da tempestade do meio-dia, o rio lá embaixo tinha transbordado e estava impossível atravessá-lo antes da manhã.",
          "Ela estava muito preocupada com a ideia de seus pais ficarem aflitos. Tratei logo de tranquilizá-la: em julho, as noites são curtas e amenas. Acendi uma bela fogueira diante da minha cabana para secar os sapatos dela e lhe preparei um pouco de leite quente com queijo fresco.",
        ],
        glossaryMeanings: [
          "a palha",
          "provocar de brincadeira; caçoar com carinho",
          "em declive; íngreme",
          "transbordar; encher até derramar",
          "ficar preocupado; afligir-se",
          "uma cabana; pequena choupana",
        ],
      },
      {
        subtitle: "O casamento das estrelas",
        paragraphTranslations: [
          "Para que Stéphanette pudesse dormir com conforto, estendi uma pele de ovelha bem limpinha dentro da cabana e fiquei lá fora perto do fogo. Mas ela não conseguia pegar no sono: a palha fazia barulho e uma ovelha balia de vez em quando no curral. Então ela veio se sentar ao meu lado, envolta no meu manto.",
          "Acima das nossas cabeças, o céu da Provença estava imenso e coberto de estrelas cintilantes. Como os pastores conhecem bem os astros que nos servem de relógio durante a noite, ela me pediu que lhe ensinasse seus nomes. Mostrei-lhe o Caminho de São Tiago, que atravessa o céu como uma estrada branca, e depois o Carro das Almas.",
          "De repente, uma estrela cadente deslizou silenciosamente atrás de nossas cabeças. “O que é isso?”, sussurrou ela baixinho. Respondi que uma alma acabara de entrar no paraíso, e continuamos conversando devagar sobre as estrelas que se casam no céu azul-escuro.",
          "Passado um tempo, não ouvi mais a voz dela: Stéphanette tinha adormecido, com a cabeça suavemente apoiada no meu ombro. Fiquei completamente imóvel até o amanhecer para não acordá-la. Olhando o céu sereno ao nosso redor, imaginei que a mais bela e a mais delicada de todas as estrelas tinha se perdido pelo caminho e agora repousava no meu ombro.",
        ],
        glossaryMeanings: [
          "estender; espalhar",
          "pegar no sono; adormecer",
          "um astro; corpo celeste",
          "uma estrela cadente",
          "imóvel; completamente parado",
          "perder-se; desgarrar-se do caminho",
        ],
      },
    ],
  },

  "fr-classic-horla": {
    portugueseTitle: "O Horla (trechos adaptados)",
    blurb:
      "O inquietante diário psicológico de Guy de Maupassant (1887), acompanhando a passagem de um homem da serenidade ensolarada às margens do Sena ao pavor de uma presença invisível.",
    chapters: [
      {
        subtitle: "O três-mastros brasileiro",
        paragraphTranslations: [
          "8 de maio. — Que dia admirável! Passei a manhã inteira estendido na relva, diante de minha casa, sob o enorme plátano que a cobre e a abriga por completo. Amo esta terra onde tenho minhas raízes, junto ao grande Sena que corre ao longo do meu jardim em direção a Rouen, a velha cidade dos campanários góticos.",
          "Por volta das onze horas, um longo comboio de embarcações passou diante do meu portão. Depois de duas escunas inglesas, eis que deslizou um soberbo navio brasileiro de três mastros, todo branco, admiravelmente limpo e reluzente. Acenei para ele sem saber bem por quê, tamanha foi a satisfação que me deu vê-lo. O ar parecia leve, e toda a vida parecia clara e segura.",
          "12 de maio. — Estou com um pouco de febre há alguns dias; sinto-me indisposto, ou melhor, sinto-me triste. De onde vêm essas influências misteriosas que transformam em desânimo a nossa felicidade e a nossa confiança em aflição? Dir-se-ia que o ar, o ar invisível, está repleto de potências incognoscíveis cuja vizinhança obscura somos obrigados a sofrer.",
          "25 de maio. — Não durmo mais. Assim que o crepúsculo desce sobre o rio, uma angústia inexplicável me aperta a garganta, como se um perigo desconhecido me espreitasse no silêncio do meu quarto. Levanto-me, abro a janela, perscruto os canteiros escuros do jardim: nada se move e, contudo, tenho a certeza atroz de que alguém está parado bem perto de mim.",
        ],
        glossaryMeanings: [
          "um plátano (árvore de grande porte)",
          "um navio de três mastros",
          "a aflição; angústia profunda",
          "sofrer; suportar; submeter-se a",
          "espreitar; vigiar às escondidas",
          "perscrutar; examinar com atenção",
        ],
      },
      {
        subtitle: "A jarra de água",
        paragraphTranslations: [
          "4 de julho. — O pesadelo que me assombra tomou contornos mais nítidos esta noite. Antes de me deitar, eu havia enchido de água fresca minha jarra de cristal e a deixara sobre o criado-mudo. Pois bem, por volta das três da manhã, despertado por uma sede ardente, acendi uma vela: a jarra estava completamente vazia, sem que uma única gota tivesse escorrido sobre a toalha.",
          "Terei me tornado sonâmbulo? Para tirar a dúvida de vez, na noite seguinte dispus água, leite, pão e morangos sobre a mesa, tranquei a porta à chave e esfreguei as mãos com grafite preto a fim de deixar alguma marca caso tocasse em qualquer coisa durante o sono.",
          "Pela manhã, meu coração parou de bater. O pão e os morangos estavam intactos, os lençóis não tinham nenhuma mancha preta, mas toda a água e todo o leite haviam desaparecido! Alguém bebera dentro do meu quarto fechado, sem abrir porta nem janela — e esse alguém não era eu.",
          "14 de agosto. — Estou perdido! Alguém possui a minha alma e a governa. Ontem à noite, no jardim, eu vi — sim, vi com meus próprios olhos — o caule de uma rosa envergar-se bruscamente, partir-se como sob dedos invisíveis e, em seguida, a flor erguer-se sozinha no vazio antes de sumir. Fugi para dentro de casa, gelado de pavor.",
        ],
        glossaryMeanings: [
          "assombrar; perseguir obsessivamente",
          "tirar a prova; ter certeza de vez",
          "sonâmbulo",
          "uma mancha; borrão",
          "um caule; haste (de flor)",
          "o pavor; terror absoluto",
        ],
      },
      {
        subtitle: "Diante do espelho vazio",
        paragraphTranslations: [
          "17 de agosto. — Uma revista científica me caiu sob os olhos hoje. Relata-se nela que uma estranha epidemia de loucura acaba de atingir uma província do Brasil: moradores abandonam suas casas, convencidos de estarem sendo perseguidos por seres invisíveis que se alimentam de água e leite. De repente, revi o grande três-mastros branco que subia o Sena em maio! Ele estava a bordo. Viu-me e desembarcou em minha casa.",
          "19 de agosto. — Ele tem um nome, um nome que ouvi ecoar dentro da minha cabeça como um grito: o Horla! Sei agora que ele está aqui, sentado na minha poltrona, lendo por cima do meu ombro. Esta noite, as páginas do meu livro aberto sobre a mesa viraram-se sozinhas, uma por uma, embora não passasse nenhum sopro de vento no cômodo.",
          "Para surpreendê-lo, fingi escrever e depois me virei de súbito em direção ao grande guarda-roupa espelhado. Havia claridade como em pleno dia e, no entanto, não me vi no espelho! O vidro estava vazio, límpido, cheio de luz, como se um corpo ao mesmo tempo opaco e transparente tivesse se interposto entre o meu reflexo e eu.",
          "Pouco a pouco, minha imagem reapareceu numa espécie de névoa, como através de água turva: ele acabara de se afastar. Compreendi então que o reinado do homem talvez esteja chegando ao fim, que um ser novo, mais forte e inapreensível, chegou à terra. Como fugir de um inimigo que não se pode segurar nem ver? O Horla permanece, silencioso, na sombra da minha morada.",
        ],
        glossaryMeanings: [
          "convencido; persuadido",
          "ecoar; ressoar",
          "um guarda-roupa com espelho",
          "interpor-se; colocar-se no meio",
          "inapreensível; impossível de agarrar",
          "uma morada; residência",
        ],
      },
    ],
  },

  "fr-classic-belle-bete": {
    portugueseTitle: "A Bela e a Fera",
    blurb:
      "O clássico conto de fadas francês de Jeanne-Marie Leprince de Beaumont (1756), sobre uma jovem corajosa que enxerga um coração bondoso além de uma aparência assustadora.",
    chapters: [
      {
        subtitle: "A rosa do palácio",
        paragraphTranslations: [
          "Era uma vez um mercador muito rico que tinha três filhos e três filhas. A caçula era tão doce, educada e bondosa que todo mundo a chamava de Bela. Ao contrário de suas duas irmãs mais velhas, que só gostavam de bailes e joias, Bela preferia ler livros e ajudar o pai.",
          "Um dia, o mercador perdeu quase toda a sua fortuna no mar, e a família precisou ir morar numa casinha no campo. Meses depois, o pai soube que um de seus navios havia enfim regressado ao porto. Antes da partida dele para a cidade, as duas mais velhas pediram vestidos de seda, mas Bela quis apenas uma simples rosa.",
          "A viagem foi decepcionante e, no caminho de volta, o mercador se perdeu numa floresta coberta de neve. Seguindo uma alameda iluminada, chegou diante de um palácio magnífico cujas portas estavam abertas. Lá dentro, uma boa lareira ardia e um jantar quente o aguardava, embora não houvesse ninguém à vista.",
          "Na manhã seguinte, ao atravessar o jardim para buscar seu cavalo, o mercador viu uma roseira em flor apesar do inverno. Lembrou-se da promessa e colheu uma rosa para Bela. No mesmo instante, um rugido terrível ecoou e uma Fera assustadora surgiu diante dele: “Salvei sua vida e você rouba minhas rosas! Você morrerá, a menos que uma de suas filhas aceite vir para cá em seu lugar.”",
        ],
        glossaryMeanings: [
          "um mercador; comerciante",
          "um navio; embarcação",
          "a seda",
          "decepcionante; frustrante",
          "colher (uma flor ou fruta)",
          "assustador; aterrorizante",
        ],
      },
      {
        subtitle: "Os jantares com a Fera",
        paragraphTranslations: [
          "Quando o mercador voltou para casa chorando e contou sua desventura, Bela tomou sua decisão na hora. “Foi por causa da minha rosa que essa desgraça aconteceu”, disse ela com coragem. “Irei ao palácio da Fera para salvar o senhor, meu pai.” No dia seguinte, partiram juntos rumo à floresta encantada.",
          "No palácio, a Fera perguntou a Bela se ela tinha vindo de livre e espontânea vontade, e ela respondeu que sim com voz trêmula. Depois da partida do pai, a jovem descobriu um quarto esplêndido com seu nome escrito na porta, uma grande biblioteca, um cravo e janelas abertas para os jardins.",
          "Todas as noites às nove horas, a Fera vinha jantar com ela. No começo, Bela sentia muito medo da aparência dele, mas logo percebeu que seu anfitrião falava com grande cortesia, bondade e simplicidade. Aos poucos, passou até a esperar a hora do jantar com alegria, pois as conversas dele aqueciam seu coração.",
          "Ao final de cada refeição, a Fera lhe fazia sempre a mesma pergunta: “Bela, você quer se casar comigo?” Ela respondia com doçura: “Não, Fera, mas prometo a minha amizade sincera.” Então a Fera soltava um longo suspiro triste, desejava-lhe boa noite e se retirava em silêncio.",
        ],
        glossaryMeanings: [
          "uma desgraça; infortúnio",
          "de bom grado; de livre vontade",
          "um anfitrião",
          "a bondade",
          "casar-se com; desposar",
          "um suspiro",
        ],
      },
      {
        subtitle: "O feitiço desfeito",
        paragraphTranslations: [
          "Três meses se passaram tranquilamente, mas Bela se preocupava com o pai. Graças a um espelho mágico que a Fera lhe dera, viu que o mercador estava doente de desgosto, longe da filha preferida. Comovida com as lágrimas dela, a Fera concordou em deixá-la partir por uma semana: “Se você não voltar ao fim de oito dias, sua pobre Fera morrerá de tristeza.”",
          "O pai sarou no mesmo instante ao rever Bela, e as duas irmãs, enciumadas da felicidade dela, fingiram chorar para retê-la mais alguns dias. Bela deixou-se convencer, mas na décima noite teve um sonho terrível: viu a Fera caída sobre a relva do jardim, sem forças.",
          "Cheia de remorso, Bela colocou seu anel mágico sobre a mesa e acordou no mesmo instante no palácio. Correu para o jardim, perto das roseiras, e encontrou a Fera imóvel. Derramando lágrimas sobre o rosto dela, exclamou: “Não, não morra! Enfim entendo o quanto amo você: você será o meu esposo!”",
          "A essas palavras, o palácio se iluminou com mil luzes e uma música alegre ecoou no ar. A Fera havia desaparecido; em seu lugar estava um jovem príncipe com o olhar cheio de ternura. Ele agradeceu a Bela por ter quebrado o feitiço de uma fada má ao escolher a bondade do coração em vez da beleza do rosto.",
        ],
        glossaryMeanings: [
          "o desgosto; tristeza profunda",
          "curar-se; sarar",
          "exausto; sem forças",
          "o remorso; arrependimento profundo",
          "um anel",
          "quebrar um feitiço",
        ],
      },
    ],
  },

  "fr-classic-tour-du-monde": {
    portugueseTitle: "A Volta ao Mundo em 80 Dias — A Aposta",
    blurb:
      "Do clássico de aventura de Jules Verne (1872): a rotina cronometrada de Phileas Fogg, uma aposta audaciosa de vinte mil libras e uma partida fulminante de Londres.",
    chapters: [
      {
        subtitle: "Um cavalheiro regulado como um relógio",
        paragraphTranslations: [
          "No ano de 1872, a casa de número 7 da Savile Row, em Londres, era habitada por Phileas Fogg, um dos membros mais singulares do Reform Club. Ninguém sabia ao certo a origem de sua fortuna, mas ele pagava sempre em dia até o último centavo e levava uma existência de regularidade absoluta. Levantava-se, almoçava e caminhava todos os dias no segundo exato.",
          "Naquela manhã de 2 de outubro, Phileas Fogg acabara de dispensar seu criado por lhe ter trazido água de barbear a oitenta e quatro graus em vez de oitenta e seis. Aguardava, portanto, seu substituto, um francês chamado Jean Passepartout, ex-acrobata e bombeiro em Paris, que sonhava enfim com uma vida calma e regrada.",
          "A entrevista durou mal dois minutos. Fogg olhou para o relógio de bolso, verificou que o de Passepartout estava quatro minutos atrasado e anunciou simplesmente: “A partir deste momento, onze horas e vinte e nove da manhã, o senhor está a meu serviço.” Depois pegou o chapéu e saiu em passo cadenciado rumo ao clube.",
          "Sozinho na casa impecável, Passepartout examinou sua nova tabela de horários afixada no guarda-roupa. Cada tarefa estava marcada hora por hora: o chá às oito e vinte e três, o banho às nove e trinta e sete, o retorno do patrão à meia-noite em ponto. “Eis um homem que certamente nunca viaja!”, pensou o bom francês com um grande suspiro de alívio.",
        ],
        glossaryMeanings: [
          "singular; excêntrico; incomum",
          "dispensar; demitir (um empregado)",
          "um criado; mordomo; empregado doméstico",
          "atrasar (relógio)",
          "um horário; grade de atividades",
          "o alívio",
        ],
      },
      {
        subtitle: "Vinte mil libras sobre a mesa",
        paragraphTranslations: [
          "Naquela noite, no Reform Club, Phileas Fogg jogava sua partida habitual de whist com cinco parceiros respeitáveis. Entre uma rodada e outra, a conversa se animou em torno de um roubo espetacular cometido três dias antes no Banco da Inglaterra: um indivíduo elegante levara cinquenta e cinco mil libras em notas antes de sumir sem deixar rastro.",
          "O engenheiro Andrew Stuart afirmou que o ladrão teria dificuldade para fugir, pois a terra já estava bem pequena graças às ferrovias e aos navios a vapor. Fogg respondeu com calma que, de fato, segundo um quadro publicado naquela mesma manhã no jornal, agora era possível dar a volta ao mundo em exatamente oitenta dias.",
          "Stuart caiu na gargalhada: “Na teoria, senhor Fogg! Mas o senhor esquece o mau tempo, os ventos contrários, os naufrágios e os trens atrasados!” Sem alterar a voz, Fogg sustentou que o imprevisto não existia quando se calculava bem. Picado nos brios, Stuart lançou-lhe um desafio: “Aposto quatro mil libras que uma viagem dessas é impossível!”",
          "O silêncio caiu de imediato sobre o salão. Phileas Fogg pousou as cartas e declarou em tom perfeitamente sereno: “Tenho vinte mil libras depositadas em meus banqueiros; arrisco-as de bom grado.” Os colegas aceitaram a aposta e a registraram num caderno. Fogg consultou o calendário: “O trem para Dover parte às oito e quarenta e cinco. Embarcarei nele hoje mesmo e estarei de volta a este salão no sábado, 21 de dezembro, à mesma hora!”",
        ],
        glossaryMeanings: [
          "um paquete a vapor; navio a vapor",
          "um naufrágio",
          "o imprevisto; o inesperado",
          "atingido no orgulho; provocado",
          "um desafio",
          "uma aposta",
        ],
      },
      {
        subtitle: "Partida às oito e quarenta e cinco",
        paragraphTranslations: [
          "Às sete e vinte e cinco, Phileas Fogg abriu a porta de sua casa em Savile Row. Passepartout, que acabara de decorar sua rotina, desceu às pressas, pasmo ao ver o patrão voltar quatro horas antes do previsto. “Partimos em dez minutos para Dover e Calais”, anunciou Fogg sem demonstrar emoção. “Vamos dar a volta ao mundo em oitenta dias.”",
          "“A volta ao mundo!”, repetiu Passepartout, de olhos arregalados de espanto. Mas não havia um segundo a perder: nada de baús nem malas grandes, apenas uma bolsa de viagem com duas camisas de lã e três pares de meias para cada um. “Compraremos o resto pelo caminho”, explicou Fogg, colocando sob o braço do criado um maço grosso de vinte mil libras em notas novas.",
          "Em poucos minutos chegaram à estação de Charing Cross, onde os cinco membros do Reform Club haviam ido assistir à partida. Na hora de embarcar no vagão, Passepartout empalideceu de repente: na correria, tinha esquecido de apagar o bico de gás do seu quarto! “Muito bem, meu rapaz”, respondeu Fogg imperturbável, “vai queimar por sua conta.”",
          "Às oito e quarenta e cinco em ponto, um apito rasgou a noite londrina e o trem arrancou pela neblina rumo ao Canal da Mancha. Fogg abriu tranquilamente seu guia ferroviário, sem saber que a polícia da Scotland Yard já suspeitava que ele fosse o ladrão do Banco da Inglaterra. A grande corrida contra o relógio acabava de começar.",
        ],
        glossaryMeanings: [
          "às pressas; precipitadamente",
          "um baú de viagem; mala grande",
          "um maço (de dinheiro)",
          "um bico de gás; lampião a gás",
          "de modo imperturbável; com total calma",
          "suspeitar; desconfiar",
        ],
      },
    ],
  },

  // =========================================================================
  // FRENCH MULTI-GENRE ORIGINAL MINI-BOOKS (2 books, 4 chapters each)
  // =========================================================================
  "fr-orig-montmartre-atelier": {
    portugueseTitle: "O Ateliê Esquecido de Montmartre",
    blurb:
      "Ao inventariar um ateliê envidraçado esquecido nas ladeiras de Montmartre, uma jovem restauradora descobre um esboço escondido de 1924 e uma pintora apagada da história.",
    chapters: [
      {
        subtitle: "Sob a claraboia empoeirada",
        paragraphTranslations: [
          "Havia quase quarenta anos ninguém abria o ateliê empoleirado no último andar do número 14 da rue Norvins, a dois passos da place du Tertre. Encarregada de fazer o inventário antes de uma reforma, Camille, jovem restauradora de quadros, gira a pesada chave de ferro na fechadura, que range longamente.",
          "Uma luz leitosa desce na mesma hora pela grande claraboia voltada para o norte. Por toda parte se empilham cavaletes de carvalho, tubos de tinta a óleo ressecados e pilhas de molduras douradas cobertas por uma fina poeira cinza. O cheiro antigo de terebintina e madeira seca ainda paira no ar parado.",
          "No fundo do cômodo, uma grande tela sem moldura retrata os telhados de Montmartre sob uma chuva de outono, pintados em tons de azul-ardósia e ocre quente. Ao erguê-la com cuidado para verificar o estado do chassi, Camille nota que o papel colado no verso está se soltando num canto.",
          "Entre a tela e a madeira, alguém enfiou uma folha dobrada em quatro. Camille a desdobra com cautela: é um desenho a carvão mostrando uma jovem diante do Sacré-Cœur, acompanhado por uma assinatura fina — “L. V., outubro de 1924” — e uma pequena etiqueta de latão gravada com “Armário 17, Passage des Abbesses”.",
        ],
        glossaryMeanings: [
          "uma claraboia; teto envidraçado",
          "um cavalete (de pintura)",
          "o chassi; armação de madeira da tela",
          "o carvão (para desenho)",
          "uma etiqueta; plaquinha",
        ],
      },
      {
        subtitle: "A pista do moldureiro",
        paragraphTranslations: [
          "Intrigada pela qualidade do traço, Camille desce a colina logo na manhã seguinte até a passage des Abbesses. Ali, espremida entre um armarinho e um café tranquilo, ainda resiste uma antiga oficina de molduras comandada pelo senhor Delacroix, um artesão de óculos redondos que conhece cada prédio do bairro.",
          "Quando Camille lhe mostra a etiqueta de latão, o senhor idoso sorri na hora. Antigamente, o avô dele alugava armários de madeira aos artistas sem dinheiro da colina para que pudessem guardar seus esboços protegidos da umidade. Ele puxa então um grosso livro de registro de capa verde da década de vinte.",
          "Seu dedo desliza devagar pelas linhas escritas em tinta roxa e para na página 42. “Armário 17: Lucie Valmont, retratista, 14 rue Norvins.” O senhor Delacroix franze a testa: esse nome não consta em nenhum grande museu e, no entanto, ele se lembra de que o avô admirava enormemente o talento dela.",
          "“Ela teve de entregar o ateliê em 1926 depois de uma briga feia com um negociante de arte que queria assinar as telas dela com nome de homem”, conta ele baixinho. “Antes de partir para Lyon, ela confiou uma pasta de desenhos ao curador do pequeno museu da vinha. Vá dar uma olhada nos arquivos deles, senhorita!”",
        ],
        glossaryMeanings: [
          "um moldureiro; artesão de molduras",
          "sem dinheiro; duro (coloquial)",
          "armazenar; guardar em depósito",
          "um livro de registro",
          "uma pasta de desenhos; portfólio artístico",
        ],
      },
      {
        subtitle: "A pasta esquecida",
        paragraphTranslations: [
          "Naquela mesma tarde, Camille atravessa o portão florido do museu de Montmartre, aninhado perto das vinhas que dominam a cidade. A arquivista, uma mulher animada chamada Hélène, aceita com entusiasmo vasculhar as estantes da reserva técnica dedicadas às doações dos anos vinte.",
          "Depois de uma hora de busca, elas localizam uma pasta rígida amarrada com uma fita preta quase desfiada, esquecida atrás de cartazes de cabaré. Ao abri-la sobre a grande mesa de madeira, Camille prende a respiração: lá dentro repousam doze guaches luminosos retratando as escadarias, as lavadeiras e os músicos de rua da colina.",
          "Um caderno fino acompanha as obras. Com letra firme, Lucie Valmont explica ali por que escondeu seu autorretrato a carvão atrás da grande tela de chuva: “Se alguém reencontrar um dia meus telhados azuis, que saiba que esta mão não pertencia a nenhum mestre famoso, mas a uma mulher livre.”",
          "Hélène alterna o olhar entre os guaches e a foto do quadro grande que Camille tirou no celular. As pinceladas são idênticas, vivas e vibrantes. Pela primeira vez em um século, a tela anônima da rue Norvins recupera enfim seu verdadeiro nome.",
        ],
        glossaryMeanings: [
          "uma estante; prateleiras de arquivo",
          "desfiado; puído nas bordas",
          "um autorretrato",
          "uma pincelada",
          "anônimo; sem assinatura",
        ],
      },
      {
        subtitle: "A luz reencontrada",
        paragraphTranslations: [
          "Durante seis semanas, Camille trabalha com paciência infinita em seu laboratório. Com cotonetes embebidos num solvente suave, ela retira camada por camada o verniz amarelado que ofuscava a tela de 1924. Pouco a pouco, o azul profundo da chuva e o dourado pálido dos lampiões recuperam todo o seu brilho original.",
          "Num sábado à noite em outubro, quase cem anos exatos depois da data inscrita no carvão, o museu inaugura uma pequena exposição intitulada “Lucie Valmont, a cor de Montmartre”. A tela restaurada reina no centro da sala, cercada pelos doze guaches e pelo desenho que deu início a tudo.",
          "O senhor Delacroix veio assistir da primeira fila, orgulhoso como se estivesse apresentando uma amiga de infância. Ao lado dele está uma sobrinha-bisneta de Lucie, que veio de propósito de Lyon depois de ler uma reportagem no jornal: ela quase nada sabia sobre essa antepassada pintora e enxuga uma lágrima discreta diante do quadro.",
          "Ao sair do museu sob uma chuva fina, Camille ergue os olhos para os telhados molhados que reluzem em volta do Sacré-Cœur. As fachadas parecem exatamente do mesmo tom da tela. Ela sorri: certos segredos ficam apenas esperando uma mão atenta que os devolva à luz do dia.",
        ],
        glossaryMeanings: [
          "ofuscar; embaçar; tirar o brilho",
          "um poste de iluminação; lampião de rua",
          "desencadear; dar início a",
          "de propósito; especialmente para isso",
          "uma antepassada; ancestral feminina",
        ],
      },
    ],
  },

  "fr-orig-phare-bretagne": {
    portugueseTitle: "O Guardião do Farol das Brumas",
    blurb:
      "Num promontório selvagem da Bretanha, um jovem aprendiz de faroleiro descobre que a velha lanterna guia muito mais do que barcos de pesca através do nevoeiro prateado de inverno.",
    chapters: [
      {
        subtitle: "A ponta de granito",
        paragraphTranslations: [
          "Bem na extremidade do Finistère, onde a charneca termina em falésias escuras, ergue-se o Farol das Brumas. Sua torre de granito cinza domina as ondas do Atlântico há mais de dois séculos. É ali que Erwan, de dezenove anos, veio passar seu primeiro inverno como aprendiz ao lado do velho guardião Yannick.",
          "Nas primeiras semanas, a rotina parece simples e exigente. Todas as manhãs, Erwan sobe os cento e oitenta degraus da escada em caracol para lustrar os cobres, limpar os vidros cobertos de maresia salgada e conferir as reservas de óleo. Yannick fala pouco, mas seus gestos têm uma precisão notável.",
          "Numa noite de novembro, enquanto o mar está estranhamente liso, um nevoeiro de um branco prateado sobe devagar do horizonte. Ao contrário das brumas comuns, esse brilha levemente sob a lua e exala um aroma suave de sal e madeira velha molhada. No mesmo instante, a agulha da bússola sobre a mesa começa a girar sem parar.",
          "Yannick pousa sua caneca de chá fumegante e olha sério pela janela. “A bruma das lembranças chegou mais cedo este ano”, murmura ele. “Venha comigo até a lanterna, Erwan. É hora de você ver o que este farol protege de verdade.”",
        ],
        glossaryMeanings: [
          "a charneca; vegetação costeira rasteira",
          "uma falésia; penhasco costeiro",
          "uma escada em caracol",
          "a maresia; respingos de água do mar",
          "lustrar; polir com capricho",
        ],
      },
      {
        subtitle: "As velas de silêncio",
        paragraphTranslations: [
          "No alto da torre, Yannick tira de um baú de carvalho um prisma de âmbar esculpido, transparente como mel, e o fixa com delicadeza diante da grande lente de vidro. Assim que o facho dourado atravessa o nevoeiro prateado, a noite parece de súbito se abrir como uma cortina de teatro.",
          "Espantado, Erwan apoia-se na balaustrada. Lá fora, deslizando sem ruído sobre as águas calmas, avançam três pequenos barcos antigos de velas translúcidas. Nenhum motor ronca; ouve-se apenas a risada distante de um marinheiro, uma velha canção bretã e o tilintar discreto de um sino de bordo.",
          "“Não são fantasmas que querem fazer mal”, explica Yannick com voz suave. “São navios perdidos outrora na tempestade e os pensamentos que os marinheiros quiseram mandar de volta para casa. Enquanto o prisma de âmbar gira, eles reconhecem a costa e encontram paz até o próximo inverno.”",
          "Erwan sente um arrepio de encantamento percorrer suas costas. Um dos pequenos veleiros se aproxima da falésia, sua lanterna pisca duas vezes como um obrigado silencioso e depois ele se desfaz devagar em gotículas douradas dentro da luz do farol.",
        ],
        glossaryMeanings: [
          "o âmbar",
          "uma lente",
          "a balaustrada; parapeito",
          "prejudicar; fazer mal",
          "dissolver-se; desfazer-se aos poucos",
        ],
      },
      {
        subtitle: "A tempestade de janeiro",
        paragraphTranslations: [
          "Um mês depois, uma violenta tempestade de inverno se abate sobre a Bretanha. O vento uiva em volta do farol com uma força assustadora e lança punhados de espuma até as janelas do terceiro andar. Por azar, ao descer para buscar combustível, Yannick escorrega num degrau úmido e torce gravemente o tornozelo.",
          "Mal Erwan o ajuda a se deitar na beliche e um estalo surdo ecoa lá no topo da torre. A luz dourada oscila e se apaga de uma vez. Pela escotilha, já se avista o brilho prateado da bruma misturando-se às ondas enfurecidas, enquanto duas grandes silhuetas de veleiros derivam perigosamente na direção dos recifes.",
          "“O mecanismo de rotação travou com o gelo!”, grita Yannick, impotente. “Erwan, não consigo mais subir. Você precisa destravar a engrenagem e reacender o pavio antes que eles se percam nas pedras!” O jovem aprendiz agarra logo a caixa de ferramentas e dispara escada acima na escuridão.",
          "Sob seus passos, a torre inteira vibra ao compasso das investidas do oceano. Sem fôlego, com as mãos dormentes de frio, Erwan alcança enfim a sala da lanterna. Uma crosta espessa de geada trava a roda dentada de latão, e o vento que entra por um vidro rachado apaga seus dois primeiros fósforos.",
        ],
        glossaryMeanings: [
          "a espuma do mar",
          "torcer o tornozelo",
          "um recife; rochedo costeiro",
          "uma engrenagem",
          "a geada; camada de gelo fino",
        ],
      },
      {
        subtitle: "A passagem da luz",
        paragraphTranslations: [
          "Erwan respira fundo para afastar o pânico. Com um cinzel de ferro, quebra cuidadosamente o gelo preso entre os dentes do mecanismo e derrama algumas gotas de óleo morno. Com um gemido metálico tranquilizador, o grande suporte da lente volta devagar a girar.",
          "Só lhe resta um único fósforo. Erwan tira a jaqueta de lã para proteger a lâmpada da corrente de ar, risca a ponta de enxofre e prende a respiração: uma chama viva salta e incendeia o pavio! No mesmo instante, o feixe de âmbar varre o oceano negro e corta a tempestade como uma espada de sol.",
          "Através dos vidros escorrendo chuva, Erwan vê os dois grandes navios prateados corrigirem a rota no último instante. Passam ao largo dos recifes, saúdam a torre com três piscadas calorosas e depois se apagam suavemente na noite serenada. Aos poucos, até o vento parece abaixar o tom.",
          "Ao amanhecer, quando o sol pálido de inverno ilumina as falésias tranquilas, Yannick estende ao aprendiz a pequena chave de latão do baú de âmbar. “Você já não é um simples aprendiz, Erwan”, diz ele com um sorriso calmo. “Este farol encontrou seu novo guardião.”",
        ],
        glossaryMeanings: [
          "uma corrente de ar",
          "um pavio (de lampião ou vela)",
          "varrer; percorrer amplamente",
          "corrigir o rumo; ajustar a rota",
          "a troca de turno; passagem de bastão",
        ],
      },
    ],
  },

  // =========================================================================
  // FRENCH MULTI-GENRE SHORT READS (6 standalone pieces, 1 chapter each)
  // =========================================================================
  "fr-short-chat-librairie": {
    portugueseTitle: "O Gato da Livraria de Bordeaux",
    blurb:
      "Numa ensolarada livraria independente de Bordeaux, um gato ruivo chamado Montaigne tem um talento silencioso para ajudar leitores indecisos a encontrar o livro certo.",
    chapters: [
      {
        subtitle: "O Gato da Livraria de Bordeaux",
        paragraphTranslations: [
          "Numa ruazinha de paralelepípedos no centro de Bordeaux se esconde uma livraria independente cheia de charme. Suas estantes de madeira sobem até o teto e têm um cheiro gostoso de papel novo. Entre os romances e os livros de poesia vive Montaigne, um gatão ruivo de olhos verdes que recebe todos os visitantes com tranquilidade.",
          "Montaigne adora tirar uma soneca em cima da pilha de livros de história, bem ao lado da janela ensolarada. Mas assim que um leitor parece hesitar tempo demais diante de uma seção, o gato se levanta, espreguiça-se devagar e caminha entre as pernas da pessoa até uma prateleira exata. Os clientes assíduos dizem rindo que ele é o melhor livreiro da cidade.",
          "Na terça-feira à tarde, um estudante tímido entrou procurando um presente para a avó, mas não tinha a menor ideia do que escolher. Montaigne veio se sentar diante de um pequeno romance de viagem de capa azul e apoiou a pata em cima dele ronronando. O estudante leu a primeira página, abriu um sorriso e comprou o livro na hora.",
          "À noite, quando a dona fecha as venezianas de madeira, Montaigne sempre ganha alguns petiscos e um longo carinho. Graças a ele, muita gente entra primeiro para dar um oi ao gato e acaba saindo com uma bela história debaixo do braço.",
        ],
        glossaryMeanings: [
          "calçado de pedras; de paralelepípedos",
          "uma estante; prateleira",
          "uma coletânea; antologia (de poemas ou contos)",
          "espreguiçar-se; alongar-se",
          "um cliente frequente; frequentador assíduo",
          "as venezianas; folhas de janela",
        ],
      },
    ],
  },

  "fr-short-train-nuit": {
    portugueseTitle: "O Trem Noturno para Nice",
    blurb:
      "Embarcando no trem-leito em Paris numa noite chuvosa, um viajante troca a pressa da cidade por boas conversas e acorda diante do azul do Mediterrâneo.",
    chapters: [
      {
        subtitle: "O Trem Noturno para Nice",
        paragraphTranslations: [
          "Às nove da noite, a estação Paris-Austerlitz está calma e um pouco misteriosa sob a garoa fina. Com minha mochilinha, embarco no trem noturno azul que segue para o sul. Minha cabine tem quatro beliches simples, cada um equipado com um travesseiro limpo, um cobertor quentinho e uma garrafinha de água.",
          "Antes da partida, puxo conversa com minha companheira de viagem, uma professora de música aposentada que vai visitar a filha perto do mar. Ela tira uma garrafa térmica de chá de verbena e me oferece gentilmente um copo quente. Enquanto o trem deixa Paris sem solavancos, conversamos sobre livros, viagens e lembranças de verão.",
          "Por volta das onze da noite, apagamos a luz principal para dormir. Deitado no beliche de cima, escuto o ritmo constante dos trilhos, que parece uma cantiga de ninar. Pela fresta da cortina, avisto de vez em quando as luzes distantes de um vilarejo adormecido; depois fecho os olhos e durmo profundamente.",
          "Quando o cobrador bate de leve na porta às sete horas, uma luz dourada já entra na cabine. Levanto a persiana e descubro um espetáculo maravilhoso: o mar Mediterrâneo brilha bem ao lado da ferrovia, cercado de rochas vermelhas e palmeiras. Viajar de noite é mesmo como acordar em outro mundo.",
        ],
        glossaryMeanings: [
          "um beliche; leito de trem",
          "fazer amizade; conhecer alguém",
          "um chá de ervas; infusão",
          "sem solavancos; suavemente",
          "o fiscal; condutor do trem",
          "a persiana; cortina de enrolar",
        ],
      },
    ],
  },

  "fr-short-fromagerie": {
    portugueseTitle: "Os Segredos da Queijaria da Vila",
    blurb:
      "Dentro de uma queijaria de pedra nas montanhas do Jura, uma queijeira artesanal revela como as estações, o leite e a paciência moldam cada peça de queijo.",
    chapters: [
      {
        subtitle: "Os Segredos da Queijaria da Vila",
        paragraphTranslations: [
          "No coração de um pequeno vilarejo do Jura, o sininho da queijaria Bernard tilinta já às oito da manhã. Lá dentro, atrás do grande balcão de mármore fresco, dezenas de queijos de cascas douradas, acinzentadas ou aveludadas formam um quadro apetitoso. O aroma rico do leite, da adega e das ervas da montanha recebe os clientes logo na entrada.",
          "Nesta manhã, Madame Bernard aceita me mostrar o cômodo do qual mais se orgulha: a cave de maturação, situada sob a loja. Ali, num frescor úmido e silencioso, pesadas peças redondas de comté repousam sobre tábuas de abeto cru. “A madeira respira junto com o queijo”, explica ela. “É ela que dá à massa o seu caráter suave e amendoado.”",
          "Ela me ensina que o sabor muda totalmente conforme a estação. Um queijo feito com leite de verão, quando as vacas pastam flores silvestres nas pastagens de altitude, tem cor amarelo-dourada e aromas frutados. No inverno, quando os animais comem feno seco no estábulo, a massa fica mais pálida e mais cremosa.",
          "Antes de eu ir embora, ela corta uma lasca fina de um comté maturado por vinte e quatro meses e me oferece na ponta da faca. Saboreando-o devagar, descubro pequenos cristais crocantes e um gosto de manteiga morna. Compreender esse ofício paciente é quase como ler a paisagem de uma região inteira numa só mordida.",
        ],
        glossaryMeanings: [
          "a casca (de queijo ou pão)",
          "a maturação; cura (de queijo)",
          "uma peça grande e redonda (de queijo)",
          "as pastagens de montanha",
          "o feno",
          "o saber-fazer; ofício tradicional",
        ],
      },
    ],
  },

  "fr-short-lettre-grenier": {
    portugueseTitle: "Uma Carta no Sótão",
    blurb:
      "Arrumando um sótão na Normandia com o avô num domingo chuvoso, Léa descobre uma carta de 1968 que nunca foi enviada, escondida num velho estojo de acordeão.",
    chapters: [
      {
        subtitle: "Uma Carta no Sótão",
        paragraphTranslations: [
          "Num domingo chuvoso de outono, Léa ajuda o avô Marcel a arrumar o sótão da velha casa dele na Normandia. Entre malas de couro e pilhas de jornais antigos, ela encontra um estojo preto bem pesado. “É o meu velho acordeão dos anos sessenta”, sorri Marcel. “Achei que tinha dado ele embora há muito tempo!”",
          "Ao abrir o compartimento interno feito para guardar partituras, Léa avista um envelope azul-claro, amarelado pelo tempo, que nunca recebeu selo. Traz um endereço em Lyon e o nome de uma certa Claire Aubert, com a data de 14 de julho de 1968. O rosto de Marcel se ilumina de repente com uma emoção inesperada.",
          "Ele conta em segredo à neta que Claire era a pianista de uma pequena orquestra de verão na qual ele tocava aos vinte anos. Depois de um último baile à beira-mar, ele havia escrito aquela carta para propor que tocassem juntos em Paris, mas ficou com tanto medo de levar um não que a guardou no estojo. “Às vezes a gente carrega timidezes que duram cinquenta anos”, murmura ele.",
          "Curiosa e decidida, Léa faz algumas buscas na internet naquela mesma noite e encontra o rastro de uma escola de música em Lyon fundada por uma Claire Aubert. Três dias depois, chega por telefone uma resposta calorosa: Claire se lembrava perfeitamente do acordeonista normando e convida Marcel e Léa para irem tocar um dueto no mês seguinte.",
        ],
        glossaryMeanings: [
          "o sótão",
          "um estojo (de instrumento)",
          "selado (envelope ou carta)",
          "confidenciar; contar em segredo",
          "levar um não; receber uma recusa",
          "encontrar o rastro de; localizar",
        ],
      },
    ],
  },

  "fr-short-villes-sans-voitures": {
    portugueseTitle: "Imaginar Nossas Cidades Sem Carros",
    blurb:
      "À medida que mais cidades francesas transformam seus centros históricos em áreas de pedestres, o que muda quando as ruas pertencem a caminhantes, ciclistas e árvores — e que desafios permanecem?",
    chapters: [
      {
        subtitle: "Imaginar Nossas Cidades Sem Carros",
        paragraphTranslations: [
          "Há cerca de vinte anos, muitas cidades francesas vêm transformando profundamente seus centros históricos. Em Estrasburgo, em Nantes ou ainda nas margens do Sena em Paris, avenidas outrora tomadas por congestionamentos deram lugar a pedestres, ciclovias e cafés ao ar livre à sombra das árvores. Esse movimento responde tanto à urgência climática quanto ao desejo de recuperar um ambiente urbano mais sereno.",
          "Os benefícios desses bairros mais calmos são sentidos rapidamente no dia a dia. Menos motores significam não apenas um ar mais saudável, mas também uma queda impressionante no ruído urbano: volta-se a ouvir conversas, passos sobre o calçamento e o canto dos pássaros nas praças. Além disso, ao contrário dos receios iniciais, muitos comércios de bairro percebem que os transeuntes passeiam com mais calma quando se sentem seguros.",
          "No entanto, reduzir o espaço destinado ao automóvel ainda provoca debates intensos, sobretudo entre os moradores das áreas periféricas. Para quem vive longe das linhas de bonde ou metrô, o carro costuma continuar indispensável para ir ao trabalho ou levar os filhos à escola. Da mesma forma, prestadores de serviço, entregadores e pessoas com mobilidade reduzida lembram que uma cidade sem carros nunca deve se tornar uma cidade inacessível.",
          "O desafio, portanto, não é colocar motoristas contra ciclistas, mas criar alternativas confiáveis e justas antes de fechar as ruas. Investindo em transporte público regular, estacionamentos integrados eficientes e áreas verdes acessíveis a todos, nossas cidades podem ficar menos barulhentas sem deixar ninguém para trás.",
        ],
        glossaryMeanings: [
          "as margens (de um rio)",
          "um congestionamento; engarrafamento",
          "passear sem pressa; flanar",
          "periférico; da região metropolitana externa",
          "o desafio; o que está em jogo",
          "um estacionamento integrado ao transporte público",
        ],
      },
    ],
  },

  "fr-short-festival-musique": {
    portugueseTitle: "A Festa da Música Sob a Chuva",
    blurb:
      "Quando uma pancada de chuva de verão interrompe os shows de 21 de junho em Lyon, um trio de jazz improvisado transforma uma galeria coberta no palco mais acolhedor da noite.",
    chapters: [
      {
        subtitle: "A Festa da Música Sob a Chuva",
        paragraphTranslations: [
          "Todo ano, em 21 de junho, a França inteira celebra a Fête de la Musique para dar boas-vindas ao verão. Naquela noite, em Lyon, as praças e ruas ficam cheias de bandas amadoras, corais e pessoas passeando animadas. Por volta das oito da noite, porém, nuvens cinzentas carregadas se formam sobre o Ródano e os primeiros pingos começam a cair.",
          "Em poucos minutos, um aguaceiro de verão obriga os músicos que tocavam ao ar livre a guardar depressa os violões e microfones. Com meus amigos, corremos para nos abrigar sob uma antiga galeria coberta perto da ópera. Ficamos um pouco decepcionados, achando que a noite já tinha chegado ao fim.",
          "De repente, porém, três jovens músicos refugiados no mesmo lugar abrem seus estojos: um saxofone, um acordeão e um contrabaixo. Sem amplificador nem palco, eles se olham, sorriem e começam a tocar um jazz animado. A acústica da galeria de pedra deixa a música incrivelmente calorosa e vibrante.",
          "Logo, cerca de cinquenta pessoas fecham seus guarda-chuvas e se aproximam para ouvir, marcando o ritmo com palmas. Um casal de idosos chega até a dançar no meio da passagem sob aplausos. Lá fora, a chuva continua caindo devagar, mas ninguém tem vontade de ir embora: é sem dúvida o show mais bonito do ano.",
        ],
        glossaryMeanings: [
          "um coral; coro",
          "abrigar-se; proteger-se da chuva",
          "uma galeria coberta; passagem coberta",
          "um contrabaixo acústico",
          "marcar o ritmo; acompanhar o compasso",
          "aplausos; palmas",
        ],
      },
    ],
  },
};
