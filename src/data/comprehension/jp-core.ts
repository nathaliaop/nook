import type { ReadingComprehensionQuestion } from "../graded-reading-types";

export const JP_CORE_COMPREHENSION: Record<string, ReadingComprehensionQuestion[][]> = {
  "jp-book-rainy-cat": [
    // Chapter 1: 雨の火曜日
    [
      {
        question: "雨[あめ]の日[ひ]に、わたしの文房具屋[ぶんぼうぐや]がとても静[しず]かなのはなぜですか。",
        options: [
          "雨[あめ]が降[ふ]ると、商店街[しょうてんがい]がいつもより早[はや]く閉[し]まるからです。",
          "雨[あめ]の日[ひ]は、店[みせ]の中[なか]で静[しず]かな音楽[おんがく]を流[なが]しているからです。",
          "雨[あめ]の日[ひ]は、お店[みせ]に来[く]るお客[きゃく]さんが少[すく]ないからです。",
          "近所[きんじょ]の常連[じょうれん]さんしか絵[え]はがきを買[か]いに来[こ]ないからです。",
        ],
        correctIndex: 2,
        explanation:
          "The passage directly states that because few customers come on rainy days (「雨の日はお客さんが少ないので」), the shop is very quiet.",
        explanationPt:
          "O texto afirma diretamente que, como há poucos clientes nos dias de chuva (「雨の日はお客さんが少ないので」), a loja fica muito silenciosa.",
      },
      {
        question: "あたたかい牛乳[ぎゅうにゅう]を置[お]いたあと、三毛[みけ]ねこが近[ちか]づいて来[く]るように、わたしはどうしましたか。",
        options: [
          "ドアから一歩[いっぽ]うしろにさがりました。",
          "ガラス戸[ど]を閉[し]めて、お店[みせ]の中[なか]から見[み]ていました。",
          "ぬれたねこをそっと抱[だ]いて、あたたかいタオルの上[うえ]にのせました。",
          "ひさしの下[した]から、小[ちい]さな声[こえ]でねこを呼[よ]びました。",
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
        question: "金曜日[きんようび]に、三毛[みけ]ねこはお店[みせ]の中[なか]に入[はい]るすぐ前[まえ]に何[なに]をしましたか。",
        options: [
          "ガラス戸[ど]が開[あ]くまで、大[おお]きな声[こえ]で鳴[な]きました。",
          "まず外[そと]で、お皿[さら]のあたたかい牛乳[ぎゅうにゅう]を全部[ぜんぶ]飲[の]みました。",
          "棚[たな]に並[なら]んだノートをじっと見上[みあ]げました。",
          "あたたかいタオルで前足[まえあし]をふきました。",
        ],
        correctIndex: 3,
        explanation:
          "The passage notes that the cat wiped her front paws on the towel before walking in (「まえあしをタオルでふいてから、ちいさな足音でお店の中に入ってきました」).",
        explanationPt:
          "O trecho conta que a gata limpou as patinhas da frente na toalha antes de entrar na loja (「まえあしをタオルでふいてから、ちいさな足音でお店の中に入ってきました」).",
      },
      {
        question: "牛乳[ぎゅうにゅう]を全部[ぜんぶ]飲[の]んだあと、ねこはどこでねむりましたか。",
        options: [
          "ガラス戸[ど]のすぐ横[よこ]にある、あたたかいタオルの上[うえ]です。",
          "絵[え]はがきの棚[たな]の横[よこ]にある、木[き]の箱[はこ]の上[うえ]です。",
          "インクのびんが置[お]いてある、カウンターのうしろです。",
          "入口[いりぐち]のそばの、ノートの棚[たな]の下[した]です。",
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
        question: "雨[あめ]の日[ひ]にお店[みせ]であめちゃんを見[み]たお客[きゃく]さんは、どうなりましたか。",
        options: [
          "小学生[しょうがくせい]もおばあさんも、みんな笑顔[えがお]になりました。",
          "お年寄[としよ]りのお客[きゃく]さんは最初[さいしょ]おどろきましたが、すぐになれました。",
          "近所[きんじょ]の子[こ]どもたちが、家[いえ]につれて帰[かえ]ってもいいか聞[き]きました。",
          "あめちゃんの絵[え]が描[か]かれた絵[え]はがきを買[か]うために、列[れつ]ができました。",
        ],
        correctIndex: 0,
        explanation:
          "Both local schoolchildren and older women smiled upon seeing Ame-chan (「あめちゃんを見るとみんな笑顔になりました」).",
        explanationPt:
          "Tanto as crianças da vizinhança quanto as senhoras sorriam ao ver Ame-chan (「あめちゃんを見るとみんな笑顔になりました」).",
      },
      {
        question: "この章[しょう]で、わたしがあめちゃんについて気[き]になったことは何[なん]ですか。",
        options: [
          "なぜ雨[あめ]の午後[ごご]だけお店[みせ]に来[く]るのかということです。",
          "なぜ色[いろ]えんぴつの絵[え]のにおいを近[ちか]くでかいだのかということです。",
          "毎日[まいにち]夕方[ゆうがた]五時[ごじ]に、どこへ帰[かえ]っていくのかということです。",
          "商店街[しょうてんがい]のどこかの家[いえ]で飼[か]われているのかということです。",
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
        question: "わたしはなぜ「すぐ戻[もど]ります」の札[ふだ]を出[だ]して、あめちゃんのあとをついて行[い]きましたか。",
        options: [
          "雨[あめ]の中[なか]を歩[ある]いたあとで、あめちゃんがけがをしているように見[み]えたからです。",
          "あめちゃんが何度[なんど]も立[た]ち止[ど]まって振[ふ]り向[む]き、ついて来[き]てと言[い]っているようだったからです。",
          "あめちゃんがお店[みせ]のタオルをくわえて、神社[じんじゃ]のほうへ走[はし]って行[い]ったからです。",
          "雨[あめ]で小道[こみち]に水[みず]がたまっていないか、見[み]に行[い]きたかったからです。",
        ],
        correctIndex: 1,
        explanation:
          "Ame-chan walked a little, stopped, and looked back repeatedly (「少し歩いては立ち止まり、なんどもわたしをふりかえります」), as though saying 'Come with me' (「ついて来て」).",
        explanationPt:
          "Ame-chan andava um pouco, parava e olhava para trás repetidamente (「少し歩いては立ち止まり、なんどもわたしをふりかえります」), como se dissesse 'venha comigo' (「ついて来て」).",
      },
      {
        question: "古[ふる]い神社[じんじゃ]の横[よこ]にある小[ちい]さな物置[ものおき]の中[なか]で、わたしは何[なに]を見[み]つけましたか。",
        options: [
          "近所[きんじょ]の別[べつ]の人[ひと]が置[お]いていった、あたたかい毛布[もうふ]です。",
          "かわいたタオルやお皿[さら]がたくさん入[はい]った木[き]の箱[はこ]です。",
          "細[ほそ]い道[みち]を見張[みは]っている、もう一匹[いっぴき]の三毛[みけ]ねこです。",
          "段[だん]ボール箱[ばこ]の中[なか]でくっついてねむっている、三匹[さんびき]の小[ちい]さな子[こ]ねこです。",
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
        question: "わたしはなぜ、森[もり]の横[よこ]の細[ほそ]い道[みち]を散歩[さんぽ]することにしましたか。",
        options: [
          "ねぼうして六時[ろくじ]十五分[じゅうごふん]のバスに乗[の]りおくれ、次[つぎ]のバスまで二時間[にじかん]あったからです。",
          "杉[すぎ]の木[き]のあいだに出[で]る白[しろ]い霧[きり]の写真[しゃしん]を撮[と]るため、早起[はやお]きしたからです。",
          "宿[やど]の人[ひと]から、朝[あさ]の近道[ちかみち]として丘[おか]の細道[ほそみち]をすすめられたからです。",
          "ほかの旅行者[りょこうしゃ]から、朝[あさ]早[はや]く開[あ]く隠[かく]れたパン屋[や]さんのことを聞[き]いたからです。",
        ],
        correctIndex: 0,
        explanation:
          "Having missed the 6:15 bus with two hours until the next one (「次のバスは二時間あとです」), the narrator chose to take a walk.",
        explanationPt:
          "Depois de perder o ônibus das 6h15 e ver que o próximo só passaria em duas horas (「次のバスは二時間あとです」), a narradora decidiu passear.",
      },
      {
        question: "木[き]の建物[たてもの]の外[そと]にあった手書[てが]きの看板[かんばん]には、営業時間[えいぎょうじかん]について何[なん]と書[か]いてありましたか。",
        options: [
          "毎週[まいしゅう]日曜日[にちようび]の朝[あさ]六時[ろくじ]十五分[じゅうごふん]から昼[ひる]十二時[じゅうにじ]まで開[あ]いている。",
          "杉[すぎ]の丘[おか]に霧[きり]が出[で]る朝[あさ]だけ開[あ]いている。",
          "日[ひ]の出[で]から、パンが売[う]り切[き]れるまで開[あ]いている。",
          "夜明[よあ]けから、午後[ごご]のバスが来[く]るまで開[あ]いている。",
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
        question: "電話[でんわ]に出[で]たあと、パン屋[や]さんのおじいさんはどうして困[こま]った顔[かお]をしましたか。",
        options: [
          "朝[あさ]の深[ふか]い霧[きり]のせいで、小麦粉[こむぎこ]の配達[はいたつ]が遅[おく]れることになったからです。",
          "いそがしい日曜日[にちようび]の前[まえ]に、いつも手伝[てつだ]ってくれる近所[きんじょ]の子[こ]がかぜをひいたからです。",
          "何人[なんにん]かのお客[きゃく]さんから、日曜日[にちようび]のパンの注文[ちゅうもん]をとり消[け]す電話[でんわ]があったからです。",
          "次[つぎ]のパンを焼[や]く前[まえ]に、小[ちい]さなオーブンを直[なお]さなければならなくなったからです。",
        ],
        correctIndex: 1,
        explanation:
          "He murmured that the neighbor who always helped him had caught a cold (「いつも手伝ってくれる近所の子が、かぜをひいてしまったそうだ」) right when many Sunday customers would arrive.",
        explanationPt:
          "Ele murmurou que a jovem vizinha que sempre o ajudava tinha pegado um resfriado (「いつも手伝ってくれる近所の子が、かぜをひいてしまったそうだ」) justo quando muitos clientes de domingo chegariam.",
      },
      {
        question: "わたしがパン屋[や]さんのおじいさんを手伝[てつだ]うことができたのはどうしてですか。",
        options: [
          "この町[まち]にもう一泊[いっぱく]することに決[き]めたからです。",
          "町[まち]のパン屋[や]さんで働[はたら]いた経験[けいけん]があったからです。",
          "仕事[しごと]のあと、おじいさんが駅[えき]まで車[くるま]で送[おく]ってくれると言[い]ったからです。",
          "次[つぎ]のバスまで、まだ一時間半[いちじかんはん]も時間[じかん]があったからです。",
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
        question: "いそがしい日曜日[にちようび]の朝[あさ]、わたしはどんな仕事[しごと]を手伝[てつだ]いましたか。",
        options: [
          "くるみパンの生地[きじ]を丸[まる]めて、小[ちい]さなオーブンを見守[みまも]りました。",
          "外[そと]で待[ま]っているハイキングのお客[きゃく]さんに、あたたかい牛乳[ぎゅうにゅう]を注[そそ]ぎました。",
          "焼[や]きたてのパンを茶色[ちゃいろ]い紙袋[かみぶくろ]につめて、お客[きゃく]さんに渡[わた]しました。",
          "木[き]の棚[たな]を片[かた]づけて、カウンターをきれいにふきました。",
        ],
        correctIndex: 2,
        explanation:
          "While the baker pulled loaves from the oven, the narrator packed them into brown paper bags and handed them to customers (「わたしは茶色い紙袋につめてお客さんへ渡しました」).",
        explanationPt:
          "Enquanto o padeiro tirava os pães do forno, a narradora os colocava em sacos de papel pardo e entregava aos clientes (「わたしは茶色い紙袋につめてお客さんへ渡しました」).",
      },
      {
        question: "最後[さいご]にバス停[てい]へ向[む]かって歩[ある]きながら、わたしはどんな気持[きも]ちになりましたか。",
        options: [
          "やっぱり朝[あさ]のバスに乗[の]りおくれてよかったなと思[おも]いました。",
          "次[つぎ]のバスが時間[じかん]どおりに来[く]るかどうか、心配[しんぱい]になりました。",
          "朝[あさ]の忙[いそが]しさでつかれてしまい、シナモンパンを楽[たの]しめませんでした。",
          "朝[あさ]の霧[きり]がもう消[き]えてしまって、少[すこ]しさみしくなりました。",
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
        question: "祖母[そぼ]の話[はなし]によると、赤[あか]レンガの時計台[とけいだい]が十年[じゅうねん]前[まえ]に止[と]まってしまった理由[りゆう]は何[なん]ですか。",
        options: [
          "町[まち]が鐘[かね]のかわりに、新[あたら]しい港[みなと]のスピーカーを使[つか]うことにしたからです。",
          "大[おお]きな台風[たいふう]のあと、中[なか]の歯車[はぐるま]がうまく回[まわ]らなくなってしまったからです。",
          "時計職人[とけいしょくにん]がこの海辺[うみべ]の町[まち]から引[ひ]っ越[こ]してしまったからです。",
          "潮風[しおかぜ]のせいで、白[しろ]い文字盤[もじばん]の針[はり]がさびてしまったからです。",
        ],
        correctIndex: 1,
        explanation:
          "Grandmother explained that after a big typhoon ten years earlier, the gears stopped turning properly (「十年まえの大きな台風のあとに、歯車がうまく回らなくなってしまった」).",
        explanationPt:
          "A avó explicou que, depois de um grande tufão dez anos antes, as engrenagens deixaram de girar bem (「十年まえの大きな台風のあとに、歯車がうまく回らなくなってしまった」).",
      },
      {
        question: "音[おと]のしない時計台[とけいだい]を見上[みあ]げながら、わたしの心[こころ]の中[なか]にどんな願[ねが]いが生[う]まれましたか。",
        options: [
          "丘[おか]の上[うえ]から港[みなと]の写真[しゃしん]を撮[と]ってみたい。",
          "祖母[そぼ]のように冷[つめ]たい麦茶[むぎちゃ]をうまく作[つく]れるようになりたい。",
          "これからの夏[なつ]は毎年[まいとし]この海辺[うみべ]の町[まち]で暮[く]らしたい。",
          "もう一度[いちど]、あの時計台[とけいだい]の鐘[かね]の音[おと]を聞[き]いてみたい。",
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
        question: "図書館[としょかん]のノートによると、夕方[ゆうがた]五時[ごじ]の鐘[かね]には時刻[じこく]を知[し]らせるほかにどんな大切[たいせつ]な役割[やくわり]がありましたか。",
        options: [
          "霧[きり]の濃[こ]い夕方[ゆうがた]に、沖[おき]の漁船[ぎょせん]が迷[まよ]わず港[みなと]へ帰[かえ]るための道[みち]しるべになっていた。",
          "波止場[はとば]の魚市場[うおいちば]が閉[し]まる時間[じかん]を合図[あいず]していた。",
          "台風[たいふう]が海岸[かいがん]に近[ちか]づいたとき、町[まち]の人[ひと]に危険[きけん]を知[し]らせていた。",
          "海[うみ]で泳[およ]ぐ人[ひと]たちに、潮[しお]の満[み]ち引[ひ]きが変[か]わる時間[じかん]を伝[つた]えていた。",
        ],
        correctIndex: 0,
        explanation:
          "The notebook explained that on misty evenings, the five o'clock bell was a guidepost so fishing boats could return without getting lost (「船が迷わず帰るための道しるべだ」).",
        explanationPt:
          "O caderno explicava que, em tardes de névoa densa, o sino das cinco servia de guia para que os barcos voltassem sem se perder (「船が迷わず帰るための道しるべだ」).",
      },
      {
        question: "わたしは森田健一[もりたけんいち]さんがどこにいるか、どうやって知[し]りましたか。",
        options: [
          "昔[むかし]の港[みなと]祭[まつ]りを覚[おぼ]えていた祖母[そぼ]が、名前[なまえ]を聞[き]いて思[おも]い出[だ]した。",
          "ノートの表紙[ひょうし]の裏[うら]に、森田[もりた]さんの住所[じゅうしょ]のハンコが押[お]してあった。",
          "図書館[としょかん]の司書[ししょ]さんにたずねて、駅前[えきまえ]の商店街[しょうてんがい]で暮[く]らしていることを知[し]った。",
          "地元[じもと]の漁師[りょうし]さんが森田時計店[もりたとけいてん]まで案内[あんない]してくれた。",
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
        question: "壊[こわ]れた部品[ぶひん]はもう直[なお]っていたのに、森田[もりた]さんが時計台[とけいだい]をもう一度[いちど]動[うご]かしていなかったのはなぜですか。",
        options: [
          "町役場[まちやくば]からの正式[せいしき]な許可[きょか]を待[ま]っていたからです。",
          "重[おも]い真鍮[しんちゅう]の鍵[かぎ]を店[みせ]の中[なか]でなくしてしまったからです。",
          "漁師[りょうし]さんたちはもう夕方[ゆうがた]の鐘[かね]を必要[ひつよう]としていないと思[おも]っていたからです。",
          "狭[せま]いらせん階段[かいだん]をひとりきりで登[のぼ]るのが、もう難[むずか]しくなっていたからです。",
        ],
        correctIndex: 3,
        explanation:
          "Mr. Morita explained that although the part was repaired, climbing the narrow spiral staircase alone was now too hard (「あの狭いらせん階段をひとりでのぼるのが、もう難しくてね」).",
        explanationPt:
          "O Sr. Morita explicou que, embora a peça já estivesse consertada, subir sozinho a estreita escada em espiral tinha ficado difícil demais (「あの狭いらせん階段をひとりでのぼるのが、もう難しくてね」).",
      },
      {
        question: "わたしのどんな言葉[ことば]がきっかけで、森田[もりた]さんは翌日[よくじつ]時計台[とけいだい]を試[ため]してみようと思[おも]いましたか。",
        options: [
          "下[した]から森田[もりた]さんに指示[しじ]を出[だ]してもらい、わたしがひとりで登[のぼ]ると提案[ていあん]した。",
          "わたしが道具[どうぐ]を持[も]つので、いっしょに時計台[とけいだい]へ登[のぼ]ろうと誘[さそ]った。",
          "図書館[としょかん]の司書[ししょ]さんに頼[たの]んで、明[あか]るいライトを用意[ようい]してもらうと約束[やくそく]した。",
          "修理[しゅうり]のあとで、白[しろ]い文字盤[もじばん]をきれいに塗[ぬ]り直[なお]すと申[もう]し出[で]た。",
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
        question: "森田[もりた]さんがほこりをはらい、油[あぶら]をさして真鍮[しんちゅう]の鍵[かぎ]を回[まわ]した直後[ちょくご]、何[なに]が起[お]きましたか。",
        options: [
          "すぐに五時[ごじ]の鐘[かね]が広場[ひろば]いっぱいに鳴[な]り響[ひび]いた。",
          "時計[とけい]の針[はり]が勢[いきお]いよく回[まわ]って、正[ただ]しい時刻[じこく]に合[あ]わさった。",
          "深[ふか]い音[おと]が響[ひび]き、止[と]まっていた大[おお]きな振[ふ]り子[こ]が揺[ゆ]れ始[はじ]めた。",
          "下[した]で待[ま]っていた漁師[りょうし]さんたちが、喜[よろこ]んで歓声[かんせい]を上[あ]げた。",
        ],
        correctIndex: 2,
        explanation:
          "A heavy tick-tock rang out and the halted pendulum started swinging smoothly (「止まっていた大きな振り子がゆらりと揺れはじめました」).",
        explanationPt:
          "Um tique-taque encorpado ressoou e o grande pêndulo parado voltou a balançar suavemente (「止まっていた大きな振り子がゆらりと揺れはじめました」).",
      },
      {
        question: "ついに五時[ごじ]の鐘[かね]が鳴[な]ったとき、沖[おき]にいた二隻[にせき]の漁船[ぎょせん]はどのように応[こた]えましたか。",
        options: [
          "鐘[かね]に返事[へんじ]をするように、長[なが]い汽笛[きてき]を鳴[な]らした。",
          "丘[おか]の上[うえ]の時計台[とけいだい]に向[む]かって、船[ふね]のライトを点滅[てんめつ]させた。",
          "森田[もりた]さんにあいさつするため、まっすぐ波止場[はとば]へ戻[もど]ってきた。",
          "金色[きんいろ]の海[うみ]の上[うえ]でエンジンを止[と]め、静[しず]かに鐘[かね]の音[おと]に耳[みみ]を傾[かたむ]けた。",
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
        question: "小[ちい]さな喫茶店[きっさてん]の中[なか]で、わたしの一番[いちばん]お気[き]に入[い]りの席[せき]はどこですか。",
        options: [
          "マスターのポットのすぐ向[む]かいにあるカウンター席[せき]です。",
          "窓[まど]ぎわの一番[いちばん]奥[おく]にある席[せき]です。",
          "いちばん明[あか]るいランプの下[した]にある真[ま]ん中[なか]のテーブルです。",
          "古[ふる]い木[き]のドアのすぐそばにある隅[すみ]のいすです。",
        ],
        correctIndex: 1,
        explanation:
          "The narrator explicitly names the farthest seat by the window as their favorite (「わたしのお気に入りは、窓ぎわのいちばん奥の席です」).",
        explanationPt:
          "A narradora indica expressamente que seu lugar favorito é o mais ao fundo, junto à janela (「わたしのお気に入りは、窓ぎわのいちばん奥の席です」).",
      },
      {
        question: "喫茶店[きっさてん]にいるとき、何[なに]をするだけでわたしのせわしい気持[きも]ちが落[お]ち着[つ]いていきますか。",
        options: [
          "レンガの壁[かべ]の外[そと]から聞[き]こえる遠[とお]い電車[でんしゃ]の音[おと]を聞[き]くことです。",
          "マスターと本[ほん]や町[まち]の出来事[できごと]についておしゃべりすることです。",
          "こんがり焼[や]けた厚切[あつぎ]りのバタートーストをひと口[くち]かじることです。",
          "マスターが豆[まめ]をひいて、ゆっくりお湯[ゆ]を注[そそ]ぐ姿[すがた]を眺[なが]めることです。",
        ],
        correctIndex: 3,
        explanation:
          "Simply watching the master grind beans and pour hot water slowly from a narrow-spout kettle calms their restless mood (「お湯をゆっくり注ぐ姿を見ているだけで、せわしい気持ちが落ち着いていきます」).",
        explanationPt:
          "Apenas observar o dono moer os grãos e despejar a água quente devagar pelo bule de bico fino já acalma o seu estado agitado (「お湯をゆっくり注ぐ姿を見ているだけで、せわしい気持ちが落ち着いていきます」).",
      },
      {
        question: "帰[かえ]り道[みち]にこの喫茶店[きっさてん]へ立[た]ち寄[よ]ることについて、わたしはどのように感[かん]じていますか。",
        options: [
          "二十分[にじゅっぷん]ほど静[しず]かに過[す]ごせる場所[ばしょ]があるのは、毎日[まいにち]のささやかな幸[しあわ]せだと思[おも]っている。",
          "夜[よる]ずっとここにいれば、残[のこ]った仕事[しごと]を一番[いちばん]うまく片[かた]づけられると考[かんが]えている。",
          "駅前[えきまえ]の昔[むかし]ながらの喫茶店[きっさてん]のほうが、にぎやかなチェーン店[てん]よりずっと良[よ]いと思[おも]っている。",
          "厚切[あつぎ]りトーストとジャズは、週末[しゅうまつ]の朝[あさ]ごはんにぴったりだと感[かん]じている。",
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
        question: "土曜日[どようび]の午後[ごご]、わたしはどうして近所[きんじょ]の図書館[としょかん]へ行[い]くことにしましたか。",
        options: [
          "枝[えだ]が落[お]ちていて、公園[こうえん]の散歩道[さんぽみち]が通[とお]れなかったからです。",
          "夕方[ゆうがた]までにあと二冊[にさつ]、旅行[りょこう]の本[ほん]を返[かえ]さなければならなかったからです。",
          "お昼[ひる]すぎから静[しず]かな雨[あめ]が降[ふ]り始[はじ]めたからです。",
          "窓[まど]ぎわの木[き]の机[つくえ]で、友[とも]だちと会[あ]う約束[やくそく]をしていたからです。",
        ],
        correctIndex: 2,
        explanation:
          "Although she had planned a walk in the park, gentle rain began just after noon (「昼すぎから静かな雨がふりはじめました」), so she walked to the library instead.",
        explanationPt:
          "Embora planejasse caminhar no parque, uma chuva calma começou logo após o meio-dia (「昼すぎから静かな雨がふりはじめました」), levando-a à biblioteca.",
      },
      {
        question: "わたしは旅行[りょこう]の棚[たな]から、どの二冊[にさつ]の本[ほん]を選[えら]びましたか。",
        options: [
          "海[うみ]の島[しま]の写真集[しゃしんしゅう]と、短[みじか]いエッセイの本[ほん]です。",
          "北[きた]の町[まち]のガイドブックと、雨[あめ]の詩集[ししゅう]です。",
          "島[しま]の地図[ちず]の本[ほん]と、古[ふる]い公園[こうえん]の雑誌[ざっし]です。",
          "旅行[りょこう]の日記[にっき]と、海辺[うみべ]が舞台[ぶたい]の小説[しょうせつ]です。",
        ],
        correctIndex: 0,
        explanation:
          "From the travel shelves she selected a photo book of ocean islands and a book of short essays (「海の島の写真集と、短いエッセイの本をえらびました」).",
        explanationPt:
          "Na estante de viagens, ela escolheu um livro de fotos de ilhas no mar e um livro de ensaios curtos (「海の島の写真集と、短いエッセイの本をえらびました」).",
      },
      {
        question: "二時間[にじかん]ほど本[ほん]を読[よ]んで家[いえ]へ帰[かえ]るとき、わたしはどんな気持[きも]ちでしたか。",
        options: [
          "土曜日[どようび]に公園[こうえん]を散歩[さんぽ]できなくて、がっかりしていました。",
          "家[いえ]に着[つ]く前[まえ]にまた雨[あめ]が強[つよ]く降[ふ]らないか、心配[しんぱい]していました。",
          "静[しず]かであたたかい部屋[へや]に長[なが]く座[すわ]っていて、ねむくなっていました。",
          "借[か]りた本[ほん]をかばんに入[い]れ、気持[きも]ちが軽[かる]くなって足[あし]どりも軽[かる]やかでした。",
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
        question: "赤[あか]いトマトや新鮮[しんせん]なほうれんそうのすぐ隣[となり]の店[みせ]では、何[なに]を売[う]っていましたか。",
        options: [
          "甘[あま]い桃[もも]と、地元[じもと]の小[ちい]さなみかんです。",
          "手作[てづく]りのいちごジャムと、あたたかい丸[まる]いパンです。",
          "あたたかいほうじ茶[ちゃ]と、手縫[てぬ]いの布袋[ぬのぶくろ]です。",
          "焼[や]きたてのシナモンロールと、びん入[い]りの牛乳[ぎゅうにゅう]です。",
        ],
        correctIndex: 1,
        explanation:
          "Right next door they were selling homemade strawberry jam and warm round bread (「となりでは手作りのいちごジャムと、あたたかい丸いパンを売っています」).",
        explanationPt:
          "Na barraca ao lado vendiam geleia de morango caseira e pães redondos quentinhos (「となりでは手作りのいちごジャムと、あたたかい丸いパンを売っています」).",
      },
      {
        question: "くだもの屋[や]さんのおばあさんは、なぜわたしの袋[ふくろ]に小[ちい]さなみかんを一[ひと]つ入[い]れてくれましたか。",
        options: [
          "買[か]った二[ふた]つの桃[もも]のうち、一[ひと]つに少[すこ]しきずがあったからです。",
          "買[か]う前[まえ]に、わたしがみかんを味見[あじみ]してみたいと言[い]ったからです。",
          "朝[あさ]早[はや]く朝市[あさいち]に来[き]てくれたお礼[れい]の、おまけとしてくれたからです。",
          "店[みせ]を閉[し]める時間[じかん]になって、残[のこ]ったくだものを配[くば]っていたからです。",
        ],
        correctIndex: 2,
        explanation:
          "Smiling, the fruit seller gave it as an extra for coming early in the morning (「朝早く来てくれたから、おまけだよ」).",
        explanationPt:
          "Sorrindo, a vendedora deu a tangerina de brinde por ela ter ido cedo de manhã (「朝早く来てくれたから、おまけだよ」).",
      },
      {
        question: "日曜日[にちようび]の朝市[あさいち]の最後[さいご]に、わたしは何[なに]をしましたか。",
        options: [
          "お茶屋[ちゃや]さんの屋台[やたい]で、あたたかいほうじ茶[ちゃ]を一杯[いっぱい]飲[の]みました。",
          "川[かわ]のそばのベンチで、あたたかいパンとジャムを食[た]べました。",
          "重[おも]い野菜[やさい]を入[い]れるため、二枚目[にまいめ]の布袋[ぬのぶくろ]を買[か]いました。",
          "テントが片[かた]づけられるまで、野菜屋[やさいや]さんとおしゃべりしました。",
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
        question: "この金曜日[きんようび]の夕方[ゆうがた]の電車[でんしゃ]は、いつもの帰[かえ]り方[かた]とどこが違[ちが]いましたか。",
        options: [
          "通勤[つうきん]ラッシュを避[さ]けるため、いつもよりずっと早[はや]く仕事[しごと]を終[お]えました。",
          "友[とも]だちに会[あ]うため、いつもと反対[はんたい]のホームから電車[でんしゃ]に乗[の]りました。",
          "混[こ]み合[あ]う急行[きゅうこう]電車[でんしゃ]の窓[まど]ぎわに立[た]って帰[かえ]りました。",
          "急行[きゅうこう]ではなく、すいている各駅停車[かくえきていしゃ]を選[えら]びました。",
        ],
        correctIndex: 3,
        explanation:
          "Normally they hurry home on the express, but that evening they chose the local train (「その日はなんとなく各駅停車をえらびました」).",
        explanationPt:
          "Normalmente ela volta depressa no expresso, mas naquele dia escolheu o trem parador (「その日はなんとなく各駅停車をえらびました」).",
      },
      {
        question: "電車[でんしゃ]が川[かわ]の鉄橋[てっきょう]を渡[わた]っているとき、窓[まど]の外[そと]に何[なに]が見[み]えましたか。",
        options: [
          "川沿[かわぞ]いの道[みち]をジョギングしている高校生[こうこうせい]たちの姿[すがた]です。",
          "まぶしく光[ひか]る水面[みなも]と、犬[いぬ]と歩[ある]く人[ひと]の長[なが]くのびた影[かげ]です。",
          "買[か]い物袋[ものぶくろ]を持[も]って、丘[おか]の上[うえ]の小[ちい]さな駅[えき]から手[て]を振[ふ]る人[ひと]たちです。",
          "暗[くら]い川面[かわも]に映[うつ]る、家々[いえいえ]の台所[だいどころ]のあたたかい明[あか]かりです。",
        ],
        correctIndex: 1,
        explanation:
          "Crossing the bridge, they saw dazzling water and the long shadow of a person walking a dog on the embankment (「堤防を犬と歩く人の影が長くのびているのが見えました」).",
        explanationPt:
          "Ao cruzar a ponte, ela viu a água cintilante e a sombra longa de uma pessoa passeando com um cachorro no dique (「堤防を犬と歩く人の影が長くのびているのが見えました」).",
      },
      {
        question: "いつもより十分[じゅっぷん]遅[おそ]く家[いえ]に着[つ]いたことについて、筆者[ひっしゃ]はどう感[かん]じましたか。",
        options: [
          "小[ちい]さな駅[えき]ごとに止[と]まって時間[じかん]がかかったことに、少[すこ]しいらいらした。",
          "隅[すみ]の席[せき]に座[すわ]れたことだけがせめてもの救[すく]いだと感[かん]じた。",
          "夕焼[ゆうや]けを眺[なが]めたおかげで一週間[いっしゅうかん]の疲[つか]れが軽[かる]くなり、よかったと思[おも]った。",
          "丘[おか]の上[うえ]の家々[いえいえ]がもうすっかり暗[くら]くなっていることに驚[おどろ]いた。",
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
        question: "旅[たび]の棚[たな]の隅[すみ]で、わたしはどんな本[ほん]を見[み]つけましたか。",
        options: [
          "北[きた]の海辺[うみべ]の町[まち]を列車[れっしゃ]でめぐる、布張[ぬのば]りの小[ちい]さな旅[たび]のエッセイです。",
          "大学[だいがく]の近[ちか]くの紅葉[こうよう]を紹介[しょうかい]した、イラスト付[つ]きのガイドブックです。",
          "北[きた]の海岸[かいがん]を走[はし]る列車[れっしゃ]の車掌[しゃしょう]を描[えが]いた小説[しょうせつ]です。",
          "昔[むかし]の鉄道[てつどう]の時刻表[じこくひょう]と海岸[かいがん]の地図[ちず]を集[あつ]めた古[ふる]い本[ほん]です。",
        ],
        correctIndex: 0,
        explanation:
          "It was a cloth-bound travelogue about touring northern seaside towns by train (「北の海辺の町を列車でめぐるエッセイです」).",
        explanationPt:
          "Era um pequeno livro de relatos de viagem encadernado em tecido sobre percorrer cidades litorâneas do norte de trem (「北の海辺の町を列車でめぐるエッセイです」).",
      },
      {
        question: "公園[こうえん]のベンチでその本[ほん]を開[ひら]いたとき、中[なか]から何[なに]が落[お]ちてきましたか。",
        options: [
          "手書[てが]きの絵[え]はがきと、折[お]りたたんである青[あお]い海[うみ]の写真[しゃしん]です。",
          "乾[かわ]いた花[はな]と、その古本屋[ふるほんや]の古[ふる]いレシートです。",
          "車窓[しゃそう]を描[えが]いたえんぴつ画[が]と、日付[ひづけ]の入[はい]ったしおりです。",
          "もみじの押[お]し葉[ば]と、えんぴつのメモが書[か]かれた古[ふる]い切符[きっぷ]です。",
        ],
        correctIndex: 3,
        explanation:
          "From the middle pages dropped a thin pressed maple leaf and an old ticket (「うすいもみじの押し葉と一枚の古い切符がひらりと落ちました」) bearing a short penciled note from fifteen years ago.",
        explanationPt:
          "Das páginas do meio caíram uma fina folha prensada de bordo e uma passagem antiga (「うすいもみじの押し葉と一枚の古い切符がひらりと落ちました」) com uma pequena anotação a lápis de quinze anos atrás.",
      },
      {
        question: "落[お]ちたものをそっとページに戻[もど]したあと、わたしは心[こころ]の中[なか]で何[なに]を決[き]めましたか。",
        options: [
          "前[まえ]の持[も]ち主[ぬし]が探[さが]しに来[く]るかもしれないので、切符[きっぷ]を古本屋[ふるほんや]へ返[かえ]そうと思[おも]った。",
          "いつか自分[じぶん]も旅[たび]をして、その北[きた]の青[あお]い海[うみ]を見[み]に行[い]こうと決[き]めた。",
          "十五年[じゅうごねん]前[まえ]にその列車[れっしゃ]に乗[の]ったのがだれなのか、調[しら]べてみようと思[おも]った。",
          "これから乗[の]る切符[きっぷ]の裏[うら]に、自分[じぶん]の旅[たび]の感想[かんそう]を書[か]き残[のこ]そうと決[き]めた。",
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
        question: "晩秋[ばんしゅう]の土曜日[どようび]、筆者[ひっしゃ]が路線[ろせん]バスに乗[の]って山[やま]あいの温泉宿[おんせんやど]を訪[たず]れたのはなぜですか。",
        options: [
          "くねくねした坂道[さかみち]に広[ひろ]がる紅葉[こうよう]を写真[しゃしん]に収[おさ]めたかったからです。",
          "川沿[かわぞ]いに新[あたら]しくできた温泉[おんせん]リゾートに泊[と]まりたかったからです。",
          "都会[とかい]のにぎやかさから少[すこ]し離[はな]れて過[す]ごしたくなったからです。",
          "五十年[ごじゅうねん]続[つづ]く老舗[しにせ]の宿[やど]を営[いとな]む親戚[しんせき]を訪[たず]ねるためでした。",
        ],
        correctIndex: 2,
        explanation:
          "The opening line explains that he visited the mountain hot spring inn wanting to leave behind the city's bustle (「町の喧騒から離れたくなって」).",
        explanationPt:
          "A primeira frase explica que ele visitou a pousada termal nas montanhas por querer se afastar da agitação da cidade (「町の喧騒から離れたくなって」).",
      },
      {
        question: "露天風呂[ろてんぶろ]にゆっくりつかるうち、筆者[ひっしゃ]の普段[ふだん]の気[き]がかりはどうなりましたか。",
        options: [
          "冷[つめ]たい山風[やまかぜ]のせいで、早[はや]く部屋[へや]へ戻[もど]ろうと考[かんが]え始[はじ]めた。",
          "いつも頭[あたま]にある予定[よてい]や通知[つうち]のことが、すっかり遠[とお]くへ離[はな]れていくように思[おも]えた。",
          "来週[らいしゅう]の仕事[しごと]の計画[けいかく]を、落[お]ち着[つ]いて頭[あたま]の中[なか]で整理[せいり]し始[はじ]めた。",
          "落[お]ち葉[ば]を見[み]て、秋[あき]がもう終[お]わってしまう寂[さび]しさを強[つよ]く意識[いしき]した。",
        ],
        correctIndex: 1,
        explanation:
          "As his body warmed to the core, usual worries like schedules and notifications seemed to fade far away (「普段なら気になる予定や通知のことなど、すっかり遠のいていくように思えた」).",
        explanationPt:
          "Enquanto o corpo se aquecia por dentro, preocupações comuns como compromissos e notificações pareceram se distanciar completamente (「普段なら気になる予定や通知のことなど、すっかり遠のいていくように思えた」).",
      },
      {
        question: "温泉[おんせん]から上[あ]がったあとの夕暮[ゆうぐ]れを、筆者[ひっしゃ]はどのように過[す]ごしましたか。",
        options: [
          "一番星[いちばんぼし]を見[み]るために、バス停[てい]のほうまで歩[ある]いて降[お]りた。",
          "川[かわ]の音[おと]を聞[き]きながら、部屋[へや]の中[なか]で秋[あき]の夕食[ゆうしょく]をとった。",
          "赤[あか]く色[いろ]づいたもみじを眺[なが]めながら、熱[あつ]い緑茶[りょくちゃ]を飲[の]んだ。",
          "浴衣[ゆかた]を着[き]て縁側[えんがわ]に座[すわ]り、冷[ひ]えた番茶[ばんちゃ]をゆっくり味[あじ]わった。",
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
        question: "女性[じょせい]はどうして古[ふる]い壁掛[かべか]け時計[どけい]を、祖父[そふ]の古道具屋[ふるどうぐや]へ持[も]ってきましたか。",
        options: [
          "叔父[おじ]の部屋[へや]から出[で]てきた木箱[きばこ]といっしょに、店[みせ]へ売[う]るためです。",
          "四十年[よんじゅうねん]も止[と]まったままの時計[どけい]が修理[しゅうり]できるか、相談[そうだん]するためです。",
          "真鍮[しんちゅう]の振[ふ]り子[こ]がどこで作[つく]られたものか、調[しら]べてもらうためです。",
          "固[かた]くなって開[あ]かない裏[うら]ぶたを、祖父[そふ]に開[あ]けてもらうためです。",
        ],
        correctIndex: 1,
        explanation:
          "She said she had found it while tidying her uncle's room and asked if a clock stopped for forty years could be fixed (「四十年も止まったままなのですが、直せますか」).",
        explanationPt:
          "Ela contou que o encontrou arrumando o quarto do tio e perguntou se o relógio, parado há quarenta anos, tinha conserto (「四十年も止まったままなのですが、直せますか」).",
      },
      {
        question: "祖父[そふ]が時計[とけい]の裏[うら]ぶたをそっと開[あ]けたとき、中[なか]から何[なに]がすべり落[お]ちましたか。",
        options: [
          "薄紙[うすがみ]に包[つつ]まれた、小[ちい]さな真鍮[しんちゅう]のねじ巻[ま]き鍵[かぎ]です。",
          "色[いろ]あせた叔父[おじ]の白黒[しろくろ]写真[しゃしん]です。",
          "四十年[よんじゅうねん]前[まえ]の折[お]りたたまれた修理[しゅうり]の領収書[りょうしゅうしょ]です。",
          "少[すこ]し色[いろ]あせていて、まだ封[ふう]が開[あ]いていない薄青[うすあお]い封筒[ふうとう]です。",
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
        question: "青[あお]い封筒[ふうとう]の中[なか]には、どの三[みっ]つが入[はい]っていましたか。",
        options: [
          "古[ふる]い絵葉書[えはがき]、一枚[いちまい]のメモ、乾[かわ]いた椿[つばき]の花[はな]びらです。",
          "切手[きって]の貼[は]られた手紙[てがみ]、列車[れっしゃ]の切符[きっぷ]、万年筆[まんねんひつ]のスケッチです。",
          "喫茶店[きっさてん]のレシート、柳[やなぎ]の葉[は]、橋[はし]の写真[しゃしん]です。",
          "時計職人[とけいしょくにん]の名刺[めいし]、押[お]し花[ばな]、日付[ひづけ]のある封筒[ふうとう]です。",
        ],
        correctIndex: 0,
        explanation:
          "Inside were an old picture postcard, a single note, and a dried camellia petal (「古い絵葉書と一枚のメモ、それに乾いた椿の花びらが入っていました」).",
        explanationPt:
          "Dentro havia um cartão-postal antigo, um bilhete e uma pétala seca de camélia (「古い絵葉書と一枚のメモ、それに乾いた椿の花びらが入っていました」).",
      },
      {
        question: "絵葉書[えはがき]の裏[うら]にあったどんな手掛[てが]かりから、わたしは「つばき」のヒントを得[え]ましたか。",
        options: [
          "高瀬川[たかせがわ]沿[ぞ]いの住所[じゅうしょ]が丁寧[ていねい]に書[か]かれていたことです。",
          "柳[やなぎ]の橋[はし]の近[ちか]くにある郵便局[ゆうびんきょく]の消印[けしいん]が押[お]されていたことです。",
          "小[ちい]さなコーヒーカップのスタンプが薄[うす]く押[お]されていたことです。",
          "叔父[おじ]が昔[むかし]働[はたら]いていた京都[きょうと]の店[みせ]の名前[なまえ]が書[か]かれていたことです。",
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
        question: "喫茶店[きっさてん]「つばき」の店主[てんしゅ]は、何[なに]を見[み]て手紙[てがみ]を書[か]いた人物[じんぶつ]に気[き]づきましたか。",
        options: [
          "時計[とけい]のそばに立[た]つ姪[めい]の写真[しゃしん]を見[み]たからです。",
          "封筒[ふうとう]の中[なか]にしまわれていた乾[かわ]いた椿[つばき]の花[はな]びらを見[み]たからです。",
          "真鍮[しんちゅう]の文字盤[もじばん]に刻[きざ]まれた時計[とけい]の印[しるし]を見[み]たからです。",
          "昔[むかし]、時計職人[とけいしょくにん]の修業[しゅぎょう]をしていた健一[けんいち]さんの字[じ]だとわかったからです。",
        ],
        correctIndex: 3,
        explanation:
          "Seeing the envelope, the owner smiled and recognized it as the handwriting of Ken'ichi, who used to train as a watchmaker (「修業していた時計職人の健一くんの字ですよ」).",
        explanationPt:
          "Ao ver o envelope, o dono sorriu e reconheceu a letra de Ken'ichi, que era aprendiz de relojoeiro (「修業していた時計職人の健一くんの字ですよ」).",
      },
      {
        question: "四十年[よんじゅうねん]前[まえ]、健一[けんいち]さんが喫茶店[きっさてん]へ時計[とけい]を贈[おく]れなかったのはなぜですか。",
        options: [
          "大阪[おおさか]へ引[ひ]っ越[こ]す日[ひ]に台風[たいふう]で汽車[きしゃ]の時刻[じこく]が早[はや]まり、渡[わた]せなかったからです。",
          "引[ひ]っ越[こ]す当日[とうじつ]、たまたま喫茶店[きっさてん]「つばき」が休[やす]みだったからです。",
          "柳[やなぎ]の橋[はし]へ向[む]かう途中[とちゅう]で、時計[とけい]が止[と]まってしまったからです。",
          "大阪[おおさか]へ出発[しゅっぱつ]する準備[じゅんび]をしているあいだに、青[あお]い封筒[ふうとう]をなくしたからです。",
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
        question: "日曜日[にちようび]の夕方[ゆうがた]、店主[てんしゅ]は修理[しゅうり]した壁掛[かべか]け時計[どけい]をどこに掛[か]けましたか。",
        options: [
          "小[ちい]さな鈴[すず]が付[つ]いた木[き]の入口[いりぐち]ドアの上[うえ]です。",
          "白黒[しろくろ]写真[しゃしん]が並[なら]ぶ壁[かべ]のちょうど真[ま]ん中[なか]です。",
          "カウンターの横[よこ]の壁[かべ]に、ずっと空[あ]けておいた釘[くぎ]です。",
          "コーヒーミルのすぐうしろにある木[き]の棚[たな]の上[うえ]です。",
        ],
        correctIndex: 2,
        explanation:
          "The owner carefully hung it on an empty nail he had kept open next to the counter (「カウンターの横に空けておいた壁の釘に、時計を大事そうに掛けました」).",
        explanationPt:
          "O dono o pendurou com carinho em um prego vazio que havia deixado livre na parede ao lado do balcão (「カウンターの横に空けておいた壁の釘に、時計を大事そうに掛けました」).",
      },
      {
        question: "手紙[てがみ]が読[よ]まれ、時計[とけい]が五時[ごじ]の鐘[かね]を打[う]ったとき、店主[てんしゅ]と店内[てんない]の様子[ようす]はどうなりましたか。",
        options: [
          "店主[てんしゅ]がみんなにコーヒーをふるまい、健一[けんいち]さんのために乾杯[かんぱい]した。",
          "店主[てんしゅ]はそっと目元[めもと]を拭[ぬぐ]い、店内[てんない]は優[やさ]しい拍手[はくしゅ]に包[つつ]まれた。",
          "姪[めい]が封筒[ふうとう]を返[かえ]してほしいと頼[たの]み、お客[きゃく]さんたちが歓声[かんせい]を上[あ]げた。",
          "五回[ごかい]の鐘[かね]があまりに大[おお]きく響[ひび]き、店内[てんない]の人[ひと]はみな驚[おどろ]いて黙[だま]り込[こ]んだ。",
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
        question: "午後[ごご]十一時[じゅういちじ]四十五分[よんじゅうごふん]、ぼくが海辺[うみべ]の無人駅[むじんえき]のベンチに座[すわ]っていたのはなぜですか。",
        options: [
          "海辺[うみべ]の支線[しせん]の終電[しゅうでん]に乗[の]り過[す]ごしてしまったからです。",
          "十一時[じゅういちじ]四十七分[よんじゅうななふん]発[はつ]の夜間[やかん]列車[れっしゃ]をわざわざ待[ま]っていたからです。",
          "嵐[あらし]をよけながら、海岸[かいがん]のバスが来[く]るのを待[ま]っていたからです。",
          "星見岬[ほしみみさき]を探[さが]して、違[ちが]う駅[えき]で降[お]りてしまったからです。",
        ],
        correctIndex: 0,
        explanation:
          "Having missed the last train on the seaside branch line (「海辺の支線の終電を乗り過ごした」), he was sheltering from the wind on the station bench.",
        explanationPt:
          "Por ter perdido o último trem do ramal costeiro (「海辺の支線の終電を乗り過ごした」), ele se protegia do vento no banco da estação.",
      },
      {
        question: "ぼくがさびた跨線橋[こせんきょう]を渡[わた]って三番[さんばん]ホームへ向[む]かったきっかけは何[なん]ですか。",
        options: [
          "駅[えき]のスピーカーから、臨時[りんじ]列車[れっしゃ]の案内[あんない]放送[ほうそう]が流[なが]れたことです。",
          "線路[せんろ]の向[む]こうから、温[あたた]かい紅茶[こうちゃ]の香[かお]りが漂[ただよ]ってきたことです。",
          "使[つか]われていないはずのホームに、淡[あわ]い琥珀色[こはくいろ]のランタンがともっていたことです。",
          "藍色[あいいろ]の列車[れっしゃ]の強[つよ]いヘッドライトが駅[えき]を照[て]らしたことです。",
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
        question: "車掌[しゃしょう]の説明[せつめい]によると、この夜間[やかん]列車[れっしゃ]は何[なに]を動力[どうりょく]として走[はし]っていますか。",
        options: [
          "遠[とお]くの港[みなと]で集[あつ]めた潮[しお]の流[なが]れの力[ちから]です。",
          "星明[ほしあ]かりだけで生[う]み出[だ]される電力[でんりょく]です。",
          "海辺[うみべ]の無人駅[むじんえき]で充電[じゅうでん]されたバッテリーです。",
          "ビロードの座席[ざせき]の下[した]に隠[かく]された古[ふる]い蒸気[じょうき]ボイラーです。",
        ],
        correctIndex: 1,
        explanation:
          "The conductor explained that the train links small coastal towns running purely on starlight electricity (「星明かりの電力だけで結んでいる」).",
        explanationPt:
          "O condutor explicou que o trem liga pequenas cidades costeiras funcionando apenas com a energia da luz das estrelas (「星明かりの電力だけで結んでいる」).",
      },
      {
        question: "車掌[しゃしょう]の言葉[ことば]からすると、どのような人[ひと]がこの夜間[やかん]列車[れっしゃ]を見[み]つけて乗[の]ることができますか。",
        options: [
          "線路[せんろ]がなくなった町[まち]にかつて住[す]んでいた人[ひと]だけです。",
          "海[うみ]の上[うえ]の星座[せいざ]を見分[みわ]ける知識[ちしき]を持[も]つ人[ひと]です。",
          "三日月[みかづき]の穴[あな]が開[あ]いた特別[とくべつ]な厚紙[あつがみ]の切符[きっぷ]を持[も]っている旅人[たびびと]です。",
          "忙[いそが]しく急[いそ]ぎ続[つづ]けるのではなく、少[すこ]し立[た]ち止[ど]まる余裕[よゆう]を持[も]った人[ひと]です。",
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
        question: "星見岬[ほしみみさき]の桟橋[さんばし]の近[ちか]くで、パン職人[しょくにん]と町[まち]の人々[ひとびと]は何[なに]をやり取[と]りしていましたか。",
        options: [
          "パン職人[しょくにん]が温[あたた]かい生姜湯[しょうがゆ]を渡[わた]し、磨[みが]かれたシーグラスを受[う]け取[と]っていた。",
          "パン職人[しょくにん]がシナモンパンを売[う]り、昔[むかし]の港[みなと]の硬貨[こうか]を受[う]け取[と]っていた。",
          "パン職人[しょくにん]が焼[や]きたてのビスケットを渡[わた]し、干[ほ]した海藻[かいそう]や野草[やそう]、手紙[てがみ]を受[う]け取[と]っていた。",
          "パン職人[しょくにん]が小麦粉[こむぎこ]や香辛料[こうしんりょう]と引[ひ]き換[か]えに、入[い]り江[え]の魚[さかな]を受[う]け取[と]っていた。",
        ],
        correctIndex: 2,
        explanation:
          "The baker gave freshly baked biscuits and received dried seaweed, bundles of wild herbs, and handwritten letters in return (「焼きたてのビスケットを手渡し、代わりに乾燥させた海藻や野草の束、手書きの手紙を受け取っている」).",
        explanationPt:
          "O padeiro entregou biscoitos recém-assados e recebeu em troca algas secas, maços de ervas silvestres e cartas manuscritas (「焼きたてのビスケットを手渡し、代わりに乾燥させた海藻や野草の束、手書きの手紙を受け取っている」).",
      },
      {
        question: "「地図[ちず]から消[き]えた」という言葉[ことば]に続[つづ]けて、灯台守[とうだいもり]の老人[ろうじん]が伝[つた]えたかったのはどのようなことですか。",
        options: [
          "灯[あか]りを守[まも]る人[ひと]がいるかぎり、その場所[ばしょ]は確[たし]かに存在[そんざい]し続[つづ]けるということ。",
          "新[あたら]しい路線図[ろせんず]が作[つく]られれば、星見岬[ほしみみさき]も再[ふたた]び正式[せいしき]な駅[えき]になるということ。",
          "灯台[とうだい]の明[あか]りは次[つぎ]の新月[しんげつ]が来[く]るまでしか保[たも]てないということ。",
          "海岸[かいがん]のシーグラスをたどれば、だれでも簡単[かんたん]にこの入[い]り江[え]へ来[こ]られるということ。",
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
        question: "席[せき]を立[た]つ直前[ちょくぜん]、天文学者[てんもんがくしゃ]の女性[じょせい]はどのような考[かんが]えを語[かた]りましたか。",
        options: [
          "海辺[うみべ]の町[まち]の夜空[よぞら]は、山[やま]の中[なか]より星[ほし]がくっきり見[み]えるということ。",
          "星明[ほしあ]かりの列車[れっしゃ]は、普通[ふつう]の急行[きゅうこう]よりずっと遠[とお]くまで走[はし]るということ。",
          "手帖[てちょう]に記録[きろく]をつけておけば、はかない夢[ゆめ]も忘[わす]れずにいられるということ。",
          "世界[せかい]には、効率[こうりつ]や速度[そくど]だけでは測[はか]れない距離[きょり]があるということ。",
        ],
        correctIndex: 3,
        explanation:
          "Standing up, she remarked that there are distances in this world that cannot be measured by efficiency or speed alone (「効率や速度だけでは測れない距離があるものですよ」).",
        explanationPt:
          "Ao se levantar, ela disse que há distâncias neste mundo que não se medem apenas pela eficiência ou pela velocidade (「効率や速度だけでは測れない距離があるものですよ」).",
      },
      {
        question: "夜[よる]の旅[たび]がただの夢[ゆめ]ではなかったと、ぼくが確信[かくしん]できたのはなぜですか。",
        options: [
          "朝[あさ]の光[ひかり]の中[なか]でも、三番[さんばん]ホームのランタンがまだ灯[とも]っていたからです。",
          "コートのポケットの中[なか]に、三日月[みかづき]の穴[あな]が開[あ]いた切符[きっぷ]とシーグラスが一粒[ひとつぶ]入[はい]っていたからです。",
          "夜明[よあ]けの霧[きり]の向[む]こうから、天文学者[てんもんがくしゃ]の女性[じょせい]が手[て]を振[ふ]ってくれたからです。",
          "温[あたた]かい生姜湯[しょうがゆ]の紙[かみ]コップを、まだ手[て]に持[も]ったままだったからです。",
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
        question: "日曜日[にちようび]の午後[ごご]、わたしはなぜ急[いそ]いでブックカフェに入[はい]りましたか。",
        options: [
          "モカときなこが起[お]きる前[まえ]に会[あ]いたかったからです。",
          "買[か]いたい旅[たび]の写真集[しゃしんしゅう]があるのを思[おも]い出[だ]したからです。",
          "駅[えき]から五分[ごふん]のこの店[みせ]で、友[とも]だちと会[あ]う約束[やくそく]をしていたからです。",
          "傘[かさ]を持[も]たずに散歩[さんぽ]していたら、急[きゅう]に雨[あめ]が降[ふ]ってきたからです。",
        ],
        correctIndex: 3,
        explanation:
          "While strolling without an umbrella on Sunday afternoon, rain suddenly began to fall (「傘を持たずに散歩をしていたら、急に雨が降ってきました」), prompting her to hurry inside.",
        explanationPt:
          "Enquanto passeava sem guarda-chuva na tarde de domingo, começou a chover de repente (「傘を持たずに散歩をしていたら、急に雨が降ってきました」), fazendo-a entrar às pressas.",
      },
      {
        question: "窓[まど]ぎわの席[せき]で、わたしは何[なに]を飲[の]んで、何[なに]を読[よ]むことにしましたか。",
        options: [
          "熱[あつ]いココアと、旅[たび]の写真集[しゃしんしゅう]です。",
          "あたたかいカフェオレと、二匹[にひき]の猫[ねこ]の小説[しょうせつ]です。",
          "ブラックコーヒーと、地元[じもと]の写真[しゃしん]雑誌[ざっし]です。",
          "あたたかい紅茶[こうちゃ]と、近[ちか]くの町[まち]のガイドブックです。",
        ],
        correctIndex: 0,
        explanation:
          "The passage directly states that she chose a hot cocoa and a travel photo book (「わたしは熱いココアと、旅の写真集をえらびました」).",
        explanationPt:
          "O texto informa diretamente que ela escolheu um chocolate quente e um livro de fotos de viagem (「わたしは熱いココアと、旅の写真集をえらびました」).",
      },
      {
        question: "青空[あおぞら]が戻[もど]ったころ、わたしはこの日曜日[にちようび]についてどう思[おも]いましたか。",
        options: [
          "急[きゅう]な雨[あめ]で散歩[さんぽ]が短[みじか]くなってしまい、少[すこ]し残念[ざんねん]だと思[おも]った。",
          "猫[ねこ]たちがほとんど寝[ね]ていて、がっかりした。",
          "猫[ねこ]と本[ほん]のおかげで、とてもしあわせな日曜日[にちようび]になったと感[かん]じた。",
          "窓[まど]ぎわの席[せき]に長[なが]く居[い]すぎてしまったのではないかと心配[しんぱい]した。",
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
        question: "半年前[はんとしまえ]、筆者[ひっしゃ]がAIを使[つか]って日記[にっき]を付[つ]け始[はじ]めたきっかけは何[なん]ですか。",
        options: [
          "仕事[しごと]のメモを自然[しぜん]な日本語[にほんご]の文章[ぶんしょう]にまとめる練習[れんしゅう]をしたかったからです。",
          "白紙[はくし]のノートに向[む]かうと何[なに]を書[か]けばよいかわからず、いつも三日坊主[みっかぼうず]で終[お]わっていたからです。",
          "毎朝[まいあさ]十分[じゅっぷん]しか出来事[できごと]を記録[きろく]する時間[じかん]が取[と]れなかったからです。",
          "同僚[どうりょう]から、日々[ひび]の会話[かいわ]を覚[おぼ]えておくためにAIを使[つか]うようすすめられたからです。",
        ],
        correctIndex: 1,
        explanation:
          "Whenever facing a blank notebook, they never knew what to write and always quit after three days (「何を書けばよいかわからず、三日坊主で終わっていたからだ」).",
        explanationPt:
          "Diante de um caderno em branco, ele nunca sabia o que escrever e sempre desistia em três dias (「何を書けばよいかわからず、三日坊主で終わっていたからだ」).",
      },
      {
        question: "箇条書[かじょうが]きをAIにきれいな文章[ぶんしょう]へ直[なお]してもらうのを、筆者[ひっしゃ]がやめたのはなぜですか。",
        options: [
          "仕事[しごと]の大切[たいせつ]な出来事[できごと]が、AIの文章[ぶんしょう]から抜[ぬ]け落[お]ちることが多[おお]かったからです。",
          "毎晩[まいばん]箇条書[かじょうが]きを入力[にゅうりょく]するほうが、手書[てが]きより時間[じかん]がかかると感[かん]じたからです。",
          "仕上[しあ]がった日記[にっき]の表現[ひょうげん]がくだけすぎていて、後[あと]に残[のこ]しにくかったからです。",
          "一週間後[いっしゅうかんご]に読[よ]み返[かえ]したとき、どこか他人[たにん]の記録[きろく]を読[よ]んでいるような違和感[いわかん]を覚[おぼ]えたからです。",
        ],
        correctIndex: 3,
        explanation:
          "When rereading those entries a week later, they felt an odd unease, as if reading a stranger's record (「どこか他人の記録を読んでいるような違和感を覚えた」).",
        explanationPt:
          "Ao reler aquelas páginas uma semana depois, ele sentiu um estranhamento, como se lesse o relato de outra pessoa (「どこか他人の記録を読んでいるような違和感を覚えた」).",
      },
      {
        question: "AIと日記[にっき]の付[つ]き合[あ]い方[かた]について、筆者[ひっしゃ]が一番[いちばん]伝[つた]えたい結論[けつろん]は何[なん]ですか。",
        options: [
          "迷[まよ]いながら自分[じぶん]で言葉[ことば]を選[えら]ぶ時間[じかん]そのものが、心[こころ]を整理[せいり]してくれるということ。",
          "半年[はんとし]続[つづ]けて習慣[しゅうかん]になれば、もうAIからの質問[しつもん]は必要[ひつよう]なくなるということ。",
          "本物[ほんもの]の日記[にっき]を書[か]くためには、デジタルな道具[どうぐ]を一切[いっさい]使[つか]わないほうがよいということ。",
          "日記[にっき]をきれいな五行[ごぎょう]にまとめることで、出来事[できごと]をあとから思[おも]い出[だ]しやすくなるということ。",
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
        question: "三月[さんがつ]になると、日本[にほん]のコンビニの棚[たな]では何[なに]が春[はる]の訪[おとず]れを感[かん]じさせますか。",
        options: [
          "冷[つめ]たいそうめんと抹茶[まっちゃ]アイスクリームです。",
          "レジの横[よこ]に並[なら]ぶ中華[ちゅうか]まんとおでんです。",
          "桜餅[さくらもち]やいちごのサンドイッチが並[なら]ぶ、淡[あわ]いピンク色[いろ]のお菓子[かし]の棚[たな]です。",
          "栗[くり]やかぼちゃを使[つか]った期間限定[きかんげんてい]のスイーツです。",
        ],
        correctIndex: 2,
        explanation:
          "In March, snack shelves turn pale pink with sakura mochi and strawberry sandwiches (「桜餅やいちごのサンドイッチが並び」), signaling that spring is near.",
        explanationPt:
          "Em março, as prateleiras ficam em rosa-claro com sakura mochi e sanduíches de morango (「桜餅やいちごのサンドイッチが並び」), anunciando a chegada da primavera.",
      },
      {
        question: "中華[ちゅうか]まんやおでんがレジの横[よこ]に並[なら]び始[はじ]めるのは、いつごろですか。",
        options: [
          "春[はる]の風[かぜ]がまだ冷[つめ]たい三月[さんがつ]ごろです。",
          "夜[よる]の空気[くうき]が冷[ひ]え始[はじ]める十一月[じゅういちがつ]ごろです。",
          "夏[なつ]のレモン飲料[いんりょう]が売[う]り切[き]れた直後[ちょくご]の八月[はちがつ]ごろです。",
          "さつまいものお菓子[かし]が出[で]始[はじ]める九月[くがつ]ごろです。",
        ],
        correctIndex: 1,
        explanation:
          "Around November, as night air turns cold, the aroma of steamed buns and oden broth drifts from beside the register (「十一月ごろ、レジの横から湯気と一緒に中華まんやおでんのだしの香りが漂ってきます」).",
        explanationPt:
          "Por volta de novembro, quando o ar noturno esfria, o aroma de pãezinhos no vapor e caldo de oden sobe ao lado do caixa (「十一月ごろ、レジの横から湯気と一緒に中華まんやおでんのだしの香りが漂ってきます」).",
      },
      {
        question: "忙[いそが]しい週[しゅう]の帰[かえ]り道[みち]に季節[きせつ]の商品[しょうひん]を手[て]に取[と]ると、人[ひと]の心[こころ]はどうなりますか。",
        options: [
          "木々[きぎ]の変化[へんか]を見[み]に公園[こうえん]へ出[で]かけようという気持[きも]ちになる。",
          "家[いえ]で昔[むかし]ながらの季節[きせつ]料理[りょうり]を作[つく]る必要[ひつよう]がないと感[かん]じる。",
          "自分[じぶん]がどれだけ遅[おそ]くまで働[はたら]いていたかに気[き]づいてしまう。",
          "季節[きせつ]を実感[じっかん]して、少[すこ]しだけ心[こころ]の緊張[きんちょう]がほぐれる。",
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
        question: "子[こ]ぎつねが「目[め]に何[なに]か刺[さ]さった」と叫[さけ]んで洞穴[ほらあな]へ戻[もど]ってきたのはなぜですか。",
        options: [
          "生[う]まれてはじめて見[み]た雪[ゆき]に朝日[あさひ]が反射[はんしゃ]して、まぶしい光[ひかり]に驚[おどろ]いたからです。",
          "洞穴[ほらあな]の入口[いりぐち]から、とがった氷[こおり]のかけらが顔[かお]の上[うえ]に落[お]ちてきたからです。",
          "冬[ふゆ]の強[つよ]い風[かぜ]で、乾[かわ]いた雪[ゆき]がまっすぐ目[め]の中[なか]に飛[と]び込[こ]んだからです。",
          "遠[とお]くの町[まち]から光[ひか]る明[あか]るいランタンにびっくりしたからです。",
        ],
        correctIndex: 0,
        explanation:
          "Having seen snow for the very first time, the little fox was startled by the morning sun's glare on the white snow (「生まれてはじめて雪を見た子ぎつねは、その強い光に驚いてしまった」).",
        explanationPt:
          "Vendo neve pela primeira vez na vida, o raposinho se assustou com a luz intensa do sol refletida na neve branca (「生まれてはじめて雪を見た子ぎつねは、その強い光に驚いてしまった」).",
      },
      {
        question: "母[はは]ぎつねはなぜ、その夜[よる]子[こ]ぎつねといっしょに町[まち]へ行[い]く約束[やくそく]をしましたか。",
        options: [
          "もっと雪[ゆき]が深[ふか]くなる前[まえ]に、あたたかい食[た]べ物[もの]を探[さが]すためです。",
          "町[まち]のきらめく明[あか]かりや家々[いえいえ]を子[こ]ぎつねに見[み]せてあげるためです。",
          "白[しろ]い野原[のはら]でなくした毛糸[けいと]の手袋[てぶくろ]を買[か]い直[なお]すためです。",
          "雪[ゆき]で真[ま]っ赤[か]に凍[こご]えた子[こ]ぎつねの手[て]に、毛糸[けいと]の手袋[てぶくろ]を買[か]ってあげるためです。",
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
        question: "母[はは]ぎつねが町[まち]の手前[てまえ]で足[あし]を止[と]め、子[こ]ぎつねにひとりで行[い]くよう頼[たの]んだのはなぜですか。",
        options: [
          "明[あか]るい家[いえ]の窓[まど]のそばでは、人間[にんげん]に化[ば]ける術[じゅつ]が解[と]けてしまうからです。",
          "子[こ]ぎつねが黒[くろ]い帽子[ぼうし]の看板[かんばん]を自分[じぶん]で見[み]つけられるか試[ため]したかったからです。",
          "昔[むかし]、町[まち]で人間[にんげん]に追[お]いかけられて怖[こわ]い目[め]にあったことを思[おも]い出[だ]したからです。",
          "白銅貨[はくどうか]が二枚[にまい]しかなく、店[みせ]の人[ひと]に怪[あや]しまれるのが心配[しんぱい]だったからです。",
        ],
        correctIndex: 2,
        explanation:
          "She stopped dead after remembering a terrible time when humans chased her in town (「人間に追いかけられてひどい目にあったことを思い出したのです」).",
        explanationPt:
          "Ela parou de repente ao se lembrar de quando sofreu nas mãos dos humanos ao ser perseguida na cidade (「人間に追いかけられてひどい目にあったことを思い出したのです」).",
      },
      {
        question: "帽子屋[ぼうしや]で、子[こ]ぎつねはどうしてきつねのままの手[て]を差[さ]し出[だ]してしまいましたか。",
        options: [
          "雪[ゆき]で手[て]が冷[つめ]たくなりすぎて、母[はは]ぎつねの術[じゅつ]がとけてしまったからです。",
          "開[あ]いた戸[と]から流[なが]れ出[だ]したまぶしい光[ひかり]にあわてて、手[て]をまちがえてしまったからです。",
          "ちょうどいい大[おお]きさを選[えら]んでもらうため、わざときつねの手[て]を見[み]せたからです。",
          "雪[ゆき]の上[うえ]でつまずいて、うっかり両手[りょうて]とも出[だ]してしまったからです。",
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
        question: "お金[かね]を差[さ]し出[だ]すきつねの手[て]を見[み]た帽子屋[ぼうしや]の主人[しゅじん]は、どのように対応[たいおう]しましたか。",
        options: [
          "大声[おおごえ]も出[だ]さず、お金[かね]が本物[ほんもの]だと確[たし]かめてから、子[こ]ども用[よう]のあたたかい手袋[てぶくろ]を渡[わた]した。",
          "にっこり笑[わら]って、お金[かね]を受[う]け取[と]らずに手袋[てぶくろ]を一組[ひとくみ]プレゼントした。",
          "きつねの手[て]に気[き]づかないふりをして一度[いちど]戸[と]を閉[し]め、奥[おく]から手袋[てぶくろ]を取[と]ってきた。",
          "近所[きんじょ]の人[ひと]に見[み]つかる前[まえ]に、早[はや]く森[もり]へ走[はし]って帰[かえ]るように注意[ちゅうい]した。",
        ],
        correctIndex: 0,
        explanation:
          "Though startled for a split second, he did not shout. He clinked the coins to verify they were real and gave the fox warm children's mittens (「本物だと確かめると、棚から子ども用のあたたかい手袋を取り出して」).",
        explanationPt:
          "Embora surpreso por um instante, ele não gritou. Bateu as moedas para confirmar que eram verdadeiras e deu luvas infantis quentinhas ao raposinho (「本物だと確かめると、棚から子ども用のあたたかい手袋を取り出して」).",
      },
      {
        question: "物語[ものがたり]の最後[さいご]にある母[はは]ぎつねのつぶやきからは、どのような気持[きも]ちが伝[つた]わりますか。",
        options: [
          "厳[きび]しい約束[やくそく]を忘[わす]れた子[こ]ぎつねに対[たい]して、腹[はら]を立[た]てている。",
          "人間[にんげん]は決[けっ]してきつねを傷[きず]つけないと、完全[かんぜん]に信[しん]じきっている。",
          "人間[にんげん]の優[やさ]しさに心[こころ]を動[うご]かされつつも、まだ不思議[ふしぎ]さや迷[まよ]いが残[のこ]っている。",
          "自分[じぶん]も町[まち]まで歩[ある]いて行[い]き、あのやさしい子守唄[こもりうた]を聞[き]けばよかったと後悔[こうかい]している。",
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
        question: "お釈迦様[しゃかさま]が、大泥棒[おおどろぼう]の犍陀多[かんだた]を地獄[じごく]から救[すく]おうと考[かんが]えた理由[りゆう]は何[なん]ですか。",
        options: [
          "犍陀多[かんだた]が池[いけ]の底[そこ]から深[ふか]く祈[いの]りを捧[ささ]げていたからです。",
          "犍陀多[かんだた]がかつて小[ちい]さな蜘蛛[くも]の命[いのち]を助[たす]けた、一度[いちど]の慈悲[じひ]を思[おも]い出[だ]されたからです。",
          "犍陀多[かんだた]が死[し]ぬ直前[ちょくぜん]に、これまでの悪行[あくぎょう]を心[こころ]から反省[はんせい]していたからです。",
          "極楽[ごくらく]に住[す]む蜘蛛[くも]が、お釈迦様[しゃかさま]に犍陀多[かんだた]を助[たす]けるよう頼[たの]んだからです。",
        ],
        correctIndex: 1,
        explanation:
          "The Buddha recalled Kandata's one act of compassion: choosing not to crush a small spider on a forest path (「その一度の慈悲を思い出され」).",
        explanationPt:
          "Buda lembrou-se daquele único ato de compaixão de Kandata, ao decidir não esmagar uma pequena aranha na trilha da floresta (「その一度の慈悲を思い出され」).",
      },
      {
        question: "極楽[ごくらく]に立[た]っていながら、お釈迦様[しゃかさま]はどうして地獄[じごく]の底[そこ]を見[み]ることができましたか。",
        options: [
          "池[いけ]のふちに置[お]かれた水晶[すいしょう]のレンズを通[とお]して見下[みお]ろしたからです。",
          "水面[みなも]に浮[う]かぶ金色[きんいろ]の花[はな]びらをかき分[わ]けてのぞき込[こ]んだからです。",
          "三途[さんず]の川[かわ]から響[ひび]き上[あ]がる音[おと]に耳[みみ]を澄[す]ませていたからです。",
          "地獄[じごく]の真上[まうえ]にある蓮池[はすいけ]の水[みず]が、水晶[すいしょう]のように透[す]き通[とお]っていたからです。",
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
        question: "銀色[ぎんいろ]の糸[いと]を上[のぼ]っていた犍陀多[かんだた]が、途中[とちゅう]でひと休[やす]みしたのはなぜですか。",
        options: [
          "細[ほそ]い糸[いと]が暗闇[くらやみ]の中[なか]で危[あぶ]なく揺[ゆ]れ始[はじ]めたからです。",
          "お釈迦様[しゃかさま]がまだ上[うえ]から見守[みまも]っているか確[たし]かめたかったからです。",
          "地獄[じごく]と極楽[ごくらく]の距離[きょり]があまりに遠[とお]く、さすがの犍陀多[かんだた]もくたびれたからです。",
          "下[した]の血[ち]の池[いけ]から聞[き]こえる声[こえ]に驚[おどろ]いて手[て]が止[と]まったからです。",
        ],
        correctIndex: 2,
        explanation:
          "Tens of thousands of miles separate Hell from Paradise, so even sturdy Kandata grew exhausted and paused for a breather (「さすがの犍陀多もくたびれて、とうとう途中でひと休みすることにしました」).",
        explanationPt:
          "Dezenas de milhares de léguas separam o Inferno do Paraíso, de modo que até o resistente Kandata se cansou e parou para descansar (「さすがの犍陀多もくたびれて、とうとう途中でひと休みすることにしました」).",
      },
      {
        question: "思[おも]わず笑[わら]い出[だ]した犍陀多[かんだた]の目[め]に、どのような驚[おどろ]くべき光景[こうけい]が映[うつ]りましたか。",
        options: [
          "数[かぞ]え切[き]れないほどの罪人[ざいにん]たちが、蟻[あり]の行列[ぎょうれつ]のように同[おな]じ糸[いと]を上[のぼ]ってくる姿[すがた]です。",
          "暗[くら]い霧[きり]の中[なか]を、血[ち]の池[いけ]の水面[みなも]が上[うえ]へと迫[せま]ってくる様子[ようす]です。",
          "光[ひか]る銀[ぎん]の糸[いと]が、自分[じぶん]の手[て]の上[うえ]から少[すこ]しずつほつれ始[はじ]めた様子[ようす]です。",
          "すぐ真下[ました]で、針[はり]の山[やま]の針[はり]が鋭[するど]く光[ひか]っている姿[すがた]です。",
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
        question: "蜘蛛[くも]の糸[いと]が犍陀多[かんだた]のすぐ上[うえ]からぷつりと切[き]れたのは、まさにどの瞬間[しゅんかん]でしたか。",
        options: [
          "大勢[おおぜい]の罪人[ざいにん]たちが血[ち]の池[いけ]から上[のぼ]り始[はじ]めた瞬間[しゅんかん]です。",
          "糸[いと]は自分[じぶん]だけのものだと叫[さけ]び、ほかの罪人[ざいにん]に下[お]りろと怒鳴[どな]った瞬間[しゅんかん]です。",
          "ほかの罪人[ざいにん]を引[ひ]き離[はな]そうと、犍陀多[かんだた]がさらに速[はや]く上[のぼ]り始[はじ]めた瞬間[しゅんかん]です。",
          "千人目[せんにんめ]の罪人[ざいにん]の重[おも]みが糸[いと]の下[した]にかかった瞬間[しゅんかん]です。",
        ],
        correctIndex: 1,
        explanation:
          "The thread had held firm until the very instant (「その途端でございます」) Kandata yelled that it was his alone and told the others to get down (「この蜘蛛の糸はおれのものだぞ」).",
        explanationPt:
          "O fio se manteve firme até o exato instante (「その途端でございます」) em que Kandata gritou que era só dele e mandou os outros descerem (「この蜘蛛の糸はおれのものだぞ」).",
      },
      {
        question: "お釈迦様[しゃかさま]が悲[かな]しそうなお顔[かお]で蓮池[はすいけ]のふちを再[ふたた]び歩[ある]き始[はじ]めたのはなぜですか。",
        options: [
          "銀[ぎん]の糸[いと]が細[ほそ]すぎて、罪人[ざいにん]たちを支[ささ]えられなかったからです。",
          "ほかの罪人[ざいにん]たちが順番[じゅんばん]を待[ま]たずに上[のぼ]ってきてしまったからです。",
          "極楽[ごくらく]の朝[あさ]が終[お]わり、もうお昼[ひる]近[ちか]くになっていたからです。",
          "自分[じぶん]ばかり地獄[じごく]から抜[ぬ]け出[だ]そうとする犍陀多[かんだた]の無慈悲[むじひ]な心[こころ]が浅[あさ]ましく映[うつ]ったからです。",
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
