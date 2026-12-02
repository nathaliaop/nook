import type { ReadingComprehensionQuestion } from "@/data/graded-reading-types";

export interface TadokuBookItem {
  id: string;
  language: "JP";
  levelNumber: 1 | 2;
  levelLabel: "Level 1 (N5)" | "Level 2 (N4)";
  levelLabelPt: "Nível 1 (N5)" | "Nível 2 (N4)";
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
];
