import type { ReadingComprehensionQuestion } from "@/data/graded-reading-types";

export interface TadokuBookItem {
  id: string;
  language: "JP";
  levelNumber: 1 | 2 | 3;
  levelLabel: "Level 1 (N5)" | "Level 2 (N4)" | "Level 3 (N3)";
  levelLabelPt: "Nível 1 (N5)" | "Nível 2 (N4)" | "Nível 3 (N3)";
  tadokuUrl: string;
  title: string;
  englishTitle: string;
  portugueseTitle: string;
  comprehension: ReadingComprehensionQuestion[];
}

/**
 * Curated free Tadoku illustrated books on tadoku.org (NPO多言語多読).
 * Nook links directly to tadoku.org without copying book text or illustrations,
 * pairing each book with original comprehension questions verified against its PDF.
 */
export const TADOKU_BOOKS: TadokuBookItem[] = [
  {
    id: "tadoku-64041",
    language: "JP",
    levelNumber: 1,
    levelLabel: "Level 1 (N5)",
    levelLabelPt: "Nível 1 (N5)",
    tadokuUrl: "https://tadoku.org/japanese/book/64041/",
    title: "京都のかえると大阪のかえる",
    englishTitle: "The Frog of Kyoto and the Frog of Osaka",
    portugueseTitle: "O sapo de Quioto e o sapo de Osaka",
    comprehension: [
      {
        question: "京都[きょうと]のかえるは、どうして大阪[おおさか]へ 行[い]こうと 思[おも]いましたか。",
        options: [
          "京都[きょうと]の 町[まち]が きらいだったから。",
          "にぎやかな大阪[おおさか]を 見[み]たかったから。",
          "大阪[おおさか]の 友[とも]だちに 呼[よ]ばれたから。",
        ],
        correctIndex: 1,
        explanation:
          "The Kyoto frog liked pretty Kyoto, but had never been to Osaka and wanted to see the lively city.",
        explanationPt:
          "O sapo de Quioto gostava da sua cidade bonita, mas nunca tinha ido a Osaka e queria ver a cidade animada.",
      },
      {
        question: "二[に]ひきのかえるは、どこで 会[あ]いましたか。",
        options: [
          "山[やま]の 一番上[いちばんうえ]。",
          "川[かわ]の そば。",
          "京都[きょうと]の 駅[えき]。",
        ],
        correctIndex: 0,
        explanation:
          "Walking toward each other's cities, the two frogs met right at the top of the mountain.",
        explanationPt:
          "Caminhando cada um em direção à cidade do outro, os dois sapos se encontraram bem no topo da montanha.",
      },
      {
        question: "せのびをしたあと、二[に]ひきのかえるは どうしましたか。",
        options: [
          "いっしょに大阪[おおさか]まで 歩[ある]いて 行[い]った。",
          "相手[あいて]の 町[まち]が 自分[じぶん]の 町[まち]と 同[おな]じだと 思[おも]って、帰[かえ]った。",
          "山[やま]の 上[うえ]に 住[す]むことにした。",
        ],
        correctIndex: 1,
        explanation:
          "Because frogs' eyes face backward when they stand up, each frog looked back at his own city, thought the other town looked identical, and went home.",
        explanationPt:
          "Ao ficar na ponta dos pés, cada sapo acabou olhando para a própria cidade atrás de si, achou que a outra cidade era igual e voltou para casa.",
      },
    ],
  },
  {
    id: "tadoku-8884",
    language: "JP",
    levelNumber: 1,
    levelLabel: "Level 1 (N5)",
    levelLabelPt: "Nível 1 (N5)",
    tadokuUrl: "https://tadoku.org/japanese/book/8884/",
    title: "ディアさんの冬休み",
    englishTitle: "Dia's Winter Vacation",
    portugueseTitle: "As férias de inverno da Dia",
    comprehension: [
      {
        question: "ディアさんは どこから 来[き]て、どんな アルバイトをしていますか。",
        options: [
          "タイから 来[き]て、本屋[ほんや]で アルバイトをしている。",
          "ベトナムから 来[き]て、レストランで アルバイトをしている。",
          "タイから 来[き]て、山梨[やまなし]の ホテルで アルバイトをしている。",
        ],
        correctIndex: 0,
        explanation:
          "Dia introduces herself as a university exchange student from Thailand living in Tokyo who works part-time at a bookstore.",
        explanationPt:
          "Dia se apresenta como estudante intercambista da Tailândia morando em Tóquio que trabalha meio período em uma livraria.",
      },
      {
        question: "新宿駅[しんじゅくえき]から 山梨[やまなし]（富士山駅[ふじさんえき]）まで、電車[でんしゃ]で どのくらい かかりますか。",
        options: [
          "30分[ぷん]くらい。",
          "2時間[じかん]くらい。",
          "6時間[じかん]くらい。",
        ],
        correctIndex: 1,
        explanation:
          "Naomi tells Dia it is not too far, about two hours from Shinjuku to Fujisan Station.",
        explanationPt:
          "Naomi explica para Dia que não é muito longe, cerca de duas horas de Shinjuku até a estação Fujisan.",
      },
      {
        question: "二[ふた]りは 庭[にわ]で 雪[ゆき]だるまの 次[つぎ]に 何[なに]を 作[つく]りましたか。",
        options: [
          "雪[ゆき]の 城[しろ]。",
          "雪[ゆき]の 家[いえ]「かまくら」。",
          "氷[こおり]の すべり台[だい]。",
        ],
        correctIndex: 1,
        explanation:
          "After building a snowman, they built a kamakura (snow hut), which Dia enjoyed so much inside that she wanted to make another one.",
        explanationPt:
          "Depois do boneco de neve, elas construíram um kamakura (cabana de neve), e Dia gostou tanto de entrar lá que quis fazer outro.",
      },
    ],
  },
  {
    id: "tadoku-6873",
    language: "JP",
    levelNumber: 1,
    levelLabel: "Level 1 (N5)",
    levelLabelPt: "Nível 1 (N5)",
    tadokuUrl: "https://tadoku.org/japanese/book/6873/",
    title: "日本の城",
    englishTitle: "Japanese Castles",
    portugueseTitle: "Castelos do Japão",
    comprehension: [
      {
        question: "この本[ほん]によると、天守[てんしゅ]が 日本[にほん]で 一番[いちばん] 古[ふる]い 城[しろ]は どれですか。",
        options: [
          "松本城[まつもとじょう]。",
          "名古屋城[なごやじょう]。",
          "大阪城[おおさかじょう]。",
        ],
        correctIndex: 0,
        explanation:
          "The book notes that Matsumoto Castle in Nagano Prefecture has the oldest castle keep in Japan.",
        explanationPt:
          "O livro destaca que o Castelo de Matsumoto, em Nagano, tem a torre principal (tenshu) mais antiga do Japão.",
      },
      {
        question: "江戸城[えどじょう]は、今[いま] 何[なに]に なっていますか。",
        options: [
          "美術館[びじゅつかん]。",
          "天皇[てんのう]の 家[いえ]（皇居[こうきょ]）。",
          "大学[だいがく]。",
        ],
        correctIndex: 1,
        explanation:
          "Edo Castle used to be the shogun's castle, and today it is the Imperial Palace (Kokyo), home of the Emperor.",
        explanationPt:
          "O Castelo de Edo era o castelo do xogum e hoje é o Palácio Imperial (Kokyo), residência do Imperador.",
      },
      {
        question: "白[しろ]くて、「白鷺城[しらさぎじょう]」と 呼[よ]ばれ、日本[にほん]で 一番[いちばん] 大[おお]きい 城[しろ]は どれですか。",
        options: [
          "熊本城[くまもとじょう]。",
          "首里城[しゅりじょう]。",
          "姫路城[ひめじじょう]。",
        ],
        correctIndex: 2,
        explanation:
          "Himeji Castle in Hyogo Prefecture is white, known as Shirasagi-jo (White Heron Castle), and is the largest castle in Japan.",
        explanationPt:
          "O Castelo de Himeji, em Hyogo, é branco, conhecido como Castelo da Garça Branca (Shirasagi-jo) e é o maior castelo do Japão.",
      },
    ],
  },
  {
    id: "tadoku-44313",
    language: "JP",
    levelNumber: 2,
    levelLabel: "Level 2 (N4)",
    levelLabelPt: "Nível 2 (N4)",
    tadokuUrl: "https://tadoku.org/japanese/book/44313/",
    title: "夜の図書館",
    englishTitle: "The Library at Night",
    portugueseTitle: "A biblioteca à noite",
    comprehension: [
      {
        question: "山田[やまだ]さんが パソコンをつけると、カウンターの 黒[くろ]い 本[ほん]は どうなりましたか。",
        options: [
          "本[ほん]が 消[き]えて なくなった。",
          "本[ほん]の ページが 勝手[かって]に 開[ひら]いた。",
          "学生[がくせい]が 走[はし]って 持[も]って 行[い]った。",
        ],
        correctIndex: 0,
        explanation:
          "Each night Yamada heard a voice and saw a black book on the counter, but as soon as Yamada turned on the computer to process the return, the book vanished.",
        explanationPt:
          "À noite, Yamada ouvia uma voz e via um livro preto no balcão, mas assim que ligava o computador para registrar a devolução, o livro desaparecia.",
      },
      {
        question: "あとで 図書館[としょかん]に 来[き]た お母[かあ]さんは、黒[くろ]い 本[ほん]について 何[なに]を 話[はな]しましたか。",
        options: [
          "古本屋[ふるほんや]で 安[やす]く 買[か]った 本[ほん]だと言[い]った。",
          "3か月前[げつまえ]に 亡[な]くなった 息子[むすこ]の 太郎[たろう]さんの 荷物[にもつ]の 中[なか]にあったと言[い]った。",
          "山田[やまだ]さんに プレゼントしたい 本[ほん]だと言[い]った。",
        ],
        correctIndex: 1,
        explanation:
          "The mother explained that her son Taro had passed away in a traffic accident three months earlier, and they found this library book among his belongings.",
        explanationPt:
          "A mãe contou que seu filho Taro havia falecido em um acidente de trânsito três meses antes, e o livro da biblioteca estava entre os pertences dele.",
      },
      {
        question: "山田[やまだ]さんが 本[ほん]を 返[かえ]す 手続[てつづ]きをしたとき、どんな 声[こえ]が 聞[き]こえましたか。",
        options: [
          "「もう一冊[いっさつ] 借[か]りたい」",
          "「やっと 返[かえ]せた」",
          "「ありがとう、さようなら」",
        ],
        correctIndex: 1,
        explanation:
          "As soon as Yamada completed the return procedure, a voice whispered that it was finally returned, and the nighttime voice was never heard again.",
        explanationPt:
          "Assim que Yamada concluiu a devolução do livro, ouviu a voz dizer que finalmente conseguiu devolver, e a voz noturna nunca mais apareceu.",
      },
    ],
  },
  {
    id: "tadoku-6987",
    language: "JP",
    levelNumber: 2,
    levelLabel: "Level 2 (N4)",
    levelLabelPt: "Nível 2 (N4)",
    tadokuUrl: "https://tadoku.org/japanese/book/6987/",
    title: "北海道",
    englishTitle: "Hokkaido",
    portugueseTitle: "Hokkaido",
    comprehension: [
      {
        question: "昔[むかし]、北海道[ほっかいどう]は どうして「道[どう]」という 名前[なまえ]に なりましたか。",
        options: [
          "雪[ゆき]が 多[おお]くて 道[みち]が 見[み]えなかったから。",
          "札幌県[さっぽろけん]、函館県[はこだてけん]、根室県[ねむろけん]の 3つの 県[けん]が 不便[ふべん]で、1つにまとめたから。",
          "東京[とうきょう]と 同[おな]じ 大[おお]きさだったから。",
        ],
        correctIndex: 1,
        explanation:
          "Hokkaido used to be divided into three prefectures (Sapporo, Hakodate, and Nemuro), which proved inconvenient, so they were combined into one Do.",
        explanationPt:
          "Antigamente Hokkaido era dividida em três províncias (Sapporo, Hakodate e Nemuro), o que era pouco prático, então foram unidas em uma só.",
      },
      {
        question: "北海道[ほっかいどう]の 東[ひがし]の ほうでは、冬[ふゆ]の 海[うみ]で 何[なに]を 見[み]ることができますか。",
        options: [
          "流氷[りゅうひょう]。",
          "サンゴ礁[しょう]。",
          "大きな 船[ふね]の 祭[まつ]り。",
        ],
        correctIndex: 0,
        explanation:
          "Eastern Hokkaido has less snow than the west, and in winter you can see drift ice (ryuhyo) on the sea.",
        explanationPt:
          "O leste de Hokkaido tem menos neve do que o oeste, e no inverno é possível ver gelo à deriva (ryuhyo) no mar.",
      },
      {
        question: "北海道弁[ほっかいどうべん]の「なまら」は、どんな 意味[いみ]ですか。",
        options: [
          "さようなら。",
          "気[き]にしないでください。",
          "とても。",
        ],
        correctIndex: 2,
        explanation:
          "The book introduces namara as Hokkaido dialect for totemo (very), alongside azumashii (comfortable) and nanmo nanmo (don't mention it).",
        explanationPt:
          "O livro apresenta namara como o dialeto de Hokkaido para totemo (muito), junto com azumashii (aconchegante) e nanmo nanmo (imagina, de nada).",
      },
    ],
  },
  {
    id: "tadoku-5494",
    language: "JP",
    levelNumber: 2,
    levelLabel: "Level 2 (N4)",
    levelLabelPt: "Nível 2 (N4)",
    tadokuUrl: "https://tadoku.org/japanese/book/5494/",
    title: "ヴィトリアレジア ブラジル先住民のお話から",
    englishTitle: "Victoria Regia (An Indigenous Brazilian Legend)",
    portugueseTitle: "Vitória-Régia (Lenda indígena brasileira)",
    comprehension: [
      {
        question: "月[つき]の 神様[かみさま]「ジャシ」は、夜[よる] 地上[ちじょう]に 来[き]て 何[なに]を しますか。",
        options: [
          "森[もり]の 動物[どうぶつ]に 食べ物[たべもの]を あげる。",
          "いちばん きれいな 女[おんな]の 子[こ]を 選[えら]んで、空[そら]の 星[ほし]にする。",
          "湖[みずうみ]の 水[みず]を 全部[ぜんぶ] 飲[の]んでしまう。",
        ],
        correctIndex: 1,
        explanation:
          "In the legend, the moon goddess Jaci comes down to Earth at night, chooses the prettiest girl, and turns her into a star in the sky.",
        explanationPt:
          "Na lenda, a deusa da lua Jaci desce à Terra à noite, escolhe a moça mais bonita e a transforma em uma estrela no céu.",
      },
      {
        question: "ナヤは どうして 湖[みずうみ]に 飛[と]び 込[こ]みましたか。",
        options: [
          "暑[あつ]くて 泳[およ]ぎたかったから。",
          "水[みず]の 上[うえ]に 映[うつ]った 月[つき]を ジャシだと 思[おも]って 走[はし]ったから。",
          "おじいさんに 呼[よ]ばれたから。",
        ],
        correctIndex: 1,
        explanation:
          "Exhausted by the lake, Naiá saw the moon reflected on the water, thought Jaci was right there, and ran and jumped into the lake.",
        explanationPt:
          "Exausta à beira do lago, Naiá viu a lua refletida na água, achou que era Jaci e correu para se jogar no lago.",
      },
      {
        question: "ジャシは ナヤを 何[なに]に 変[か]えましたか。",
        options: [
          "空[そら]の いちばん 大[おお]きい 星[ほし]。",
          "夜[よる] 水[みず]の 上[うえ]で 咲[さ]く 白[しろ]い 花[はな]「ヴィトリアレジア」。",
          "アマゾンの 森[もり]の 白[しろ]い 鳥[とり]。",
        ],
        correctIndex: 1,
        explanation:
          "Feeling sorry for Naiá, Jaci turned her into a 'star of the water', the white night-blooming water lily Vitória-Régia.",
        explanationPt:
          "Com pena de Naiá, Jaci a transformou em uma 'estrela das águas', a flor branca noturna vitória-régia.",
      },
    ],
  },
  {
    id: "tadoku-39177",
    language: "JP",
    levelNumber: 3,
    levelLabel: "Level 3 (N3)",
    levelLabelPt: "Nível 3 (N3)",
    tadokuUrl: "https://tadoku.org/japanese/book/39177/",
    title: "徒然草",
    englishTitle: "Tsurezuregusa (Three Monk Stories)",
    portugueseTitle: "Tsurezuregusa (Três histórias de monges)",
    comprehension: [
      {
        question:
          "仁和寺[にんなじ]のお坊[ぼう]さんは、どうして 本当[ほんとう]の 石清水八幡宮[いわしみずはちまんぐう]に お参[まい]りできませんでしたか。",
        options: [
          "雨[あめ]が ひどくて 途中[とちゅう]で 帰[かえ]ったから。",
          "山[やま]の 上[うえ]にあることを 知[し]らず、山[やま]の 下[した]の お寺[てら]と 神社[じんじゃ]だけ お参[まい]りしたから。",
          "道[みち]に 迷[まよ]って 出雲神社[いずもじんじゃ]に 着[つ]いてしまったから。",
        ],
        correctIndex: 1,
        explanation:
          "The elderly monk never asked anyone beforehand, prayed only at the temple and shrine at the foot of the mountain, and missed the real Iwashimizu Hachimangu at the top.",
        explanationPt:
          "O monge idoso não perguntou nada antes de ir, rezou apenas no templo e no santuário ao pé da montanha e deixou de subir até o verdadeiro Iwashimizu Hachimangu no topo.",
      },
      {
        question:
          "暗[くら]い 道[みち]で お坊[ぼう]さんの 首[くび]に 飛[と]びついて 川[かわ]に 落[お]としたのは、本当[ほんとう]は 何[なに]でしたか。",
        options: [
          "お坊[ぼう]さんの お寺[てら]の 犬[いぬ]。",
          "山[やま]から 出[で]てきた 猫又[ねこまた]。",
          "連歌[れんが]の 遊[あそ]びを いっしょにした 友[とも]だち。",
        ],
        correctIndex: 0,
        explanation:
          "Terrified by talk of the man-eating nekomata, the monk panicked in the dark and fell into the river when his own temple dog happily jumped up to welcome him home.",
        explanationPt:
          "Assustado com as histórias sobre o nekomata, o monge entrou em pânico no escuro e caiu no rio quando o próprio cachorro do templo pulou feliz para recebê-lo.",
      },
      {
        question:
          "出雲神社[いずもじんじゃ]の 狛犬[こまいぬ]は、どうして 反対向[はんたいむ]きになっていましたか。",
        options: [
          "古[ふる]い 仏教[ぶっきょう]の 特別[とくべつ]な 意味[いみ]が あったから。",
          "強[つよ]い 風[かぜ]で 動[うご]いてしまったから。",
          "村[むら]の 子[こ]どもたちが いつも 反対向[はんたいむ]きにして 遊[あそ]んでいたから。",
        ],
        correctIndex: 2,
        explanation:
          "Shokai Shonin wept thinking the backward guardian statues held deep sacred meaning, until a shrine attendant explained that village children kept turning them around.",
        explanationPt:
          "Shokai Shonin chorou emocionado achando que as estátuas viradas ao contrário tinham um sentido profundo, até o funcionário do santuário explicar que as crianças da vila sempre as viravam.",
      },
    ],
  },
  {
    id: "tadoku-48397",
    language: "JP",
    levelNumber: 3,
    levelLabel: "Level 3 (N3)",
    levelLabelPt: "Nível 3 (N3)",
    tadokuUrl: "https://tadoku.org/japanese/book/48397/",
    title: "眠い町",
    englishTitle: "The Sleepy Town",
    portugueseTitle: "A cidade sonolenta",
    comprehension: [
      {
        question:
          "眠[ねむ]い 町[まち]の じいさんは、どうして Kに 特別[とくべつ]な 砂[すな]を 世界中[せかいじゅう]へ 持[も]って 行[い]ってほしいと 頼[たの]みましたか。",
        options: [
          "大[おお]きな 船[ふね]や 鉄道[てつどう]を もっと 速[はや]く 作[つく]るため。",
          "美[うつく]しい 山[やま]や 森[もり]や 野原[のはら]を いつまでも 守[まも]るため。",
          "世界中[せかいじゅう]の 町[まち]を 全部[ぜんぶ] 灰色[はいいろ]に 変[か]えるため。",
        ],
        correctIndex: 1,
        explanation:
          "The old king feared endless ships and railways would leave not a single tree or flower left, so he gave K special sand to protect nature.",
        explanationPt:
          "O velho rei temia que navios e ferrovias sem fim não deixassem nenhuma árvore ou flor no mundo, então deu a K a areia especial para proteger a natureza.",
      },
      {
        question:
          "Kが 工事[こうじ]の 監督[かんとく]に 少[すこ]し 砂[すな]をかけると、どうなりましたか。",
        options: [
          "監督[かんとく]が 眠[ねむ]くなって、みんなに 少[すこ]し 休[やす]むように 言[い]い、みんなで ぐうぐう 眠[ねむ]った。",
          "建物[たてもの]が すぐに 壊[こわ]れて 消[き]えてしまった。",
          "監督[かんとく]が 怒[おこ]って Kを 追[お]いかけた。",
        ],
        correctIndex: 0,
        explanation:
          "Feeling sorry for the exhausted builders, K sprinkled a little sand on the foreman, who grew sleepy and told everyone to take a break so they all fell fast asleep.",
        explanationPt:
          "Com pena dos trabalhadores exaustos, K jogou um pouco de areia no chefe da obra, que ficou com sono e mandou todos descansarem, fazendo todo mundo dormir profundamente.",
      },
      {
        question:
          "砂[すな]がなくなって 眠[ねむ]い 町[まち]へ 帰[かえ]ったとき、Kは 何[なに]を 見[み]て びっくりしましたか。",
        options: [
          "やせた 犬[いぬ]が 町[まち]の 王[おう]に なっていたこと。",
          "静[しず]かな 町[まち]は もうなく、高[たか]い 建物[たてもの]や 煙突[えんとつ]、工場[こうじょう]、電車[でんしゃ]のある 町[まち]に 変[か]わっていたこと。",
          "町[まち]の 人[ひと]たちが 全員[ぜんいん] 道[みち]で 眠[ねむ]っていたこと。",
        ],
        correctIndex: 1,
        explanation:
          "When K returned expecting to become prince, the quiet gray town was gone, replaced by tall buildings, smoking chimneys, noisy factories, and trains.",
        explanationPt:
          "Quando K voltou esperando se tornar príncipe, a cidade cinzenta e silenciosa já não existia, tendo dado lugar a prédios altos, chaminés soltando fumaça, fábricas barulhentas e trens.",
      },
    ],
  },
  {
    id: "tadoku-7029",
    language: "JP",
    levelNumber: 3,
    levelLabel: "Level 3 (N3)",
    levelLabelPt: "Nível 3 (N3)",
    tadokuUrl: "https://tadoku.org/japanese/book/7029/",
    title: "Nessy",
    englishTitle: "Nessy",
    portugueseTitle: "Nessy",
    comprehension: [
      {
        question: "カワウソの ネシは、どんな 魚[さかな]しか 食[た]べませんか。",
        options: [
          "マグロ。",
          "サバ。",
          "サーモントラウト。",
        ],
        correctIndex: 2,
        explanation:
          "Nessy's favorite food is fish, but she is picky and only eats salmon trout.",
        explanationPt:
          "A comida favorita da Nessy é peixe, mas ela é exigente e só come truta-salmão (salmon trout).",
      },
      {
        question:
          "ネシは、引[ひ]き出[だ]しの 物[もの]を 出[だ]しているところを 見[み]つかると、どうしますか。",
        options: [
          "すぐに 死[し]んだふりをする。",
          "洗面所[せんめんじょ]の シンクへ 逃[に]げる。",
          "靴[くつ]を 噛[か]んで 隠[かく]れる。",
        ],
        correctIndex: 0,
        explanation:
          "Nessy loves emptying drawers, and because she knows she will get scolded, she immediately plays dead the moment she is caught.",
        explanationPt:
          "Nessy adora tirar coisas das gavetas e, como sabe que vai levar bronca, se finge de morta no exato instante em que é flagrada.",
      },
      {
        question:
          "犬[いぬ]と 一緒[いっしょ]に 育[そだ]った ネシが 犬[いぬ]たちと 遊[あそ]ぶと、いつも どうなりますか。",
        options: [
          "犬[いぬ]たちより ずっと 速[はや]く 走[はし]れる。",
          "足[あし]が 短[みじか]いため、いつも 追[お]い越[こ]されてしまう。",
          "犬[いぬ]たちを プールに 投[な]げ入[い]れてしまう。",
        ],
        correctIndex: 1,
        explanation:
          "Because Nessy grew up alongside dogs, she thinks she is a dog too, but with her short legs they always outrun her.",
        explanationPt:
          "Como cresceu junto com cachorros, Nessy acha que também é um cachorro, mas por ter pernas curtas ela sempre acaba ficando para trás.",
      },
    ],
  },
  {
    id: "tadoku-52749",
    language: "JP",
    levelNumber: 3,
    levelLabel: "Level 3 (N3)",
    levelLabelPt: "Nível 3 (N3)",
    tadokuUrl: "https://tadoku.org/japanese/book/52749/",
    title: "くるみもち",
    englishTitle: "Walnut Mochi",
    portugueseTitle: "Mochi de nozes",
    comprehension: [
      {
        question:
          "筆者[ひっしゃ]は 毎年[まいとし] どこで おもちを 食[た]べ、くるみもちに 何[なに]を 使[つか]いますか。",
        options: [
          "岩手県[いわてけん]の 両親[りょうしん]の 家[いえ]で 食[た]べ、秋[あき]に 拾[ひろ]った 日本[にほん]の くるみ「オニグルミ」を 使[つか]う。",
          "東京[とうきょう]の 自宅[じたく]で 食[た]べ、スーパーで 買[か]った くるみだけを 使[つか]う。",
          "北海道[ほっかいどう]の 祖父[そふ]の 家[いえ]で 食[た]べ、きなこと 砂糖[さとう]だけを 使[つか]う。",
        ],
        correctIndex: 0,
        explanation:
          "Every New Year the author visits their parents' home in Iwate Prefecture and makes walnut mochi using native Japanese walnuts (onigurumi) gathered in autumn.",
        explanationPt:
          "Todo Ano-Novo, a autora visita a casa dos pais em Iwate e prepara mochi de nozes usando nozes japonesas (onigurumi) colhidas do chão no outono.",
      },
      {
        question:
          "お父[とう]さんの くるみもち作[づく]りは、おじいさんの ときと どう 違[ちが]いましたか。",
        options: [
          "お父[とう]さんは だまって 一人[ひとり]で 静[しず]かに 作[つく]った。",
          "お父[とう]さんは 毎年[まいとし] 大騒[おおさわ]ぎしながら、いろいろな 味[あじ]の くるみもちを 作[つく]った。",
          "お父[とう]さんは しょうゆを ぜんぜん 使[つか]わなかった。",
        ],
        correctIndex: 1,
        explanation:
          "Unlike the stern grandfather who worked in silence, the father made a big lively fuss every year about too much sugar, soy sauce, or hot water, creating different flavors each time.",
        explanationPt:
          "Ao contrário do avô severo que preparava tudo em silêncio, o pai fazia a maior algazarra todo ano reclamando do açúcar, do shoyu ou da água quente, criando sabores diferentes a cada vez.",
      },
      {
        question:
          "お父[とう]さんが 亡[な]くなったあとの お正月[しょうがつ]、だれが「ぼくが作[つく]ろうかな」と 言[い]って くるみだれを 作[つく]りましたか。",
        options: [
          "お母[かあ]さん。",
          "近所[きんじょ]の 友[とも]だち。",
          "十三歳[じゅうさんさい]の 息子[むすこ]。",
        ],
        correctIndex: 2,
        explanation:
          "The author's thirteen-year-old son volunteered to make the walnut sauce, and even though the author worried he was adding too much sugar and soy sauce, everyone agreed it tasted delicious.",
        explanationPt:
          "O filho de treze anos da autora se ofereceu para fazer o molho de nozes e, mesmo ela preocupada com a quantidade de açúcar e shoyu, todos concordaram que ficou delicioso.",
      },
    ],
  },
];
