import type { ReadingComprehensionQuestion } from "../graded-reading-types";

export const JP_CORE_COMPREHENSION: Record<string, ReadingComprehensionQuestion[][]> = {
  "jp-book-rainy-cat": [
    // Chapter 1: 雨の火曜日
    [
      {
        question: "Why is the narrator's stationery shop especially quiet on rainy days?",
        questionPt: "Por que a papelaria da narradora fica especialmente silenciosa nos dias de chuva?",
        options: [
          "The shopping street closes earlier whenever it rains.",
          "The narrator plays soft music inside during storms.",
          "Fewer customers visit the shop when it rains.",
          "Only neighborhood regulars stop by to buy postcards.",
        ],
        optionsPt: [
          "A rua comercial fecha mais cedo sempre que chove.",
          "A narradora coloca música suave durante as chuvas.",
          "Menos clientes visitam a loja quando está chovendo.",
          "Apenas moradores da vizinhança passam para comprar cartões-postais.",
        ],
        correctIndex: 2,
        explanation:
          "The passage directly states that because few customers come on rainy days (「雨の日はお客さんが少ないので」), the shop is very quiet.",
        explanationPt:
          "O texto afirma diretamente que, como há poucos clientes nos dias de chuva (「雨の日はお客さんが少ないので」), a loja fica muito silenciosa.",
      },
      {
        question: "What did the narrator do right after setting down the warm milk so the calico cat would come closer?",
        questionPt: "O que a narradora fez logo depois de colocar o leite morno para que a gata tricolor se aproximasse?",
        options: [
          "Stepped one pace back from the door.",
          "Closed the glass door and watched from inside.",
          "Gently lifted the damp cat onto the warm towel.",
          "Called softly to the cat from under the awning.",
        ],
        optionsPt: [
          "Deu um passo para trás, afastando-se da porta.",
          "Fechou a porta de vidro e observou de dentro.",
          "Colocou a gata molhada com cuidado sobre a toalha morna.",
          "Chamou a gata baixinho debaixo do toldo.",
        ],
        correctIndex: 0,
        explanation:
          "The calico cat slowly approached once the narrator took a step back (「わたしが一歩うしろにさがると」).",
        explanationPt:
          "A gata tricolor se aproximou devagar assim que a narradora deu um passo para trás (「わたしが一歩うしろにさがると」).",
      },
    ],
    // Chapter 2: 三時の約束
    [
      {
        question: "What did the calico cat do right before stepping inside the shop on Friday?",
        questionPt: "O que a gata tricolor fez logo antes de entrar na loja na sexta-feira?",
        options: [
          "Meowed loudly at the glass door until it opened.",
          "Finished the saucer of warm milk outside first.",
          "Looked up at the notebooks arranged on the shelf.",
          "Wiped her front paws on the warm towel.",
        ],
        optionsPt: [
          "Miou alto na porta de vidro até ela ser aberta.",
          "Bebeu todo o pires de leite morno do lado de fora primeiro.",
          "Ficou olhando para os cadernos arrumados na prateleira.",
          "Limpou as patinhas da frente na toalha morna.",
        ],
        correctIndex: 3,
        explanation:
          "The passage notes that the cat wiped her front paws on the towel before walking in (「まえあしをタオルでふいてから、ちいさな足音でお店の中に入ってきました」).",
        explanationPt:
          "O trecho conta que a gata limpou as patinhas da frente na toalha antes de entrar na loja (「まえあしをタオルでふいてから、ちいさな足音でお店の中に入ってきました」).",
      },
      {
        question: "Where did the cat settle down to nap after drinking all the milk?",
        questionPt: "Onde a gata se acomodou para cochilar depois de beber todo o leite?",
        options: [
          "On the warm towel right beside the glass door.",
          "On top of a wooden box next to the postcard rack.",
          "Behind the counter near the bottles of ink.",
          "Underneath the notebook shelf by the entrance.",
        ],
        optionsPt: [
          "Sobre a toalha morna bem ao lado da porta de vidro.",
          "Em cima de uma caixa de madeira ao lado da estante de cartões-postais.",
          "Atrás do balcão, perto dos vidros de tinta.",
          "Debaixo da prateleira de cadernos junto à entrada.",
        ],
        correctIndex: 1,
        explanation:
          "After finishing the milk, she closed her eyes comfortably on a wooden box beside the postcard shelf (「絵はがきの棚のよこにある木の箱の上で」).",
        explanationPt:
          "Depois de terminar o leite, ela fechou os olhos confortavelmente em cima de uma caixa de madeira ao lado da estante de cartões-postais (「絵はがきの棚のよこにある木の箱の上で」).",
      },
    ],
    // Chapter 3: あめちゃんの絵はがき
    [
      {
        question: "How did customers react whenever they saw Ame-chan in the shop on rainy days?",
        questionPt: "Como os clientes reagiam sempre que viam Ame-chan na loja nos dias de chuva?",
        options: [
          "Everyone, both schoolchildren and older women, broke into smiles.",
          "Some older customers felt startled before warming up to her.",
          "Neighborhood children asked if they could take her home.",
          "Customers lined up to buy postcards with her drawing.",
        ],
        optionsPt: [
          "Todos, tanto crianças da escola quanto senhoras, abriam um sorriso.",
          "Algumas clientes mais velhas se assustavam antes de se acostumar com ela.",
          "As crianças da vizinhança perguntavam se podiam levá-la para casa.",
          "Os clientes faziam fila para comprar cartões-postais com o desenho dela.",
        ],
        correctIndex: 0,
        explanation:
          "Both local schoolchildren and older women smiled upon seeing Ame-chan (「あめちゃんを見るとみんな笑顔になりました」).",
        explanationPt:
          "Tanto as crianças da vizinhança quanto as senhoras sorriam ao ver Ame-chan (「あめちゃんを見るとみんな笑顔になりました」).",
      },
      {
        question: "What made the narrator feel curious about Ame-chan in this chapter?",
        questionPt: "O que despertou a curiosidade da narradora sobre Ame-chan neste capítulo?",
        options: [
          "Why she only visited the shop on rainy afternoons.",
          "Why she sniffed the colored-pencil drawing so closely.",
          "Where she went home to every evening at five o'clock.",
          "Whether she already belonged to someone in the shopping street.",
        ],
        optionsPt: [
          "Por que ela só visitava a loja em tardes chuvosas.",
          "Por que ela cheirou tão de perto o desenho feito a lápis de cor.",
          "Para onde ela voltava todos os dias às cinco da tarde.",
          "Se ela já pertencia a alguém da rua comercial.",
        ],
        correctIndex: 2,
        explanation:
          "Because Ame-chan always left at five in the evening (「いつも夕方五時になると、かならず外へ出て行きます」), the narrator wondered where she went home (「どこに帰るんだろう」).",
        explanationPt:
          "Como Ame-chan sempre saía às cinco da tarde (「いつも夕方五時になると、かならず外へ出て行きます」), a narradora ficou curiosa sobre para onde ela ia (「どこに帰るんだろう」).",
      },
    ],
    // Chapter 4: 雨あがりのひみつ
    [
      {
        question: "Why did the narrator put up a 'Be right back' sign and follow Ame-chan outside?",
        questionPt: "Por que a narradora pendurou a placa de 'volto já' e seguiu Ame-chan lá fora?",
        options: [
          "Ame-chan seemed hurt after walking through the rain.",
          "Ame-chan kept pausing and looking back as if asking her to follow.",
          "Ame-chan ran toward the shrine carrying one of the towels.",
          "The narrator wanted to check if the rain had flooded the alley.",
        ],
        optionsPt: [
          "Ame-chan parecia machucada depois de andar na chuva.",
          "Ame-chan parava e olhava para trás várias vezes, como se pedisse para segui-la.",
          "Ame-chan correu em direção ao santuário levando uma das toalhas.",
          "A narradora queria ver se a chuva tinha alagado o beco.",
        ],
        correctIndex: 1,
        explanation:
          "Ame-chan walked a little, stopped, and looked back repeatedly (「少し歩いては立ち止まり、なんどもわたしをふりかえります」), as though saying 'Come with me' (「ついて来て」).",
        explanationPt:
          "Ame-chan andava um pouco, parava e olhava para trás repetidamente (「少し歩いては立ち止まり、なんどもわたしをふりかえります」), como se dissesse 'venha comigo' (「ついて来て」).",
      },
      {
        question: "What did the narrator find inside the small shed next to the old shrine?",
        questionPt: "O que a narradora encontrou dentro do pequeno depósito ao lado do antigo santuário?",
        options: [
          "A cozy blanket left behind by another neighbor.",
          "A wooden crate filled with dry towels and saucers.",
          "Another calico cat watching over the narrow lane.",
          "Three tiny kittens sleeping huddled in a cardboard box.",
        ],
        optionsPt: [
          "Um cobertor aconchegante deixado por outro vizinho.",
          "Um caixote de madeira cheio de toalhas secas e pires.",
          "Outra gata tricolor vigiando a ruela estreita.",
          "Três filhotes bem pequenos dormindo juntinhos numa caixa de papelão.",
        ],
        correctIndex: 3,
        explanation:
          "Peeking into the dry cardboard box, the narrator saw three palm-sized kittens fast asleep together (「手のひらほどの子ねこが三匹、ぴったりくっついてねむっていました」).",
        explanationPt:
          "Ao espiar dentro da caixa de papelão seca, a narradora viu três gatinhos do tamanho da palma da mão dormindo juntinhos (「手のひらほどの子ねこが三匹、ぴったりくっついてねむっていました」).",
      },
    ],
  ],

  "jp-book-forest-bakery": [
    // Chapter 1: 霧の朝と甘いにおい
    [
      {
        question: "Why did the narrator decide to stroll down the narrow lane beside the forest?",
        questionPt: "Por que a narradora decidiu caminhar pela ruela estreita ao lado da floresta?",
        options: [
          "They overslept, missed the 6:15 bus, and had two hours until the next one.",
          "They woke up early to photograph the white mist among the cedars.",
          "The innkeeper recommended the hillside lane as a morning shortcut.",
          "They heard about a hidden sunrise bakery from another traveler.",
        ],
        optionsPt: [
          "Ela dormiu demais, perdeu o ônibus das 6h15 e teria de esperar duas horas pelo próximo.",
          "Ela acordou cedo para fotografar a névoa branca entre os cedros.",
          "O dono da pousada recomendou a ruela da colina como um atalho matinal.",
          "Ela ouviu falar de uma padaria escondida por meio de outro viajante.",
        ],
        correctIndex: 0,
        explanation:
          "Having missed the 6:15 bus with two hours until the next one (「次のバスは二時間あとです」), the narrator chose to take a walk.",
        explanationPt:
          "Depois de perder o ônibus das 6h15 e ver que o próximo só passaria em duas horas (「次のバスは二時間あとです」), a narradora decidiu passear.",
      },
      {
        question: "What did the handwritten signboard outside the wooden building say about its hours?",
        questionPt: "O que a placa escrita à mão na entrada da construção de madeira dizia sobre o horário?",
        options: [
          "Open from 6:15 a.m. until midday every Sunday.",
          "Open only on misty mornings in the cedar hills.",
          "Open from sunrise until everything is sold out.",
          "Open from dawn until the afternoon bus arrives.",
        ],
        optionsPt: [
          "Aberta das 6h15 até o meio-dia todos os domingos.",
          "Aberta apenas nas manhãs de névoa na colina dos cedros.",
          "Aberta do nascer do sol até acabar o estoque.",
          "Aberta do amanhecer até a chegada do ônibus da tarde.",
        ],
        correctIndex: 2,
        explanation:
          "The sign read 'The Forest Bakery: from sunrise until sold out' (「森のパン屋・日の出から売り切れまで」).",
        explanationPt:
          "A placa dizia 'Padaria da Floresta: do nascer do sol até esgotar' (「森のパン屋・日の出から売り切れまで」).",
      },
    ],
    // Chapter 2: おじいさんの小さなオーブン
    [
      {
        question: "Why did the old baker look troubled after answering the phone?",
        questionPt: "Por que o senhor padeiro ficou preocupado depois de atender o telefone?",
        options: [
          "A flour delivery was delayed by the thick morning mist.",
          "His regular neighborhood helper caught a cold before the busy Sunday rush.",
          "Several customers called to cancel their Sunday bread orders.",
          "His small oven needed repairs before the next batch could bake.",
        ],
        optionsPt: [
          "A entrega de farinha atrasou por causa da névoa densa da manhã.",
          "A jovem da vizinhança que sempre o ajuda pegou um resfriado antes do movimento de domingo.",
          "Vários clientes ligaram cancelando os pedidos de pão do domingo.",
          "O pequeno forno precisava de conserto antes da próxima fornada.",
        ],
        correctIndex: 1,
        explanation:
          "He murmured that the neighbor who always helped him had caught a cold (「いつも手伝ってくれる近所の子が、かぜをひいてしまったそうだ」) right when many Sunday customers would arrive.",
        explanationPt:
          "Ele murmurou que a jovem vizinha que sempre o ajudava tinha pegado um resfriado (「いつも手伝ってくれる近所の子が、かぜをひいてしまったそうだ」) justo quando muitos clientes de domingo chegariam.",
      },
      {
        question: "What made it possible for the narrator to offer to help the baker?",
        questionPt: "O que permitiu que a narradora se oferecesse para ajudar o padeiro?",
        options: [
          "The narrator decided to stay an extra night in the town.",
          "The narrator had trained as a baker in the city.",
          "The baker offered to give the narrator a ride to the station.",
          "There was still an hour and a half left before the next bus.",
        ],
        optionsPt: [
          "A narradora decidiu ficar mais uma noite na cidade.",
          "A narradora já tinha experiência trabalhando como padeira na cidade.",
          "O padeiro ofereceu carona até a estação depois do expediente.",
          "Ainda faltava uma hora e meia para o próximo ônibus.",
        ],
        correctIndex: 3,
        explanation:
          "Checking their watch, the narrator saw there was still an hour and a half until the next bus (「次のバスまで、まだ一時間半あります」).",
        explanationPt:
          "Ao olhar o relógio, a narradora viu que ainda havia uma hora e meia até o próximo ônibus (「次のバスまで、まだ一時間半あります」).",
      },
    ],
    // Chapter 3: にぎやかな日曜日の朝
    [
      {
        question: "What did the narrator do while helping out during the busy Sunday morning?",
        questionPt: "O que a narradora fez para ajudar durante a movimentada manhã de domingo?",
        options: [
          "Shaped walnut bread dough and watched the small oven.",
          "Poured warm milk for hikers waiting outside the door.",
          "Packed freshly baked loaves into brown paper bags for customers.",
          "Arranged the wooden shelves and wiped down the counter.",
        ],
        optionsPt: [
          "Modelou a massa do pão de nozes e vigiou o forno pequeno.",
          "Serviu leite morno para os caminhantes que esperavam na porta.",
          "Colocou os pães recém-assados em sacos de papel pardo e entregou aos clientes.",
          "Organizou as prateleiras de madeira e limpou o balcão.",
        ],
        correctIndex: 2,
        explanation:
          "While the baker pulled loaves from the oven, the narrator packed them into brown paper bags and handed them to customers (「わたしは茶色い紙袋につめてお客さんへ渡しました」).",
        explanationPt:
          "Enquanto o padeiro tirava os pães do forno, a narradora os colocava em sacos de papel pardo e entregava aos clientes (「わたしは茶色い紙袋につめてお客さんへ渡しました」).",
      },
      {
        question: "How did the narrator feel while walking toward the bus stop at the end of the story?",
        questionPt: "Como a narradora se sentiu enquanto caminhava para o ponto de ônibus no final da história?",
        options: [
          "Glad to have missed the earlier bus after all.",
          "Anxious about whether the second bus would be on time.",
          "Too tired from the morning rush to enjoy the cinnamon bread.",
          "Sad that the morning mist had already disappeared.",
        ],
        optionsPt: [
          "Feliz por ter perdido o primeiro ônibus, afinal.",
          "Ansiosa para saber se o segundo ônibus passaria no horário.",
          "Cansada demais da correria da manhã para aproveitar o pão de canela.",
          "Triste porque a névoa da manhã já havia se dissipado.",
        ],
        correctIndex: 0,
        explanation:
          "Feeling the warmth of the paper bag in hand, the narrator thought how glad they were to have missed the bus (「バスに乗りおくれてよかったなと思いました」).",
        explanationPt:
          "Sentindo o calor do saco de papel nas mãos, a narradora pensou em como foi bom ter perdido o ônibus (「バスに乗りおくれてよかったなと思いました」).",
      },
    ],
  ],

  "jp-book-clock-tower": [
    // Chapter 1: 止まったままの針
    [
      {
        question: "According to the grandmother, why did the red-brick clock tower stop working ten years ago?",
        questionPt: "Segundo a avó, por que a torre do relógio de tijolos vermelhos parou de funcionar dez anos atrás?",
        options: [
          "The town replaced the bell with a modern harbor loudspeaker.",
          "Its gears stopped turning properly after a major typhoon.",
          "The watchmaker moved away from the seaside town.",
          "Salt air corroded the hands on the white clock face.",
        ],
        optionsPt: [
          "A cidade substituiu o sino por um alto-falante moderno no porto.",
          "Suas engrenagens deixaram de girar direito após um grande tufão.",
          "O relojoeiro se mudou da pequena cidade litorânea.",
          "A maresia corroeu os ponteiros do mostrador branco.",
        ],
        correctIndex: 1,
        explanation:
          "Grandmother explained that after a big typhoon ten years earlier, the gears stopped turning properly (「十年まえの大きな台風のあとに、歯車がうまく回らなくなってしまった」).",
        explanationPt:
          "A avó explicou que, depois de um grande tufão dez anos antes, as engrenagens deixaram de girar bem (「十年まえの大きな台風のあとに、歯車がうまく回らなくなってしまった」).",
      },
      {
        question: "What quiet wish began to grow in the narrator as she looked up at the silent tower?",
        questionPt: "Que desejo silencioso começou a surgir na narradora enquanto olhava para a torre calada?",
        options: [
          "To photograph the harbor from the top of the hill.",
          "To learn how to make cold barley tea like her grandmother.",
          "To spend every future summer living in the seaside town.",
          "To hear the clock tower's bell ring one more time.",
        ],
        optionsPt: [
          "Fotografar o porto do alto da colina.",
          "Aprender a preparar chá de cevada gelado como sua avó.",
          "Passar todos os verões futuros morando na cidade litorânea.",
          "Ouvir o som do sino da torre do relógio mais uma vez.",
        ],
        correctIndex: 3,
        explanation:
          "Gazing at the silent clock tower, the narrator felt a quiet wish to hear that bell once more (「もう一度あの鐘の音を聞いてみたい」).",
        explanationPt:
          "Observando a torre silenciosa, a narradora sentiu o desejo tranquilo de ouvir aquele sino novamente (「もう一度あの鐘の音を聞いてみたい」).",
      },
    ],
    // Chapter 2: 図書館の手描きノート
    [
      {
        question: "Beyond telling time, what vital purpose did the five o'clock bell serve according to the library notebook?",
        questionPt: "Além de marcar as horas, qual papel fundamental o sino das cinco cumpria segundo o caderno da biblioteca?",
        options: [
          "It guided offshore fishing boats back to harbor in thick evening mist.",
          "It signaled the closing of the fish market along the pier.",
          "It warned residents whenever a typhoon was heading toward the coast.",
          "It marked the changing of the tides for coastal swimmers.",
        ],
        optionsPt: [
          "Guiava os barcos de pesca de volta ao porto nos fins de tarde com névoa densa.",
          "Sinalizava o encerramento do mercado de peixes no cais.",
          "Alertava os moradores sempre que um tufão se aproximava da costa.",
          "Marcava a mudança das marés para quem frequentava a praia.",
        ],
        correctIndex: 0,
        explanation:
          "The notebook explained that on misty evenings, the five o'clock bell was a guidepost so fishing boats could return without getting lost (「船が迷わず帰るための道しるべだ」).",
        explanationPt:
          "O caderno explicava que, em tardes de névoa densa, o sino das cinco servia de guia para que os barcos voltassem sem se perder (「船が迷わず帰るための道しるべだ」).",
      },
      {
        question: "How did the narrator learn where to find Kenichi Morita?",
        questionPt: "Como a narradora descobriu onde encontrar Kenichi Morita?",
        options: [
          "Her grandmother recognized his name from the old harbor festival.",
          "His home address was stamped inside the front cover of the notebook.",
          "The librarian told her he still lived in the shopping street by the station.",
          "A local fisherman led her straight to Morita Watch Shop.",
        ],
        optionsPt: [
          "Sua avó reconheceu o nome dele dos antigos festivais do porto.",
          "O endereço residencial dele estava carimbado na capa do caderno.",
          "A bibliotecária informou que ele ainda morava na rua comercial perto da estação.",
          "Um pescador local a levou diretamente à Relojoaria Morita.",
        ],
        correctIndex: 2,
        explanation:
          "When the narrator asked the librarian (「図書館の司書さんにたずねると」), she learned Mr. Morita still lived in the shopping street near the station.",
        explanationPt:
          "Ao perguntar à bibliotecária (「図書館の司書さんにたずねると」), ela soube que o Sr. Morita ainda morava na rua comercial em frente à estação.",
      },
    ],
    // Chapter 3: 真鍮の鍵
    [
      {
        question: "Why had Mr. Morita not restarted the clock tower even though the broken part was already fixed?",
        questionPt: "Por que o Sr. Morita não tinha religado a torre do relógio mesmo já tendo consertado a peça?",
        options: [
          "He was waiting for official permission from the town hall.",
          "He had misplaced the heavy brass key inside his shop.",
          "He believed the fishermen no longer relied on the evening bell.",
          "Climbing the narrow spiral staircase alone had become too difficult for him.",
        ],
        optionsPt: [
          "Ele aguardava uma autorização oficial da prefeitura.",
          "Ele tinha perdido a pesada chave de latão dentro da loja.",
          "Ele achava que os pescadores não precisavam mais do sino da tarde.",
          "Subir sozinho a estreita escada em espiral havia se tornado difícil demais para ele.",
        ],
        correctIndex: 3,
        explanation:
          "Mr. Morita explained that although the part was repaired, climbing the narrow spiral staircase alone was now too hard (「あの狭いらせん階段をひとりでのぼるのが、もう難しくてね」).",
        explanationPt:
          "O Sr. Morita explicou que, embora a peça já estivesse consertada, subir sozinho a estreita escada em espiral tinha ficado difícil demais (「あの狭いらせん階段をひとりでのぼるのが、もう難しくてね」).",
      },
      {
        question: "What offer from the narrator encouraged Mr. Morita to try restarting the tower the next day?",
        questionPt: "Que oferta da narradora encorajou o Sr. Morita a tentar religar a torre no dia seguinte?",
        options: [
          "She offered to climb up alone while he gave instructions from below.",
          "She offered to carry his tools and climb the tower together with him.",
          "She promised to ask the librarian to bring extra lighting.",
          "She volunteered to repaint the white dial after the repair.",
        ],
        optionsPt: [
          "Ela se ofereceu para subir sozinha enquanto ele dava instruções lá de baixo.",
          "Ela se ofereceu para carregar as ferramentas e subir a torre junto com ele.",
          "Ela prometeu pedir à bibliotecária que levasse iluminação extra.",
          "Ela se voluntariou para repintar o mostrador branco após o conserto.",
        ],
        correctIndex: 1,
        explanation:
          "The narrator immediately offered to carry the tools and climb together (「わたしが道具を持ちます。いっしょに登りませんか？」), prompting Mr. Morita's firm nod.",
        explanationPt:
          "A narradora se ofereceu na hora para carregar as ferramentas e subir junto com ele (「わたしが道具を持ちます。いっしょに登りませんか？」), o que o fez concordar com firmeza.",
      },
    ],
    // Chapter 4: 港にひびく五時の鐘
    [
      {
        question: "What happened right after Mr. Morita cleaned off the dust, oiled the gears, and turned the brass key?",
        questionPt: "O que aconteceu logo depois que o Sr. Morita tirou a poeira, lubrificou as engrenagens e girou a chave de latão?",
        options: [
          "The five o'clock bell immediately rang out over the square.",
          "The clock hands spun rapidly back to the correct afternoon hour.",
          "A resonant tick-tock echoed and the large pendulum began to swing.",
          "The fishermen waiting below shouted up to celebrate.",
        ],
        optionsPt: [
          "O sino das cinco tocou imediatamente sobre a praça.",
          "Os ponteiros giraram depressa até acertar a hora da tarde.",
          "Um tique-taque grave ecoou e o grande pêndulo começou a balançar.",
          "Os pescadores que esperavam lá embaixo gritaram comemorando.",
        ],
        correctIndex: 2,
        explanation:
          "A heavy tick-tock rang out and the halted pendulum started swinging smoothly (「止まっていた大きな振り子がゆらりと揺れはじめました」).",
        explanationPt:
          "Um tique-taque encorpado ressoou e o grande pêndulo parado voltou a balançar suavemente (「止まっていた大きな振り子がゆらりと揺れはじめました」).",
      },
      {
        question: "How did the two fishing boats out at sea react when the five o'clock bell finally rang?",
        questionPt: "Como os dois barcos de pesca em alto-mar reagiram quando o sino das cinco finalmente tocou?",
        options: [
          "They sounded long ship horns as if answering the bell.",
          "They flashed their deck lanterns toward the hilltop tower.",
          "They turned straight back to the pier to greet Mr. Morita.",
          "They cut their engines to listen in silence across the golden water.",
        ],
        optionsPt: [
          "Eles soaram longas buzinas de navio como se respondessem ao sino.",
          "Eles piscaram as lanternas do convés na direção da torre na colina.",
          "Eles voltaram direto para o cais para cumprimentar o Sr. Morita.",
          "Eles desligaram os motores para ouvir em silêncio sobre o mar dourado.",
        ],
        correctIndex: 0,
        explanation:
          "From two offshore fishing boats, long horns echoed back as though in reply (「返事をするように長い汽笛が鳴りひびきました」).",
        explanationPt:
          "Dos dois barcos de pesca no mar, longos apitos ecoaram como se estivessem respondendo ao sino (「返事をするように長い汽笛が鳴りひびきました」).",
      },
    ],
  ],

  "jp-short-cafe": [
    [
      {
        question: "Which spot inside the little café is the narrator's favorite?",
        questionPt: "Qual lugar dentro da pequena cafeteria é o favorito da narradora?",
        options: [
          "A counter seat right across from the owner's kettle.",
          "The farthest seat right beside the window.",
          "The middle table beneath the brightest amber lamp.",
          "The corner chair next to the old wooden door.",
        ],
        optionsPt: [
          "Um banco no balcão bem em frente à chaleira do dono.",
          "O assento mais ao fundo, bem junto à janela.",
          "A mesa do meio, sob a luminária âmbar mais clara.",
          "A cadeira de canto ao lado da antiga porta de madeira.",
        ],
        correctIndex: 1,
        explanation:
          "The narrator explicitly names the farthest seat by the window as their favorite (「わたしのお気に入りは、窓ぎわのいちばん奥の席です」).",
        explanationPt:
          "A narradora indica expressamente que seu lugar favorito é o mais ao fundo, junto à janela (「わたしのお気に入りは、窓ぎわのいちばん奥の席です」).",
      },
      {
        question: "What alone begins to calm the narrator's hectic mood at the café?",
        questionPt: "O que, por si só, começa a acalmar o ritmo agitado da narradora na cafeteria?",
        options: [
          "Listening to the distant sound of trains outside the brick walls.",
          "Chatting with the owner about books and neighborhood news.",
          "Biting into the golden-brown thick-cut buttered toast.",
          "Watching the owner grind beans and slowly pour hot water.",
        ],
        optionsPt: [
          "Ouvir o som distante dos trens do lado de fora das paredes de tijolo.",
          "Conversar com o dono sobre livros e novidades do bairro.",
          "Morder a torrada grossa com manteiga bem dourada.",
          "Observar o dono moer os grãos e despejar a água quente devagar.",
        ],
        correctIndex: 3,
        explanation:
          "Simply watching the master grind beans and pour hot water slowly from a narrow-spout kettle calms their restless mood (「お湯をゆっくり注ぐ姿を見ているだけで、せわしい気持ちが落ち着いていきます」).",
        explanationPt:
          "Apenas observar o dono moer os grãos e despejar a água quente devagar pelo bule de bico fino já acalma o seu estado agitado (「お湯をゆっくり注ぐ姿を見ているだけで、せわしい気持ちが落ち着いていきます」).",
      },
      {
        question: "What is the narrator's main takeaway about stopping by this café on the way home?",
        questionPt: "Qual é a principal conclusão da narradora sobre passar nessa cafeteria no caminho de casa?",
        options: [
          "Having a quiet spot to drop in for twenty minutes is a modest everyday joy.",
          "Spending an entire evening there is the best way to finish work.",
          "Retro cafés near train stations are better than busy coffee chains.",
          "Thick buttered toast and jazz music make a great weekend breakfast.",
        ],
        optionsPt: [
          "Ter um lugar tranquilo onde parar por vinte minutos é uma pequena felicidade diária.",
          "Passar a noite inteira lá é a melhor forma de terminar o trabalho.",
          "Cafeterias retrô perto de estações são melhores que grandes redes.",
          "Torrada grossa com manteiga e jazz formam um ótimo café de fim de semana.",
        ],
        correctIndex: 0,
        explanation:
          "The narrator reflects that having a place to drop by on the way home is one of everyday life's quiet joys (「毎日のささやかな幸せだと思います」).",
        explanationPt:
          "A narradora reflete que ter um lugar para passar no caminho de casa é uma pequena felicidade do dia a dia (「毎日のささやかな幸せだと思います」).",
      },
    ],
  ],

  "jp-short-library": [
    [
      {
        question: "Why did the narrator end up going to the neighborhood library on Saturday afternoon?",
        questionPt: "Por que a narradora acabou indo à biblioteca do bairro na tarde de sábado?",
        options: [
          "The park trail was closed because of fallen branches.",
          "She needed to return two travel books before evening.",
          "A quiet rain began falling right after noon.",
          "She wanted to meet a friend at the wooden desks by the window.",
        ],
        optionsPt: [
          "A trilha do parque estava fechada por causa de galhos caídos.",
          "Ela precisava devolver dois livros de viagem antes de anoitecer.",
          "Uma chuva calma começou a cair logo depois do meio-dia.",
          "Ela queria encontrar uma amiga nas mesas de madeira perto da janela.",
        ],
        correctIndex: 2,
        explanation:
          "Although she had planned a walk in the park, gentle rain began just after noon (「昼すぎから静かな雨がふりはじめました」), so she walked to the library instead.",
        explanationPt:
          "Embora planejasse caminhar no parque, uma chuva calma começou logo após o meio-dia (「昼すぎから静かな雨がふりはじめました」), levando-a à biblioteca.",
      },
      {
        question: "Which two books did the narrator choose from the travel shelf?",
        questionPt: "Quais dois livros a narradora escolheu na estante de viagens?",
        options: [
          "A photo book of ocean islands and a book of short essays.",
          "A guidebook to northern towns and a volume of rain poems.",
          "An island map atlas and a magazine about historic parks.",
          "A travel diary and a novel set by the sea.",
        ],
        optionsPt: [
          "Um livro de fotos de ilhas no mar e um livro de ensaios curtos.",
          "Um guia de cidades do norte e um volume de poemas sobre chuva.",
          "Um atlas de ilhas e uma revista sobre parques históricos.",
          "Um diário de viagem e um romance ambientado à beira-mar.",
        ],
        correctIndex: 0,
        explanation:
          "From the travel shelves she selected a photo book of ocean islands and a book of short essays (「海の島の写真集と、短いエッセイの本をえらびました」).",
        explanationPt:
          "Na estante de viagens, ela escolheu um livro de fotos de ilhas no mar e um livro de ensaios curtos (「海の島の写真集と、短いエッセイの本をえらびました」).",
      },
      {
        question: "How did the narrator feel when walking home after two hours of reading?",
        questionPt: "Como a narradora se sentiu ao voltar para casa depois de duas horas lendo?",
        options: [
          "Disappointed that she had missed her Saturday stroll in the park.",
          "Worried that the rain might start pouring again before she arrived.",
          "Drowsy from sitting too long in the quiet, warm room.",
          "Refreshed and lighter in step with her borrowed book tucked in her bag.",
        ],
        optionsPt: [
          "Desapontada por ter perdido o passeio de sábado no parque.",
          "Preocupada que a chuva pudesse recomeçar antes de chegar em casa.",
          "Sonolenta por ficar tempo demais sentada na sala silenciosa.",
          "Renovada e com passos mais leves, carregando o livro emprestado na bolsa.",
        ],
        correctIndex: 3,
        explanation:
          "With the rain over and her borrowed book in her bag, she walked home with a lighter step (「少し軽い足どりで家へ帰りました」).",
        explanationPt:
          "Com a chuva encerrada e o livro emprestado na bolsa, ela voltou para casa com passos mais leves (「少し軽い足どりで家へ帰りました」).",
      },
    ],
  ],

  "jp-short-market": [
    [
      {
        question: "What was sold at the stall right next to the red tomatoes and fresh spinach?",
        questionPt: "O que era vendido na barraca bem ao lado dos tomates vermelhos e do espinafre fresco?",
        options: [
          "Sweet peaches and small local tangerines.",
          "Homemade strawberry jam and warm round bread.",
          "Hot roasted green tea and hand-sewn cloth bags.",
          "Freshly baked cinnamon rolls and bottled milk.",
        ],
        optionsPt: [
          "Pêssegos doces e pequenas tangerinas locais.",
          "Geleia de morango caseira e pães redondos quentinhos.",
          "Chá verde torrado quente e sacolas de pano costuradas à mão.",
          "Pães de canela recém-assados e leite engarrafado.",
        ],
        correctIndex: 1,
        explanation:
          "Right next door they were selling homemade strawberry jam and warm round bread (「となりでは手作りのいちごジャムと、あたたかい丸いパンを売っています」).",
        explanationPt:
          "Na barraca ao lado vendiam geleia de morango caseira e pães redondos quentinhos (「となりでは手作りのいちごジャムと、あたたかい丸いパンを売っています」).",
      },
      {
        question: "Why did the grandmother at the fruit stand add a small tangerine to the narrator's bag?",
        questionPt: "Por que a senhora da barraca de frutas colocou uma pequena tangerina na sacola da narradora?",
        options: [
          "Because one of the two peaches had a slight bruise.",
          "Because the narrator asked to try a tangerine before buying.",
          "As a friendly bonus for visiting the market early in the morning.",
          "Because she was closing her stall and giving away leftover fruit.",
        ],
        optionsPt: [
          "Porque um dos dois pêssegos estava um pouco machucado.",
          "Porque a narradora pediu para provar uma tangerina antes de comprar.",
          "Como um brinde simpático por ela ter chegado cedo à feira.",
          "Porque estava fechando a barraca e doando as frutas restantes.",
        ],
        correctIndex: 2,
        explanation:
          "Smiling, the fruit seller gave it as an extra for coming early in the morning (「朝早く来てくれたから、おまけだよ」).",
        explanationPt:
          "Sorrindo, a vendedora deu a tangerina de brinde por ela ter ido cedo de manhã (「朝早く来てくれたから、おまけだよ」).",
      },
      {
        question: "How did the narrator wrap up their visit to the Sunday morning market?",
        questionPt: "Como a narradora encerrou a visita à feira matinal de domingo?",
        options: [
          "By drinking a hot cup of roasted green tea at the tea stall.",
          "By sharing warm bread and jam on a bench beside the river.",
          "By buying a second cloth bag to hold the heavy vegetables.",
          "By chatting with the vegetable vendor until the tents closed.",
        ],
        optionsPt: [
          "Bebendo uma xícara quente de chá verde torrado na barraca de chá.",
          "Comendo pão quente com geleia em um banco à beira do rio.",
          "Comprando uma segunda sacola de pano para carregar os legumes pesados.",
          "Conversando com o feirante de legumes até as tendas fecharem.",
        ],
        correctIndex: 0,
        explanation:
          "At the end, the narrator had a warm cup of hojicha at the tea stall (「最後にお茶屋さんの屋台で、あたたかいほうじ茶を一杯飲みました」).",
        explanationPt:
          "Por fim, a narradora tomou uma xícara quente de hojicha na barraca de chá (「最後にお茶屋さんの屋台で、あたたかいほうじ茶を一杯飲みました」).",
      },
    ],
  ],

  "jp-short-train": [
    [
      {
        question: "How was the narrator's Friday evening train ride different from their usual routine?",
        questionPt: "Em que a viagem de trem da narradora na sexta-feira à tarde foi diferente da rotina habitual?",
        options: [
          "They left work much earlier to avoid rush-hour crowds.",
          "They boarded from the opposite platform to visit a friend.",
          "They stood by the window of a packed express train.",
          "They chose the uncrowded local train instead of the express.",
        ],
        optionsPt: [
          "Ela saiu do trabalho bem mais cedo para evitar a lotação.",
          "Ela embarcou na plataforma oposta para visitar um amigo.",
          "Ela viajou em pé junto à janela de um trem expresso lotado.",
          "Ela escolheu o trem local mais vazio em vez do expresso.",
        ],
        correctIndex: 3,
        explanation:
          "Normally they hurry home on the express, but that evening they chose the local train (「その日はなんとなく各駅停車をえらびました」).",
        explanationPt:
          "Normalmente ela volta depressa no expresso, mas naquele dia escolheu o trem parador (「その日はなんとなく各駅停車をえらびました」).",
      },
      {
        question: "What did the narrator see while the train crossed the iron river bridge?",
        questionPt: "O que a narradora viu enquanto o trem atravessava a ponte de ferro sobre o rio?",
        options: [
          "High school students jogging along the riverside trail.",
          "Shimmering water and the long shadow of someone walking a dog.",
          "Grocery shoppers waving from a small hilltop station.",
          "Warm kitchen lamps reflecting across the dark river surface.",
        ],
        optionsPt: [
          "Estudantes do ensino médio correndo pela trilha à beira do rio.",
          "A água brilhando e a sombra comprida de alguém passeando com um cachorro.",
          "Moradores com sacolas de compras acenando de uma pequena estação.",
          "Luzes quentes de cozinha refletidas na superfície escura do rio.",
        ],
        correctIndex: 1,
        explanation:
          "Crossing the bridge, they saw dazzling water and the long shadow of a person walking a dog on the embankment (「堤防を犬と歩く人の影が長くのびているのが見えました」).",
        explanationPt:
          "Ao cruzar a ponte, ela viu a água cintilante e a sombra longa de uma pessoa passeando com um cachorro no dique (「堤防を犬と歩く人の影が長くのびているのが見えました」).",
      },
      {
        question: "How did the narrator feel about getting home ten minutes later than usual?",
        questionPt: "Como a narradora se sentiu por chegar em casa dez minutos mais tarde do que o habitual?",
        options: [
          "Annoyed that stopping at every small station slowed them down.",
          "Relieved only because they had found an open corner seat.",
          "Pleased, because watching the sunset eased the whole week's fatigue.",
          "Surprised by how dark the hillside houses had already grown.",
        ],
        optionsPt: [
          "Incomodada porque parar em cada pequena estação atrasou a volta.",
          "Aliviada apenas por ter conseguido um assento livre no canto.",
          "Satisfeita, pois ver o pôr do sol aliviou o cansaço da semana inteira.",
          "Surpresa com o quanto as casas da colina já estavam escuras.",
        ],
        correctIndex: 2,
        explanation:
          "Thanks to gazing at the sunset on the swaying train, the week's exhaustion felt noticeably lighter (「一週間のつかれがすっと軽くなった気がしました」).",
        explanationPt:
          "Graças a admirar o pôr do sol no trem balançando, o cansaço da semana inteira pareceu ficar bem mais leve (「一週間のつかれがすっと軽くなった気がしました」).",
      },
    ],
  ],

  "jp-short-bookshop": [
    [
      {
        question: "What kind of book did the narrator discover in the corner of the travel shelf?",
        questionPt: "Que tipo de livro a narradora descobriu no canto da estante de viagens?",
        options: [
          "A small cloth-bound book of travel essays about northern seaside towns by train.",
          "An illustrated guide to autumn foliage near the university.",
          "A novel about a train conductor working along the northern coast.",
          "A vintage collection of railway timetables and coastal maps.",
        ],
        optionsPt: [
          "Um pequeno livro encadernado em tecido com ensaios de viagem de trem por cidades costeiras do norte.",
          "Um guia ilustrado sobre as folhas de outono perto da universidade.",
          "Um romance sobre um condutor de trem que trabalhava no litoral norte.",
          "Uma coletânea antiga de horários ferroviários e mapas costeiros.",
        ],
        correctIndex: 0,
        explanation:
          "It was a cloth-bound travelogue about touring northern seaside towns by train (「北の海辺の町を列車でめぐるエッセイです」).",
        explanationPt:
          "Era um pequeno livro de relatos de viagem encadernado em tecido sobre percorrer cidades litorâneas do norte de trem (「北の海辺の町を列車でめぐるエッセイです」).",
      },
      {
        question: "What fluttered out of the book when the narrator opened it on the park bench?",
        questionPt: "O que caiu de dentro do livro quando a narradora o abriu no banco do parque?",
        options: [
          "A handwritten postcard and a folded photo of the blue sea.",
          "A dried flower and a receipt from the secondhand bookshop.",
          "A pencil sketch of a train window and a dated bookmark.",
          "A pressed maple leaf and an old train ticket with a penciled note.",
        ],
        optionsPt: [
          "Um cartão-postal manuscrito e uma foto dobrada do mar azul.",
          "Uma flor seca e um recibo antigo do sebo.",
          "Um desenho a lápis da janela de um trem e um marcador datado.",
          "Uma folha prensada de bordo e uma passagem de trem antiga com uma anotação a lápis.",
        ],
        correctIndex: 3,
        explanation:
          "From the middle pages dropped a thin pressed maple leaf and an old ticket (「うすいもみじの押し葉と一枚の古い切符がひらりと落ちました」) bearing a short penciled note from fifteen years ago.",
        explanationPt:
          "Das páginas do meio caíram uma fina folha prensada de bordo e uma passagem antiga (「うすいもみじの押し葉と一枚の古い切符がひらりと落ちました」) com uma pequena anotação a lápis de quinze anos atrás.",
      },
      {
        question: "What quiet resolution did the narrator make after returning the items to their page?",
        questionPt: "Que decisão silenciosa a narradora tomou depois de guardar os objetos de volta na página?",
        options: [
          "To return the ticket to the bookshop in case the owner came back.",
          "To travel one day and see that blue northern sea herself.",
          "To look up who had ridden that train fifteen years earlier.",
          "To write her own travel essays on the back of future tickets.",
        ],
        optionsPt: [
          "Devolver a passagem ao sebo caso o antigo dono voltasse para buscá-la.",
          "Viajar um dia para ver aquele mar azul do norte com os próprios olhos.",
          "Procurar saber quem havia feito aquela viagem de trem quinze anos antes.",
          "Escrever seus próprios relatos de viagem no verso de futuras passagens.",
        ],
        correctIndex: 1,
        explanation:
          "After gently placing the leaf and ticket back, she resolved to go see that sea herself someday (「いつか自分もその海を見に行こうと心に決めました」).",
        explanationPt:
          "Depois de recolocar a folha e a passagem com cuidado, ela decidiu que um dia também iria ver aquele mar (「いつか自分もその海を見に行こうと心に決めました」).",
      },
    ],
  ],

  "jp-short-onsen": [
    [
      {
        question: "Why did the narrator take a local bus up into the mountains on a late-autumn Saturday?",
        questionPt: "Por que o narrador pegou um ônibus local subindo as montanhas em um sábado de fim de outono?",
        options: [
          "To photograph crimson maple leaves along the winding slope.",
          "To stay at a newly opened resort with riverside baths.",
          "Because he wanted to step away from the hustle and bustle of the city.",
          "Because he was visiting relatives who ran a fifty-year-old inn.",
        ],
        optionsPt: [
          "Para fotografar as folhas vermelhas de outono pela estrada sinuosa.",
          "Para se hospedar em um resort recém-inaugurado com banhos à beira do rio.",
          "Porque sentiu vontade de se afastar da agitação da cidade.",
          "Porque ia visitar parentes donos de uma pousada de cinquenta anos.",
        ],
        correctIndex: 2,
        explanation:
          "The opening line explains that he visited the mountain hot spring inn wanting to leave behind the city's bustle (「町の喧騒から離れたくなって」).",
        explanationPt:
          "A primeira frase explica que ele visitou a pousada termal nas montanhas por querer se afastar da agitação da cidade (「町の喧騒から離れたくなって」).",
      },
      {
        question: "What happened to the narrator's everyday concerns while soaking in the open-air bath?",
        questionPt: "O que aconteceu com as preocupações cotidianas do narrador enquanto relaxava no banho ao ar livre?",
        options: [
          "The cool mountain wind made him think about heading back indoors.",
          "The schedules and notifications that usually occupied him drifted far away.",
          "He started organizing his plans for the upcoming workweek in peace.",
          "The sight of fallen leaves reminded him of how quickly autumn was ending.",
        ],
        optionsPt: [
          "O vento frio da montanha o fez pensar em voltar logo para dentro.",
          "Os compromissos e notificações que costumavam preocupá-lo pareceram se afastar por completo.",
          "Ele começou a organizar com calma a agenda da semana seguinte.",
          "A visão das folhas caídas o lembrou de como o outono estava acabando rápido.",
        ],
        correctIndex: 1,
        explanation:
          "As his body warmed to the core, usual worries like schedules and notifications seemed to fade far away (「普段なら気になる予定や通知のことなど、すっかり遠のいていくように思えた」).",
        explanationPt:
          "Enquanto o corpo se aquecia por dentro, preocupações comuns como compromissos e notificações pareceram se distanciar completamente (「普段なら気になる予定や通知のことなど、すっかり遠のいていくように思えた」).",
      },
      {
        question: "How did the narrator spend twilight after getting out of the hot spring?",
        questionPt: "Como o narrador passou o entardecer depois de sair das águas termais?",
        options: [
          "Walked down to the bus stop to watch the first star appear.",
          "Ate an autumn dinner indoors while listening to the river.",
          "Drank hot green tea while gazing at the crimson maple trees.",
          "Sat on the veranda in a yukata, slowly savoring chilled bancha tea.",
        ],
        optionsPt: [
          "Caminhou até o ponto de ônibus para ver a primeira estrela surgir.",
          "Jantou dentro da pousada enquanto ouvia o barulho do riacho.",
          "Tomou chá verde quente admirando as árvores vermelhas de outono.",
          "Sentou-se na varanda de yukata, saboreando devagar um chá bancha gelado.",
        ],
        correctIndex: 3,
        explanation:
          "After the bath, he slipped on a yukata, sat on the veranda, and slowly enjoyed chilled bancha tea (「浴衣をはおって縁側に腰掛け、冷えた番茶をゆっくり味わう」).",
        explanationPt:
          "Depois do banho, ele vestiu um yukata, sentou-se na varanda e saboreou devagar o chá bancha gelado (「浴衣をはおって縁側に腰掛け、冷えた番茶をゆっくり味わう」).",
      },
    ],
  ],

  "jp-book-kyoto-mystery": [
    // Chapter 1: 止まった振り子
    [
      {
        question: "Why did the woman bring the old wall clock into the grandfather's antique shop?",
        questionPt: "Por que a mulher levou o antigo relógio de parede ao antiquário do avô?",
        options: [
          "To sell it alongside wooden boxes from her uncle's room.",
          "To ask whether a clock stopped for forty years could be repaired.",
          "To find out where its brass pendulum had originally been made.",
          "To have the grandfather open a jammed wooden panel on the back.",
        ],
        optionsPt: [
          "Para vendê-lo junto com caixas de madeira do quarto do tio.",
          "Para perguntar se um relógio parado há quarenta anos poderia ser consertado.",
          "Para descobrir onde o pêndulo de latão havia sido fabricado.",
          "Para pedir ao avô que abrisse a tampa traseira emperrada.",
        ],
        correctIndex: 1,
        explanation:
          "She said she had found it while tidying her uncle's room and asked if a clock stopped for forty years could be fixed (「四十年も止まったままなのですが、直せますか」).",
        explanationPt:
          "Ela contou que o encontrou arrumando o quarto do tio e perguntou se o relógio, parado há quarenta anos, tinha conserto (「四十年も止まったままなのですが、直せますか」).",
      },
      {
        question: "What slipped out when the grandfather gently opened the clock's rear cover?",
        questionPt: "O que escorregou para fora quando o avô abriu com cuidado a tampa traseira do relógio?",
        options: [
          "A tiny brass winding key wrapped in tissue paper.",
          "A faded black-and-white photograph of her uncle.",
          "A folded repair receipt from forty years earlier.",
          "A slightly faded, still-sealed pale blue envelope.",
        ],
        optionsPt: [
          "Uma pequena chave de corda de latão enrolada em papel de seda.",
          "Uma fotografia antiga em preto e branco do tio dela.",
          "Um recibo de conserto dobrado de quarenta anos antes.",
          "Um envelope azul-claro um pouco desbotado e ainda lacrado.",
        ],
        correctIndex: 3,
        explanation:
          "A pale blue envelope slid out from between the gears (「一通の薄い青い封筒がすべり落ちました」), its seal apparently still unbroken.",
        explanationPt:
          "Um envelope azul-claro escorregou de entre as engrenagens (「一通の薄い青い封筒がすべり落ちました」), aparentemente ainda sem ter sido aberto.",
      },
    ],
    // Chapter 2: 消印のない手紙
    [
      {
        question: "What three items were discovered inside the blue envelope?",
        questionPt: "Quais três itens foram encontrados dentro do envelope azul?",
        options: [
          "An old picture postcard, a short note, and a dried camellia petal.",
          "A stamped letter, a train ticket, and a fountain-pen sketch.",
          "A café receipt, a willow leaf, and a photograph of a bridge.",
          "A watchmaker's card, a pressed flower, and a dated envelope.",
        ],
        optionsPt: [
          "Um cartão-postal ilustrado antigo, um bilhete e uma pétala seca de camélia.",
          "Uma carta selada, uma passagem de trem e um desenho a caneta-tinteiro.",
          "Um recibo de cafeteria, uma folha de salgueiro e a foto de uma ponte.",
          "Um cartão de relojoeiro, uma flor prensada e um envelope datado.",
        ],
        correctIndex: 0,
        explanation:
          "Inside were an old picture postcard, a single note, and a dried camellia petal (「古い絵葉書と一枚のメモ、それに乾いた椿の花びらが入っていました」).",
        explanationPt:
          "Dentro havia um cartão-postal antigo, um bilhete e uma pétala seca de camélia (「古い絵葉書と一枚のメモ、それに乾いた椿の花びらが入っていました」).",
      },
      {
        question: "What detail on the back of the postcard gave the narrator a clue about 'Tsubaki'?",
        questionPt: "Que detalhe no verso do cartão-postal deu à narradora uma pista sobre 'Tsubaki'?",
        options: [
          "A neat address written along the Takase Canal.",
          "A postmark from a post office near Willow Bridge.",
          "The faint mark of a tiny coffee-cup stamp.",
          "The full name of the uncle's old Kyoto workplace.",
        ],
        optionsPt: [
          "Um endereço escrito com capricho ao longo do canal Takase.",
          "Um carimbo postal de uma agência próxima à Ponte do Salgueiro.",
          "A marca tênue de um pequeno carimbo de xícara de café.",
          "O nome completo do antigo local de trabalho do tio em Quioto.",
        ],
        correctIndex: 2,
        explanation:
          "Inspecting the back of the postcard, the narrator noticed a faint little coffee-cup stamp (「小さなコーヒーカップのスタンプが薄く押されていることに気づきました」).",
        explanationPt:
          "Ao examinar o verso do cartão-postal, a narradora percebeu um pequeno carimbo apagado de xícara de café (「小さなコーヒーカップのスタンプが薄く押されていることに気づきました」).",
      },
    ],
    // Chapter 3: 柳の橋の喫茶店
    [
      {
        question: "How did the owner of Café Tsubaki recognize who had written the note?",
        questionPt: "Como o dono da cafeteria Tsubaki reconheceu quem havia escrito o bilhete?",
        options: [
          "From the photo of the niece standing beside the clock.",
          "From the dried camellia petal kept inside the envelope.",
          "From the antique clock's maker's mark on the brass dial.",
          "From the handwriting of Ken'ichi, a former watchmaker apprentice.",
        ],
        optionsPt: [
          "Pela foto da sobrinha ao lado do relógio.",
          "Pela pétala seca de camélia guardada no envelope.",
          "Pela marca do fabricante gravada no mostrador de latão.",
          "Pela caligrafia de Ken'ichi, um antigo aprendiz de relojoeiro.",
        ],
        correctIndex: 3,
        explanation:
          "Seeing the envelope, the owner smiled and recognized it as the handwriting of Ken'ichi, who used to train as a watchmaker (「修業していた時計職人の健一くんの字ですよ」).",
        explanationPt:
          "Ao ver o envelope, o dono sorriu e reconheceu a letra de Ken'ichi, que era aprendiz de relojoeiro (「修業していた時計職人の健一くんの字ですよ」).",
      },
      {
        question: "Why had Ken'ichi never managed to give the clock to the café forty years ago?",
        questionPt: "Por que Ken'ichi nunca conseguiu entregar o relógio à cafeteria quarenta anos atrás?",
        options: [
          "A typhoon moved his train to Osaka earlier before he could deliver it.",
          "Café Tsubaki happened to be closed on the day he moved away.",
          "The clock stopped working on his way to Willow Bridge.",
          "He lost the blue envelope while packing for Osaka.",
        ],
        optionsPt: [
          "Um tufão antecipou o horário do trem dele para Osaka antes que pudesse entregá-lo.",
          "A cafeteria Tsubaki estava fechada por acaso no dia em que ele se mudou.",
          "O relógio parou de funcionar no caminho para a Ponte do Salgueiro.",
          "Ele perdeu o envelope azul enquanto fazia as malas para Osaka.",
        ],
        correctIndex: 0,
        explanation:
          "On the day of his sudden move to Osaka, a typhoon moved his train departure earlier so he could not hand it over (「台風で汽車の時刻が早まり、渡せないままになってしまった」).",
        explanationPt:
          "No dia da mudança repentina para Osaka, um tufão adiantou o horário do trem e ele não pôde entregar o presente (「台風で汽車の時刻が早まり、渡せないままになってしまった」).",
      },
    ],
    // Chapter 4: 五時の鐘
    [
      {
        question: "Where did the café owner hang the repaired wall clock on Sunday evening?",
        questionPt: "Onde o dono da cafeteria pendurou o relógio de parede consertado na tarde de domingo?",
        options: [
          "Above the wooden entrance door beside the small bell.",
          "In the center of the wall of black-and-white photographs.",
          "On an empty nail he had left open on the wall beside the counter.",
          "On a wooden shelf right behind the coffee grinder.",
        ],
        optionsPt: [
          "Acima da porta de entrada de madeira, ao lado do sino pequeno.",
          "No centro da parede de fotografias em preto e branco.",
          "Em um prego vazio que ele havia deixado reservado na parede ao lado do balcão.",
          "Em uma prateleira de madeira logo atrás do moedor de café.",
        ],
        correctIndex: 2,
        explanation:
          "The owner carefully hung it on an empty nail he had kept open next to the counter (「カウンターの横に空けておいた壁の釘に、時計を大事そうに掛けました」).",
        explanationPt:
          "O dono o pendurou com carinho em um prego vazio que havia deixado livre na parede ao lado do balcão (「カウンターの横に空けておいた壁の釘に、時計を大事そうに掛けました」).",
      },
      {
        question: "How did the owner and the twilight café respond as the letter was read and the clock struck five?",
        questionPt: "Como o dono e o ambiente da cafeteria ao entardecer reagiram quando a carta foi lida e o relógio bateu cinco horas?",
        options: [
          "The owner served free coffee while everyone toasted Ken'ichi.",
          "The owner quietly wiped his eyes, and gentle applause filled the café.",
          "The niece asked to keep the envelope while the guests cheered.",
          "Everyone grew hushed in surprise at how loud the five chimes were.",
        ],
        optionsPt: [
          "O dono serviu café de graça enquanto todos brindavam a Ken'ichi.",
          "O dono enxugou os olhos em silêncio e aplausos suaves tomaram a cafeteria.",
          "A sobrinha pediu para guardar o envelope enquanto os clientes comemoravam.",
          "Todos ficaram em silêncio, surpresos com o volume das cinco badaladas.",
        ],
        correctIndex: 1,
        explanation:
          "Reading the letter, the owner gently dabbed his eyes (「目元をそっと拭いました」), and as the clock chimed five, the café filled with soft applause (「優しい拍手に包まれました」).",
        explanationPt:
          "Ao ler a carta, o dono enxugou suavemente os olhos (「目元をそっと拭いました」), e quando o relógio badalou cinco vezes, a cafeteria se encheu de aplausos ternos (「優しい拍手に包まれました」).",
      },
    ],
  ],

  "jp-book-star-train": [
    // Chapter 1: 時刻表にないホーム
    [
      {
        question: "Why was the narrator sitting on a bench at an unmanned seaside station at 11:45 p.m.?",
        questionPt: "Por que o narrador estava sentado no banco de uma estação deserta à beira-mar às 23h45?",
        options: [
          "He had missed the last train on the seaside branch line.",
          "He had come specifically to wait for the 11:47 midnight train.",
          "He was sheltering from a storm while waiting for a coastal bus.",
          "He had gotten off at the wrong station to look for Cape Hoshimi.",
        ],
        optionsPt: [
          "Ele havia perdido o último trem do ramal litorâneo.",
          "Ele tinha ido especialmente esperar pelo trem das 23h47.",
          "Ele se abrigava de uma tempestade enquanto esperava um ônibus costeiro.",
          "Ele desceu na estação errada procurando pelo Cabo Hoshimi.",
        ],
        correctIndex: 0,
        explanation:
          "Having missed the last train on the seaside branch line (「海辺の支線の終電を乗り過ごした」), he was sheltering from the wind on the station bench.",
        explanationPt:
          "Por ter perdido o último trem do ramal costeiro (「海辺の支線の終電を乗り過ごした」), ele se protegia do vento no banco da estação.",
      },
      {
        question: "What drew the narrator across the rusted footbridge toward Platform 3?",
        questionPt: "O que atraiu o narrador através da passarela enferrujada em direção à Plataforma 3?",
        options: [
          "The announcement of an unscheduled train over the station speaker.",
          "The aroma of black tea drifting across the railway tracks.",
          "A pale amber lantern glowing on a supposedly disused platform.",
          "The bright headlights of an indigo train pulling into the station.",
        ],
        optionsPt: [
          "O anúncio de um trem extra pelo alto-falante da estação.",
          "O aroma de chá preto atravessando os trilhos.",
          "Uma lanterna âmbar pálida acesa em uma plataforma que não deveria estar em uso.",
          "Os faróis fortes de um trem azul-índigo entrando na estação.",
        ],
        correctIndex: 2,
        explanation:
          "Drawn by a pale amber lantern lit on Platform 3, which was supposed to be unused (「使われていないはずの三番ホームに、淡い琥珀色のランタンがともっていた」), he crossed the footbridge.",
        explanationPt:
          "Atraído por uma lanterna âmbar acesa na Plataforma 3, que deveria estar desativada (「使われていないはずの三番ホームに、淡い琥珀色のランタンがともっていた」), ele atravessou a passarela.",
      },
    ],
    // Chapter 2: 潮風の車掌
    [
      {
        question: "According to the conductor, what powers this night train along the coast?",
        questionPt: "Segundo o condutor, o que fornece energia para esse trem noturno ao longo da costa?",
        options: [
          "Tidal currents harnessed at distant coastal harbors.",
          "Electricity generated solely from starlight.",
          "Batteries charged at unmanned seaside stations.",
          "Old steam boilers hidden beneath the velvet seats.",
        ],
        optionsPt: [
          "Correntes de maré captadas em portos distantes.",
          "Eletricidade gerada apenas pela luz das estrelas.",
          "Baterias carregadas nas estações desertas do litoral.",
          "Antigas caldeiras a vapor escondidas sob os bancos de veludo.",
        ],
        correctIndex: 1,
        explanation:
          "The conductor explained that the train links small coastal towns running purely on starlight electricity (「星明かりの電力だけで結んでいる」).",
        explanationPt:
          "O condutor explicou que o trem liga pequenas cidades costeiras funcionando apenas com a energia da luz das estrelas (「星明かりの電力だけで結んでいる」).",
      },
      {
        question: "Who does the conductor imply is able to notice and board the night train?",
        questionPt: "Quem o condutor sugere que consegue perceber e embarcar no trem noturno?",
        options: [
          "Only former residents of towns whose tracks were removed.",
          "People who know how to read constellations over the sea.",
          "Travelers carrying special crescent-punched cardboard tickets.",
          "People who pause for a moment rather than rushing through life.",
        ],
        optionsPt: [
          "Apenas antigos moradores das cidades cujos trilhos foram retirados.",
          "Pessoas que sabem ler as constelações sobre o mar.",
          "Viajantes que portam bilhetes especiais de papelão furados em meia-lua.",
          "Pessoas que param um pouco para respirar, em vez de viver com pressa.",
        ],
        correctIndex: 3,
        explanation:
          "He laughed that travelers in a hurry rarely spot it, but the platform opens on nights when you pause (「少し立ち止まった夜には乗り場が開くんです」).",
        explanationPt:
          "Ele riu dizendo que viajantes apressados raramente o veem, mas a plataforma se abre nas noites em que se para um pouco (「少し立ち止まった夜には乗り場が開くんです」).",
      },
    ],
    // Chapter 3: 忘れられた灯台駅
    [
      {
        question: "What exchange took place near the pier between the baker and the townspeople of Cape Hoshimi?",
        questionPt: "Que troca aconteceu perto do píer entre o padeiro e os moradores do Cabo Hoshimi?",
        options: [
          "The baker traded hot ginger tea for polished pieces of sea glass.",
          "The baker sold cinnamon bread in exchange for old harbor coins.",
          "The baker handed over fresh biscuits and received dried seaweed, wild herbs, and letters.",
          "The baker collected fish from the cove in return for flour and spices.",
        ],
        optionsPt: [
          "O padeiro trocou chá quente de gengibre por pedacinhos polidos de vidro marinho.",
          "O padeiro vendeu pão de canela em troca de moedas antigas do porto.",
          "O padeiro entregou biscoitos frescos e recebeu algas secas, ervas silvestres e cartas.",
          "O padeiro recolheu peixes da enseada em troca de farinha e especiarias.",
        ],
        correctIndex: 2,
        explanation:
          "The baker gave freshly baked biscuits and received dried seaweed, bundles of wild herbs, and handwritten letters in return (「焼きたてのビスケットを手渡し、代わりに乾燥させた海藻や野草の束、手書きの手紙を受け取っている」).",
        explanationPt:
          "O padeiro entregou biscoitos recém-assados e recebeu em troca algas secas, maços de ervas silvestres e cartas manuscritas (「焼きたてのビスケットを手渡し、代わりに乾燥させた海藻や野草の束、手書きの手紙を受け取っている」).",
      },
      {
        question: "What did the elderly lighthouse keeper mean when he spoke about the town vanishing from maps?",
        questionPt: "O que o idoso faroleiro quis dizer ao falar sobre a cidade ter desaparecido dos mapas?",
        options: [
          "As long as someone keeps the light alive, the place truly remains.",
          "New railway maps will soon restore Cape Hoshimi as an official stop.",
          "The lighthouse only stays lit until the next new moon arrives.",
          "Visitors can still find the cove easily if they follow the sea glass.",
        ],
        optionsPt: [
          "Enquanto houver alguém mantendo a luz acesa, o lugar continua existindo de verdade.",
          "Os novos mapas ferroviários logo vão reincluir o Cabo Hoshimi como parada oficial.",
          "O farol só permanece aceso até a chegada da próxima lua nova.",
          "Os visitantes ainda podem achar a enseada facilmente seguindo os vidros marinhos.",
        ],
        correctIndex: 0,
        explanation:
          "He remarked that even if people say it disappeared from maps, as long as someone guards the light it remains right there (「灯りを守る人がいるかぎり、ちゃんと残っているんだよ」).",
        explanationPt:
          "Ele comentou que, embora digam que sumiu dos mapas, enquanto houver alguém cuidando da luz, o lugar continua existindo ali (「灯りを守る人がいるかぎり、ちゃんと残っているんだよ」).",
      },
    ],
    // Chapter 4: 夜明け前の終点
    [
      {
        question: "What thought did the astronomer share just before getting off the train?",
        questionPt: "Que reflexão a astrônoma compartilhou pouco antes de descer do trem?",
        options: [
          "Night skies over coastal towns are clearer than over the mountains.",
          "Starlight trains travel farther than ordinary express lines.",
          "Keeping a notebook helps travelers remember fleeting dreams.",
          "Some distances in the world cannot be measured by efficiency or speed alone.",
        ],
        optionsPt: [
          "O céu noturno das cidades costeiras é mais limpo que o das montanhas.",
          "Trens movidos à luz das estrelas viajam mais longe que expressos comuns.",
          "Manter um caderno ajuda viajantes a lembrar de sonhos passageiros.",
          "Existem distâncias no mundo que não podem ser medidas apenas por eficiência ou velocidade.",
        ],
        correctIndex: 3,
        explanation:
          "Standing up, she remarked that there are distances in this world that cannot be measured by efficiency or speed alone (「効率や速度だけでは測れない距離があるものですよ」).",
        explanationPt:
          "Ao se levantar, ela disse que há distâncias neste mundo que não se medem apenas pela eficiência ou pela velocidade (「効率や速度だけでは測れない距離があるものですよ」).",
      },
      {
        question: "What reassured the narrator that the night journey had not merely been a dream?",
        questionPt: "O que confirmou ao narrador que a viagem noturna não tinha sido apenas um sonho?",
        options: [
          "The lantern on Platform 3 remained glowing in the morning light.",
          "He felt the crescent-punched ticket and a pebble of sea glass in his coat pocket.",
          "The astronomer waved to him from the far side of the dawn mist.",
          "He still carried the warm paper cup of ginger tea in his hand.",
        ],
        optionsPt: [
          "A lanterna na Plataforma 3 continuou acesa sob a luz da manhã.",
          "Ele sentiu no bolso do casaco o bilhete com furo de meia-lua e uma pedrinha de vidro marinho.",
          "A astrônoma acenou para ele do outro lado da névoa da manhã.",
          "Ele ainda segurava na mão o copo de papel morno com chá de gengibre.",
        ],
        correctIndex: 1,
        explanation:
          "Reaching into his coat pocket, his fingers touched the crescent-punched cardboard ticket and a pale green piece of sea glass (「三日月の穴が開いた厚紙の切符と、薄い青緑のシーグラスが一粒」).",
        explanationPt:
          "Ao colocar a mão no bolso do casaco, ele sentiu o bilhete de papelão com o furo em meia-lua e um pedacinho de vidro marinho verde-azulado (「三日月の穴が開いた厚紙の切符と、薄い青緑のシーグラスが一粒」).",
      },
    ],
  ],

  "jp-short-cat-bookstore": [
    [
      {
        question: "Why did the narrator rush into the book café on Sunday afternoon?",
        questionPt: "Por que a narradora entrou apressada no café-livraria na tarde de domingo?",
        options: [
          "She wanted to visit Mocha and Kinako before they woke up.",
          "She remembered a travel photo book she wanted to buy.",
          "She was meeting a friend five minutes from the station.",
          "Sudden rain started falling while she was walking without an umbrella.",
        ],
        optionsPt: [
          "Ela queria visitar Mocha e Kinako antes que acordassem.",
          "Ela lembrou de um livro de fotos de viagem que queria comprar.",
          "Ela ia encontrar uma amiga a cinco minutos da estação.",
          "Começou a chover de repente enquanto ela passeava sem guarda-chuva.",
        ],
        correctIndex: 3,
        explanation:
          "While strolling without an umbrella on Sunday afternoon, rain suddenly began to fall (「傘を持たずに散歩をしていたら、急に雨が降ってきました」), prompting her to hurry inside.",
        explanationPt:
          "Enquanto passeava sem guarda-chuva na tarde de domingo, começou a chover de repente (「傘を持たずに散歩をしていたら、急に雨が降ってきました」), fazendo-a entrar às pressas.",
      },
      {
        question: "What did the narrator choose to drink and read at her window seat?",
        questionPt: "O que a narradora escolheu beber e ler em seu lugar junto à janela?",
        options: [
          "A hot cocoa and a book of travel photographs.",
          "A warm café au lait and a novel about two cats.",
          "A cup of black coffee and a local photo magazine.",
          "A mug of tea and a guidebook to nearby towns.",
        ],
        optionsPt: [
          "Um chocolate quente e um livro de fotografias de viagem.",
          "Um café com leite morno e um romance sobre dois gatos.",
          "Uma xícara de café preto e uma revista local de fotos.",
          "Uma caneca de chá e um guia sobre cidades vizinhas.",
        ],
        correctIndex: 0,
        explanation:
          "The passage directly states that she chose a hot cocoa and a travel photo book (「わたしは熱いココアと、旅の写真集をえらびました」).",
        explanationPt:
          "O texto informa diretamente que ela escolheu um chocolate quente e um livro de fotos de viagem (「わたしは熱いココアと、旅の写真集をえらびました」).",
      },
      {
        question: "How did the narrator feel about her Sunday by the time the blue sky returned?",
        questionPt: "Como a narradora se sentiu em relação ao seu domingo quando o céu azul voltou?",
        options: [
          "Annoyed that the sudden shower had cut her walk short.",
          "Disappointed that the cats slept through most of her visit.",
          "Very happy, feeling the cats and books made it a wonderful Sunday.",
          "Worried that she had stayed at the window seat for too long.",
        ],
        optionsPt: [
          "Irritada porque a chuva repentina interrompeu seu passeio.",
          "Desapontada porque os gatos dormiram durante quase toda a visita.",
          "Muito feliz, sentindo que os gatos e os livros tornaram o domingo maravilhoso.",
          "Preocupada por ter ficado tempo demais no assento junto à janela.",
        ],
        correctIndex: 2,
        explanation:
          "Even though the sudden rain was a bit of trouble, thanks to the cats and books it became a very happy Sunday (「猫と本のおかげで、とてもしあわせな日曜日になりました」).",
        explanationPt:
          "Embora a chuva repentina tenha dado um pouco de trabalho, graças aos gatos e aos livros o domingo ficou muito feliz (「猫と本のおかげで、とてもしあわせな日曜日になりました」).",
      },
    ],
  ],

  "jp-short-ai-diary": [
    [
      {
        question: "Why did the narrator originally start keeping a diary with AI six months ago?",
        questionPt: "Por que o narrador começou originalmente a escrever um diário com IA seis meses atrás?",
        options: [
          "To practice organizing work notes into smooth Japanese prose.",
          "Because facing a blank notebook always made them give up after a few days.",
          "Because they only had ten minutes each morning to record events.",
          "Because a colleague suggested using AI to remember daily conversations.",
        ],
        optionsPt: [
          "Para treinar a organização de anotações de trabalho em textos fluentes.",
          "Porque encarar um caderno em branco sempre o fazia desistir após poucos dias.",
          "Porque ele só tinha dez minutos todas as manhãs para registrar o dia.",
          "Porque um colega sugeriu usar IA para lembrar conversas cotidianas.",
        ],
        correctIndex: 1,
        explanation:
          "Whenever facing a blank notebook, they never knew what to write and always quit after three days (「何を書けばよいかわからず、三日坊主で終わっていたからだ」).",
        explanationPt:
          "Diante de um caderno em branco, ele nunca sabia o que escrever e sempre desistia em três dias (「何を書けばよいかわからず、三日坊主で終わっていたからだ」).",
      },
      {
        question: "Why did the narrator stop having the AI turn bullet points into polished sentences?",
        questionPt: "Por que o narrador parou de pedir à IA que transformasse tópicos em frases bem-acabadas?",
        options: [
          "The AI often left out important details from their workday.",
          "Typing out bullet points every night felt slower than handwriting.",
          "The finished diary entries sounded too casual to keep long-term.",
          "Rereading them a week later felt strangely like reading someone else's log.",
        ],
        optionsPt: [
          "A IA frequentemente deixava de fora detalhes importantes do trabalho.",
          "Digitar tópicos toda noite parecia mais demorado do que escrever à mão.",
          "Os textos prontos soavam informais demais para guardar por muito tempo.",
          "Relê-los uma semana depois dava a estranha sensação de ler o registro de outra pessoa.",
        ],
        correctIndex: 3,
        explanation:
          "When rereading those entries a week later, they felt an odd unease, as if reading a stranger's record (「どこか他人の記録を読んでいるような違和感を覚えた」).",
        explanationPt:
          "Ao reler aquelas páginas uma semana depois, ele sentiu um estranhamento, como se lesse o relato de outra pessoa (「どこか他人の記録を読んでいるような違和感を覚えた」).",
      },
      {
        question: "What is the narrator's main conclusion about using AI alongside a personal diary?",
        questionPt: "Qual é a principal conclusão do narrador sobre usar IA junto de um diário pessoal?",
        options: [
          "Hesitating and choosing your own words is what actually helps untangle the mind.",
          "AI prompts are unnecessary once someone builds a six-month writing habit.",
          "Handwritten diaries should avoid modern tools altogether to stay authentic.",
          "Limiting a diary to five polished lines makes memories easier to recall.",
        ],
        optionsPt: [
          "O próprio tempo gasto hesitando e escolhendo as palavras é o que organiza a mente.",
          "Perguntas da IA se tornam desnecessárias depois de seis meses de hábito.",
          "Diários escritos à mão devem evitar ferramentas digitais para manter a autenticidade.",
          "Limitar o diário a cinco linhas impecáveis facilita lembrar os acontecimentos.",
        ],
        correctIndex: 0,
        explanation:
          "No matter how clever tools become, the time spent hesitating over one's own words is what sorts out the heart (「迷いながら言葉を選ぶ時間そのものが、心を整理してくれる」), so they still hand-write the final five lines.",
        explanationPt:
          "Por mais inteligentes que sejam as ferramentas, o tempo escolhendo as próprias palavras é o que organiza a mente (「迷いながら言葉を選ぶ時間そのものが、心を整理してくれる」), por isso ele ainda escreve as cinco linhas finais à mão.",
      },
    ],
  ],

  "jp-short-convenience-culture": [
    [
      {
        question: "What announces the arrival of spring on Japanese convenience store shelves in March?",
        questionPt: "O que anuncia a chegada da primavera nas prateleiras das lojas de conveniência japonesas em março?",
        options: [
          "Chilled somen noodles and matcha ice cream.",
          "Steamed buns and savory oden beside the cash register.",
          "Pale pink snack shelves with sakura mochi and strawberry sandwiches.",
          "Limited-edition sweets made with chestnuts and pumpkin.",
        ],
        optionsPt: [
          "Macarrão somen gelado e sorvete de matcha.",
          "Pãezinhos cozidos no vapor e oden ao lado do caixa.",
          "Prateleiras em tom rosa-claro com sakura mochi e sanduíches de morango.",
          "Doces em edição limitada feitos com castanha e abóbora.",
        ],
        correctIndex: 2,
        explanation:
          "In March, snack shelves turn pale pink with sakura mochi and strawberry sandwiches (「桜餅やいちごのサンドイッチが並び」), signaling that spring is near.",
        explanationPt:
          "Em março, as prateleiras ficam em rosa-claro com sakura mochi e sanduíches de morango (「桜餅やいちごのサンドイッチが並び」), anunciando a chegada da primavera.",
      },
      {
        question: "Around which month do steamed buns and simmering oden appear next to the register?",
        questionPt: "Por volta de qual mês os pãezinhos no vapor e o oden aparecem ao lado do caixa?",
        options: [
          "Around March, while the spring wind is still chilly.",
          "Around November, when the night air begins turning cold.",
          "Around August, right after the summer lemon drinks sell out.",
          "Around September, alongside the first sweet-potato desserts.",
        ],
        optionsPt: [
          "Por volta de março, quando o vento da primavera ainda está frio.",
          "Por volta de novembro, quando o ar da noite começa a esfriar.",
          "Por volta de agosto, logo após acabarem as bebidas de limão do verão.",
          "Por volta de setembro, junto com os primeiros doces de batata-doce.",
        ],
        correctIndex: 1,
        explanation:
          "Around November, as night air turns cold, the aroma of steamed buns and oden broth drifts from beside the register (「十一月ごろ、レジの横から湯気と一緒に中華まんやおでんのだしの香りが漂ってきます」).",
        explanationPt:
          "Por volta de novembro, quando o ar noturno esfria, o aroma de pãezinhos no vapor e caldo de oden sobe ao lado do caixa (「十一月ごろ、レジの横から湯気と一緒に中華まんやおでんのだしの香りが漂ってきます」).",
      },
      {
        question: "How does picking up a seasonal item on the way home affect people during busy weeks?",
        questionPt: "Como pegar um produto sazonal no caminho de casa afeta as pessoas em semanas corridas?",
        options: [
          "It encourages them to visit parks to see the changing trees.",
          "It replaces the need to cook traditional seasonal meals at home.",
          "It makes them realize how late they have been working.",
          "It reminds them of the season and lets their tension relax a little.",
        ],
        optionsPt: [
          "Incentiva a visitar parques para ver a mudança das árvores.",
          "Substitui a necessidade de preparar pratos sazonais tradicionais em casa.",
          "Faz perceber o quanto têm trabalhado até tarde.",
          "Lembra em que época do ano estão e ajuda a relaxar um pouco a tensão.",
        ],
        correctIndex: 3,
        explanation:
          "Picking up a seasonal treat makes busy people notice the time of year and relaxes their mind a little (「少しだけ心がほぐれるのです」).",
        explanationPt:
          "Pegar um item sazonal faz quem está ocupado perceber a época do ano e relaxa um pouco o coração (「少しだけ心がほぐれるのです」).",
      },
    ],
  ],

  "jp-classic-tebukuro": [
    // Chapter 1: 冷たい雪の朝
    [
      {
        question: "Why did the little fox hurry back into the burrow crying that something had poked his eyes?",
        questionPt: "Por que o pequeno raposo voltou correndo para a toca gritando que algo tinha espetado seus olhos?",
        options: [
          "Seeing snow for the first time, he was startled by the dazzling sunlight reflected off it.",
          "A sharp piece of ice fell from the burrow entrance onto his face.",
          "Strong winter wind blew dry snow straight into his eyes.",
          "He was frightened by bright lanterns shining from the distant town.",
        ],
        optionsPt: [
          "Vendo a neve pela primeira vez na vida, ele se assustou com o brilho intenso do sol refletido nela.",
          "Um pedaço pontiagudo de gelo caiu da entrada da toca em seu rosto.",
          "O vento forte de inverno soprou neve seca diretamente em seus olhos.",
          "Ele se assustou com as lanternas fortes brilhando na cidade distante.",
        ],
        correctIndex: 0,
        explanation:
          "Having seen snow for the very first time, the little fox was startled by the morning sun's glare on the white snow (「生まれてはじめて雪を見た子ぎつねは、その強い光に驚いてしまった」).",
        explanationPt:
          "Vendo neve pela primeira vez na vida, o raposinho se assustou com a luz intensa do sol refletida na neve branca (「生まれてはじめて雪を見た子ぎつねは、その強い光に驚いてしまった」).",
      },
      {
        question: "Why did Mother fox promise to go to town with him that night?",
        questionPt: "Por que a mãe raposa prometeu ir à cidade com ele naquela noite?",
        options: [
          "To look for warm food before deeper snow fell.",
          "To show him the twinkling lights and houses of the town.",
          "To replace woolen mittens he had lost in the white meadow.",
          "To buy woolen mittens because his paws had frozen bright red in the snow.",
        ],
        optionsPt: [
          "Para procurar comida quente antes que nevasse ainda mais.",
          "Para mostrar a ele as luzes brilhantes e as casas da cidade.",
          "Para repor as luvas de lã que ele havia perdido no campo branco.",
          "Para comprar luvas de lã, pois as patinhas dele ficaram vermelhas e congeladas na neve.",
        ],
        correctIndex: 3,
        explanation:
          "Seeing both tiny paws frozen red like buttons (「小さな両手は、まるで赤いボタンのように真っ赤に凍えていました」), she pitied him and promised to buy woolen mittens.",
        explanationPt:
          "Ao ver as duas patinhas congeladas e vermelhas como botões (「小さな両手は、まるで赤いボタンのように真っ赤に凍えていました」), ela ficou com pena e prometeu comprar luvas de lã.",
      },
    ],
    // Chapter 2: 人間の手と帽子屋
    [
      {
        question: "Why did Mother fox stop before reaching town and ask the little fox to go alone?",
        questionPt: "Por que a mãe raposa parou antes de chegar à cidade e pediu que o raposinho fosse sozinho?",
        options: [
          "She could not keep her disguise active near bright house windows.",
          "She wanted to see if he could find the black hat signboard himself.",
          "She remembered a frightening time long ago when humans chased her in town.",
          "She only had two nickel coins and feared being noticed by shopkeepers.",
        ],
        optionsPt: [
          "Ela não conseguia manter o disfarce perto das janelas iluminadas.",
          "Ela queria testar se ele conseguiria achar a placa do chapéu preto sozinho.",
          "Ela se lembrou de uma experiência terrível do passado, quando foi perseguida por humanos na cidade.",
          "Ela só tinha duas moedas de níquel e temia chamar a atenção dos comerciantes.",
        ],
        correctIndex: 2,
        explanation:
          "She stopped dead after remembering a terrible time when humans chased her in town (「人間に追いかけられてひどい目にあったことを思い出したのです」).",
        explanationPt:
          "Ela parou de repente ao se lembrar de quando sofreu nas mãos dos humanos ao ser perseguida na cidade (「人間に追いかけられてひどい目にあったことを思い出したのです」).",
      },
      {
        question: "How did the little fox come to hold out his real fox paw at the hat shop?",
        questionPt: "Como o raposinho acabou estendendo sua verdadeira pata de raposa na chapelaria?",
        options: [
          "The spell wore off because his paws were too cold from the snow.",
          "The sudden bright light from the opening door flustered him into showing the wrong hand.",
          "He chose to show his real paw so the shopkeeper would pick the right size.",
          "He tripped in the snow and accidentally stretched out both paws.",
        ],
        optionsPt: [
          "O feitiço perdeu o efeito porque suas patas estavam frias demais pela neve.",
          "A luz forte que saiu da porta aberta o deixou nervoso e ele estendeu a mão errada por engano.",
          "Ele preferiu mostrar a pata verdadeira para o chapeleiro escolher o tamanho certo.",
          "Ele tropeçou na neve e acabou estendendo as duas patas sem querer.",
        ],
        correctIndex: 1,
        explanation:
          "Dazzled by the bright light pouring onto the snow, he got completely flustered and put out his fox paw by mistake (「まぶしい光が雪の上に流れ出し、子ぎつねはすっかりあわててしまいました」).",
        explanationPt:
          "Ofuscado pela luz forte que se derramou sobre a neve, ele se atrapalhou todo e estendeu a pata de raposa por engano (「まぶしい光が雪の上に流れ出し、子ぎつねはすっかりあわててしまいました」).",
      },
    ],
    // Chapter 3: 人間はほんとうにいいもの
    [
      {
        question: "How did the hatmaker react when he saw the fox paw offering two coins?",
        questionPt: "Como o dono da chapelaria reagiu ao ver a pata de raposa oferecendo duas moedas?",
        options: [
          "Without shouting, he checked that the coins were real and handed over warm children's mittens.",
          "He smiled and gave the little fox a pair of mittens without taking any money.",
          "He briefly shut the door to fetch mittens while pretending not to notice the paw.",
          "He warned the little fox to run home quickly before neighbors saw him.",
        ],
        optionsPt: [
          "Sem gritar, ele conferiu se as moedas eram verdadeiras e entregou luvas infantis quentinhas.",
          "Ele sorriu e deu um par de luvas ao raposinho sem aceitar o pagamento.",
          "Ele fechou a porta por um instante para buscar luvas fingindo não notar a pata.",
          "Ele avisou o raposinho para correr logo para casa antes que os vizinhos o vissem.",
        ],
        correctIndex: 0,
        explanation:
          "Though startled for a split second, he did not shout. He clinked the coins to verify they were real and gave the fox warm children's mittens (「本物だと確かめると、棚から子ども用のあたたかい手袋を取り出して」).",
        explanationPt:
          "Embora surpreso por um instante, ele não gritou. Bateu as moedas para confirmar que eram verdadeiras e deu luvas infantis quentinhas ao raposinho (「本物だと確かめると、棚から子ども用のあたたかい手袋を取り出して」).",
      },
      {
        question: "What does Mother fox's closing whisper reveal about her feelings?",
        questionPt: "O que o sussurro final da mãe raposa revela sobre os sentimentos dela?",
        options: [
          "She was upset that her son had forgotten her strict warning.",
          "She was now completely certain that humans would never harm foxes.",
          "Though moved by the kindness, she still felt lingering wonder and hesitation about humans.",
          "She wished she had walked into town herself to hear the lullaby.",
        ],
        optionsPt: [
          "Ela ficou chateada porque o filho esqueceu seu aviso rigoroso.",
          "Ela passou a ter certeza absoluta de que humanos jamais fariam mal a raposas.",
          "Embora tocada pela gentileza, ainda sentia uma mistura de admiração e dúvida sobre os humanos.",
          "Ela desejou ter ido até a cidade para ouvir a canção de ninar também.",
        ],
        correctIndex: 2,
        explanation:
          "Looking toward the distant town lights, she softly repeated her wondering question: 'Are humans truly good, I wonder?' (「ほんとうに人間はいいものかしら」).",
        explanationPt:
          "Olhando para as luzes distantes da cidade, ela repetiu baixinho sua pergunta cheia de dúvida e espanto: 'Será que os humanos são mesmo bons?' (「ほんとうに人間はいいものかしら」).",
      },
    ],
  ],

  "jp-classic-kumo": [
    // Chapter 1: 極楽の蓮池
    [
      {
        question: "Why did the Buddha decide to try rescuing the robber Kandata from Hell?",
        questionPt: "Por que Buda decidiu tentar salvar o ladrão Kandata do Inferno?",
        options: [
          "Because Kandata had prayed deeply from the bottom of the pond.",
          "Because Kandata had once shown mercy by sparing a tiny spider's life.",
          "Because Kandata had repented for his crimes just before dying.",
          "Because the spider of Paradise asked the Buddha to help him.",
        ],
        optionsPt: [
          "Porque Kandata havia rezado fervorosamente do fundo do lago.",
          "Porque Kandata certa vez teve compaixão ao poupar a vida de uma pequena aranha.",
          "Porque Kandata se arrependeu de seus crimes pouco antes de morrer.",
          "Porque a aranha do Paraíso pediu a Buda que o ajudasse.",
        ],
        correctIndex: 1,
        explanation:
          "The Buddha recalled Kandata's one act of compassion: choosing not to crush a small spider on a forest path (「その一度の慈悲を思い出され」).",
        explanationPt:
          "Buda lembrou-se daquele único ato de compaixão de Kandata, ao decidir não esmagar uma pequena aranha na trilha da floresta (「その一度の慈悲を思い出され」).",
      },
      {
        question: "How could the Buddha see the depths of Hell while standing in Paradise?",
        questionPt: "Como Buda conseguia ver o fundo do Inferno enquanto estava no Paraíso?",
        options: [
          "By looking down through a crystal lens resting beside the pond.",
          "By parting the golden petals floating over the edge of the water.",
          "By listening to echoes rising from the River of Three Crossings.",
          "Through the crystal-clear water of the lotus pond, which lay directly above Hell.",
        ],
        optionsPt: [
          "Olhando através de uma lente de cristal apoiada à beira do lago.",
          "Afastando as pétalas douradas que flutuavam na superfície da água.",
          "Ouvindo os ecos que subiam do Rio das Três Travessias.",
          "Através da água cristalina do lago de lótus, que ficava bem acima do Inferno.",
        ],
        correctIndex: 3,
        explanation:
          "Because the lotus pond lay directly above Hell's depths, everything was clearly visible through its crystal-like water (「水晶のような水を透き通して」).",
        explanationPt:
          "Como o lago de lótus ficava exatamente acima do fundo do Inferno, tudo podia ser visto nitidamente através da água cristalina (「水晶のような水を透き通して」).",
      },
    ],
    // Chapter 2: 銀の糸をのぼる
    [
      {
        question: "Why did Kandata pause midway while hauling himself up the silver thread?",
        questionPt: "Por que Kandata parou no meio do caminho enquanto subia pelo fio prateado?",
        options: [
          "Because the slender thread began swaying dangerously in the gloom.",
          "Because he wanted to check whether the Buddha was still watching.",
          "Because the immense distance tired even him out and he needed a rest.",
          "Because voices from the Pool of Blood startled him from below.",
        ],
        optionsPt: [
          "Porque o fio fino começou a balançar perigosamente na escuridão.",
          "Porque ele queria verificar se Buda continuava observando lá de cima.",
          "Porque a distância imensa cansou até mesmo ele, obrigando-o a descansar.",
          "Porque vozes vindas do Lago de Sangue o assustaram lá de baixo.",
        ],
        correctIndex: 2,
        explanation:
          "Tens of thousands of miles separate Hell from Paradise, so even sturdy Kandata grew exhausted and paused for a breather (「さすがの犍陀多もくたびれて、とうとう途中でひと休みすることにしました」).",
        explanationPt:
          "Dezenas de milhares de léguas separam o Inferno do Paraíso, de modo que até o resistente Kandata se cansou e parou para descansar (「さすがの犍陀多もくたびれて、とうとう途中でひと休みすることにしました」).",
      },
      {
        question: "What startling sight caught Kandata's eye just as he began to laugh triumphantly?",
        questionPt: "Que cena surpreendente chamou a atenção de Kandata justo quando ele começou a rir triunfante?",
        options: [
          "Countless other sinners climbing up the same thread behind him like a line of ants.",
          "The Pool of Blood rising upward through the dark mist.",
          "The glowing silver thread starting to fray above his hands.",
          "The needles on the Mountain of Needles flashing directly beneath him.",
        ],
        optionsPt: [
          "Incontáveis outros pecadores subindo pelo mesmo fio atrás dele como uma fileira de formigas.",
          "O Lago de Sangue subindo através da névoa escura.",
          "O fio prateado brilhante começando a desfiar acima de suas mãos.",
          "As agulhas da Montanha de Agulhas reluzindo bem debaixo dele.",
        ],
        correctIndex: 0,
        explanation:
          "Looking down, he noticed countless sinners scrambling up the thread behind him like a procession of ants (「数え切れないほどの罪人たちが、まるで蟻の行列のように」).",
        explanationPt:
          "Ao olhar para baixo, ele percebeu incontáveis pecadores escalando o fio atrás dele como uma procissão de formigas (「数え切れないほどの罪人たちが、まるで蟻の行列のように」).",
      },
    ],
    // Chapter 3: 切れた糸と静かな午後
    [
      {
        question: "At what exact moment did the spider's thread snap above Kandata?",
        questionPt: "Em que momento exato o fio de aranha se rompeu acima de Kandata?",
        options: [
          "The instant the crowd of sinners began climbing from the Pool of Blood.",
          "Right as Kandata shouted that the thread was his alone and ordered the others down.",
          "The moment Kandata tried to climb faster to outrun the other sinners.",
          "Right as the weight of the thousandth sinner pulled on the bottom.",
        ],
        optionsPt: [
          "No instante em que a multidão de pecadores começou a subir do Lago de Sangue.",
          "Bem no momento em que Kandata gritou que o fio era só dele e mandou os outros descerem.",
          "No instante em que Kandata tentou subir mais depressa para escapar dos outros.",
          "Assim que o peso do milésimo pecador puxou a ponta inferior.",
        ],
        correctIndex: 1,
        explanation:
          "The thread had held firm until the very instant (「その途端でございます」) Kandata yelled that it was his alone and told the others to get down (「この蜘蛛の糸はおれのものだぞ」).",
        explanationPt:
          "O fio se manteve firme até o exato instante (「その途端でございます」) em que Kandata gritou que era só dele e mandou os outros descerem (「この蜘蛛の糸はおれのものだぞ」).",
      },
      {
        question: "Why did the Buddha look sorrowful as he resumed his stroll beside the lotus pond?",
        questionPt: "Por que Buda demonstrou tristeza ao retomar seu passeio à beira do lago de lótus?",
        options: [
          "Because the silver thread had proven too thin to carry the sinners.",
          "Because the other sinners had refused to wait their turn.",
          "Because morning in Paradise had already passed into noon.",
          "Because Kandata's selfish, merciless desire to save only himself appeared pitiful.",
        ],
        optionsPt: [
          "Porque o fio prateado se mostrou fino demais para sustentar os pecadores.",
          "Porque os outros pecadores haviam se recusado a esperar a vez.",
          "Porque a manhã no Paraíso já estava passando para o meio-dia.",
          "Porque o coração egoísta e impiedoso de Kandata, querendo salvar apenas a si mesmo, pareceu lamentável.",
        ],
        correctIndex: 3,
        explanation:
          "Kandata's merciless heart, eager to escape Hell all by himself, must have looked pitiful in the Buddha's eyes (「自分ばかり地獄から抜け出そうとする犍陀多の無慈悲な心が、お釈迦様の目には浅ましく映ったのでしょう」).",
        explanationPt:
          "O coração impiedoso de Kandata, disposto a escapar do Inferno apenas sozinho, deve ter parecido mesquinho aos olhos de Buda (「自分ばかり地獄から抜け出そうとする犍陀多の無慈悲な心が、お釈迦様の目には浅ましく映ったのでしょう」).",
      },
    ],
  ],
};
