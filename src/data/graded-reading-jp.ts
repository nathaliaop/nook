import type { GradedReadingItem } from "./graded-reading-types";

export const JP_GRADED_READINGS: GradedReadingItem[] = [
  // =========================================================================
  // MINI-BOOKS (3 serialized stories, 3–4 chapters each)
  // =========================================================================
  {
    id: "jp-book-rainy-cat",
    language: "JP",
    format: "book",
    title: "雨の日のねこ",
    titleRuby: "雨[あめ]の日[ひ]のねこ",
    englishTitle: "The Rainy-Day Cat",
    levelBadge: "Easy · N5",
    blurb:
      "A small calico cat shelters under a quiet stationery shop awning, beginning a gentle rainy-day friendship.",
    chapters: [
      {
        title: "第一章・雨の火曜日",
        titleRuby: "第一章[だいいっしょう]・雨[あめ]の火曜日[かようび]",
        subtitle: "Chapter 1 · A Rainy Tuesday",
        paragraphs: [
          {
            text: "古[ふる]い商店街[しょうてんがい]のはしに、わたしの小[ちい]さな文房具屋[ぶんぼうぐや]があります。ノートや鉛筆[えんぴつ]、きれいな絵[え]はがきを売[う]っています。雨[あめ]の日[ひ]はお客[きゃく]さんが少[すく]ないので、お店[みせ]はとても静[しず]かです。",
            english:
              "At the edge of an old shopping street sits my little stationery shop. I sell notebooks, pencils, and pretty postcards. On rainy days there are few customers, so the shop is very quiet.",
          },
          {
            text: "ある雨[あめ]の火曜日[かようび]、午後[ごご]三時[さんじ]ごろのことでした。ガラスのドアの外[そと]で、小[ちい]さな声[こえ]が聞[き]こえました。「にゃあ」と細[ほそ]い声[こえ]です。そっと外[そと]を見[み]ると、お店[みせ]のひさしの下[した]に一匹[いっぴき]の三毛猫[みけねこ]がすわっていました。",
            english:
              "One rainy Tuesday around three in the afternoon, I heard a tiny voice outside the glass door, a thin little 'meow.' When I peeked outside, a calico cat was sitting beneath the shop's awning.",
          },
          {
            text: "ねこは体[からだ]がすこしぬれて、ちいさくまるくなっていました。わたしは店[みせ]の奥[おく]からあたたかいタオルと、小[ちい]さなお皿[さら]を持[も]ってきました。お皿[さら]にあたたかいミルクをすこし入[い]れて、ドアのそばにそっと置[お]きました。",
            english:
              "The cat's fur was a little damp, and she was curled up into a tiny ball. I fetched a warm towel and a small saucer from the back of the shop. I poured a little warm milk into the saucer and set it gently beside the door.",
          },
          {
            text: "わたしが一歩[いっぽ]うしろにさがると、三毛猫[みけねこ]はゆっくり近[ちか]づいてきました。すこしだけミルクを飲[の]んで、タオルの上[うえ]にちょこんとすわりました。雨[あめ]の音[おと]を聞[き]きながら、わたしたちはしばらく静[しず]かに過[す]ごしました。",
            english:
              "When I took a step back, the calico cat crept closer. She drank a little of the milk and perched neatly on top of the towel. Listening to the sound of the rain, we spent a quiet while together.",
          },
        ],
        glossary: [
          { word: "文房具屋", reading: "ぶんぼうぐや", meaning: "stationery shop" },
          { word: "ひさし", reading: "ひさし", meaning: "awning; eaves" },
          { word: "三毛猫", reading: "みけねこ", meaning: "calico cat" },
          { word: "お皿", reading: "おさら", meaning: "saucer; small plate" },
          { word: "そっと", reading: "そっと", meaning: "gently; quietly" },
        ],
      },
      {
        title: "第二章・三時の約束",
        titleRuby: "第二章[だいにしょう]・三時[さんじ]の約束[やくそく]",
        subtitle: "Chapter 2 · The Three O'Clock Routine",
        paragraphs: [
          {
            text: "三日[みっか]あとの金曜日[きんようび]、また朝[あさ]から雨[あめ]がふりました。わたしは朝[あさ]、お店[みせ]をあけながら「きょうも来[く]るかな」と思[おも]いました。棚[たな]のノートをならべていると、午後[ごご]三時[さんじ]になりました。",
            english:
              "Three days later on Friday, rain fell again from the morning. As I opened the shop, I wondered, 'Will she come today too?' While I was arranging notebooks on the shelves, three o'clock arrived.",
          },
          {
            text: "そのとき、ドアのまえに白[しろ]と茶色[ちゃいろ]と黒[くろ]のしっぽが見[み]えました。あの三毛猫[みけねこ]です。きょうは前[まえ]よりすこし落[お]ち着[つ]いた顔[かお]をして、ガラスのむこうからわたしを見[み]あげています。",
            english:
              "Just then, a white, brown, and black tail appeared in front of the door. It was the calico cat. Today she looked a little calmer than before, gazing up at me through the glass.",
          },
          {
            text: "わたしはすぐにあたたかいタオルとミルクを用意[ようい]して、ドアをすこし開[あ]けました。するとねこは、まえあしをタオルでふいてから、ちいさな足音[あしおと]でお店[みせ]の中[なか]に入[はい]ってきました。",
            english:
              "I immediately prepared a warm towel and milk and opened the door a little. After wiping her front paws on the towel, the cat stepped inside the shop with tiny footsteps.",
          },
          {
            text: "ミルクをぜんぶ飲[の]むと、絵[え]はがきの棚[たな]のよこにある木[き]の箱[はこ]の上[うえ]で、きもちよさそうに目[め]をとじました。紙[かみ]とインクのにおいの中[なか]で、ねこの小[ちい]さな寝息[ねいき]が聞[き]こえました。",
            english:
              "Once she had finished all the milk, she climbed onto a wooden box beside the postcard rack and closed her eyes contentedly. Amid the scent of paper and ink, I could hear her soft breathing as she slept.",
          },
        ],
        glossary: [
          { word: "棚", reading: "たな", meaning: "shelf" },
          { word: "しっぽ", reading: "しっぽ", meaning: "tail" },
          { word: "落ち着く", reading: "おちつく", meaning: "to calm down; to settle" },
          { word: "用意する", reading: "よういする", meaning: "to prepare" },
          { word: "寝息", reading: "ねいき", meaning: "soft breathing of someone asleep" },
        ],
      },
      {
        title: "第三章・あめちゃんの絵はがき",
        titleRuby: "第三章[だいさんしょう]・あめちゃんの絵[え]はがき",
        subtitle: "Chapter 3 · Ame's Postcard",
        paragraphs: [
          {
            text: "それから雨[あめ]の日[ひ]になるたびに、三毛猫[みけねこ]はお店[みせ]へ遊[あそ]びに来[く]るようになりました。わたしは心[こころ]の中[なか]で、そのねこのことを「あめちゃん」と呼[よ]ぶことにしました。",
            english:
              "After that, whenever it rained, the calico cat came to visit the shop. In my heart, I decided to call her 'Ame-chan.'",
          },
          {
            text: "雨[あめ]の日[ひ]にお客[きゃく]さんが来[く]ると、あめちゃんは木[き]の箱[はこ]の上[うえ]からしずかにあいさつをします。近所[きんじょ]の小学生[しょうがくせい]や年配[ねんぱい]の女性[じょせい]も、あめちゃんを見[み]るとみんな笑顔[えがお]になりました。",
            english:
              "When customers came in on rainy days, Ame-chan greeted them quietly from atop the wooden box. Neighborhood schoolchildren and older women alike broke into smiles whenever they saw her.",
          },
          {
            text: "ある雨[あめ]の午後[ごご]、わたしは色鉛筆[いろえんぴつ]であめちゃんの絵[え]を描[か]きました。タオルの上[うえ]で丸[まる]くなっている絵[え]です。その絵[え]はがきを窓[まど]のそばにかざると、あめちゃんは不思議[ふしぎ]そうに鼻[はな]をちかづけました。",
            english:
              "One rainy afternoon, I drew a picture of Ame-chan with colored pencils, curled up snugly on her towel. When I displayed the postcard by the window, Ame-chan brought her nose close to it with curiosity.",
          },
          {
            text: "けれど、あめちゃんはいつも夕方[ゆうがた]五時[ごじ]になると、かならず外[そと]へ出[で]て行[い]きます。「どこに帰[かえ]るんだろう」と、わたしはすこし気[き]になっていました。",
            english:
              "Yet every time five o'clock arrived, Ame-chan always headed back outside. 'I wonder where she goes home to,' I began to wonder.",
          },
        ],
        glossary: [
          { word: "呼ぶ", reading: "よぶ", meaning: "to call; to name" },
          { word: "近所", reading: "きんじょ", meaning: "neighborhood" },
          { word: "色鉛筆", reading: "いろえんぴつ", meaning: "colored pencil" },
          { word: "飾る", reading: "かざる", meaning: "to display; to decorate" },
          { word: "気になる", reading: "きになる", meaning: "to be curious about; to be on one's mind" },
        ],
      },
      {
        title: "第四章・雨あがりのひみつ",
        titleRuby: "第四章[だいよんしょう]・雨[あめ]あがりのひみつ",
        subtitle: "Chapter 4 · A Secret After the Rain",
        paragraphs: [
          {
            text: "四回目[よんかいめ]の雨[あめ]の日[ひ]、夕方[ゆうがた]になると雨[あめ]がやんで、雲[くも]のあいだからうすい光[ひかり]がさしました。あめちゃんはドアの前[まえ]に立[た]って、いつになく大[おお]きな声[こえ]で「にゃあ」と鳴[な]きました。",
            english:
              "On the fourth rainy day, the rain stopped toward evening, and pale light slipped through the clouds. Ame-chan stood by the door and gave an unusually loud 'meow.'",
          },
          {
            text: "ドアを開[あ]けても、あめちゃんはすぐに行[い]きませんでした。少[すこ]し歩[ある]いては立[た]ち止[ど]まり、なんどもわたしをふりかえります。「ついて来[き]て」と言[い]っているようでした。わたしはお店[みせ]に「すぐもどります」の札[ふだ]をかけて、あめちゃんのあとを歩[ある]きました。",
            english:
              "Even when I opened the door, she didn't run off right away. She walked a few steps, stopped, and looked back at me again and again, as if saying, 'Come with me.' I hung a 'Be right back' sign on the shop door and followed her.",
          },
          {
            text: "あめちゃんは商店街[しょうてんがい]のうらの細[ほそ]い道[みち]をまがり、古[ふる]い神社[じんじゃ]のよこにある小[ちい]さな物置[ものおき]へ案内[あんない]してくれました。そこにはかわいた段[だん]ボール箱[ばこ]があり、中[なか]をのぞくと、手[て]のひらほどの子[こ]ねこが三匹[さんびき]、ぴったりくっついてねむっていました。",
            english:
              "Ame-chan turned down a narrow lane behind the shopping street and led me to a small wooden shed beside an old shrine. Inside sat a dry cardboard box; when I peeked in, three palm-sized kittens were fast asleep, huddled tightly together.",
          },
          {
            text: "わたしは胸[むね]があたたかくなりました。「よく教[おし]えてくれたね、あめちゃん」とやさしく言[い]いました。その日[ひ]から、文房具屋[ぶんぼうぐや]の奥[おく]のあたたかいすみっこは、あめちゃんと三匹[さんびき]の子[こ]ねこの新[あたら]しいおうちになりました。",
            english:
              "My chest filled with warmth. 'Thank you for showing me, Ame-chan,' I told her softly. From that day on, the cozy back corner of the stationery shop became the new home for Ame-chan and her three kittens.",
          },
        ],
        glossary: [
          { word: "立ち止まる", reading: "たちどまる", meaning: "to stop walking; to pause" },
          { word: "振り返る", reading: "ふりかえる", meaning: "to look back" },
          { word: "案内する", reading: "あんないする", meaning: "to guide; to show the way" },
          { word: "物置", reading: "ものおき", meaning: "storage shed" },
          { word: "手のひら", reading: "てのひら", meaning: "palm of the hand" },
        ],
      },
    ],
  },
  {
    id: "jp-book-forest-bakery",
    language: "JP",
    format: "book",
    title: "森のパン屋さん",
    titleRuby: "森[もり]のパン屋[や]さん",
    englishTitle: "The Forest Bakery",
    levelBadge: "Easy · N5",
    blurb:
      "After missing the early bus in a misty cedar town, a traveler follows the scent of cinnamon bread to a sunrise bakery.",
    chapters: [
      {
        title: "第一章・霧の朝と甘いにおい",
        titleRuby: "第一章[だいいっしょう]・霧[きり]の朝[あさ]と甘[あま]いにおい",
        subtitle: "Chapter 1 · A Misty Morning and a Sweet Scent",
        paragraphs: [
          {
            text: "杉[すぎ]の木[き]がたくさんある静[しず]かな丘[おか]の町[まち]に、わたしは一泊[いっぱく]だけ旅行[りょこう]に来[き]ました。日曜日[にちようび]の朝[あさ]、少[すこ]しねぼうしてしまい、六時[ろくじ]十五分[じゅうごふん]のバスに乗[の]りおくれてしまいました。",
            english:
              "I had come for a single night's trip to a quiet hillside town full of cedar trees. On Sunday morning, I overslept just a little and missed the 6:15 bus.",
          },
          {
            text: "次[つぎ]のバスは二時間[にじかん]あとです。朝[あさ]の空気[くうき]はひんやりしていて、道[みち]には白[しろ]い霧[きり]がかかっていました。しかたがないので、わたしは荷物[にもつ]を持[も]って、森[もり]のそばの細[ほそ]い道[みち]を散歩[さんぽ]することにしました。",
            english:
              "The next bus wasn't for two hours. The morning air was crisp, and white mist hung along the road. Having no choice, I picked up my bag and decided to take a stroll down a narrow lane beside the forest.",
          },
          {
            text: "しばらく歩[ある]くと、どこからかとても甘[あま]くてあたたかいにおいが風[かぜ]にのって届[とど]きました。焼[や]きたてのシナモンパンのにおいです。おなかがぐうっと鳴[な]って、わたしはそのにおいをたどって坂[さか]をのぼりました。",
            english:
              "After walking for a while, an irresistibly sweet, warm aroma drifted over on the breeze, the smell of freshly baked cinnamon bread. My stomach let out a soft rumble, and I followed the scent up the slope.",
          },
          {
            text: "杉[すぎ]の木[き]のあいだに、小[ちい]さな木[き]の建物[たてもの]が見[み]えました。入口[いりぐち]には手書[てが]きの看板[かんばん]があって、「森[もり]のパン屋[や]・日[ひ]の出[で]から売[う]り切[き]れまで」と書[か]いてありました。あたたかいオレンジ色[いろ]の明[あ]かりが窓[まど]からもれていました。",
            english:
              "Among the cedar trees, a tiny wooden building came into view. By the entrance stood a hand-painted sign that read: 'The Forest Bakery, From Sunrise Until Sold Out.' Warm orange light spilled softly from its windows.",
          },
        ],
        glossary: [
          { word: "杉", reading: "すぎ", meaning: "cedar tree" },
          { word: "乗り遅れる", reading: "のりおくれる", meaning: "to miss (a bus/train)" },
          { word: "霧", reading: "きり", meaning: "mist; fog" },
          { word: "焼きたて", reading: "やきたて", meaning: "freshly baked" },
          { word: "売り切れ", reading: "うりきれ", meaning: "sold out" },
        ],
      },
      {
        title: "第二章・おじいさんの小さなオーブン",
        titleRuby: "第二章[だいにしょう]・おじいさんの小[ちい]さなオーブン",
        subtitle: "Chapter 2 · The Old Baker's Oven",
        paragraphs: [
          {
            text: "ドアを開[あ]けると、ちいさな鈴[すず]が「ちりん」と鳴[な]りました。お店[みせ]の中[なか]はパンのあたたかさでいっぱいです。白[しろ]いエプロンに小麦粉[こむぎこ]をつけたやさしいおじいさんが、「いらっしゃい、早起[はやお]きだね」と笑[わら]って迎[むか]えてくれました。",
            english:
              "When I opened the door, a tiny bell gave a bright chime. The shop was filled with the warmth of baking bread. A gentle elderly man with flour dusted across his white apron welcomed me with a smile: 'Welcome! You're up early.'",
          },
          {
            text: "わたしはバスに乗[の]りおくれたことを話[はな]しました。おじいさんはうなずいて、焼[や]きたてのシナモンパンとあたたかい牛乳[ぎゅうにゅう]をカウンターに出[だ]してくれました。ひと口[くち]食[た]べると、外[そと]はさっくり、中[なか]はふわふわで、思[おも]わず「おいしい」と声[こえ]が出[で]ました。",
            english:
              "I told him I had missed my bus. He nodded and placed a warm cinnamon roll and a mug of heated milk on the counter. At the first bite, crisp outside, pillowy soft inside, I couldn't help saying, 'It's delicious!'",
          },
          {
            text: "ちょうどそのとき、店[みせ]の電話[でんわ]が鳴[な]りました。おじいさんはすこしこまった顔[かお]で受話器[じゅわき]を置[お]きました。「いつも手伝[てつだ]ってくれる近所[きんじょ]の子[こ]が、かぜをひいてしまったそうだ。きょうは日曜日[にちようび]だから、もうすぐお客[きゃく]さんがたくさん来[く]るのに」とつぶやきました。",
            english:
              "Right then, the shop phone rang. The old baker set the receiver down with a slightly worried look. 'The neighbor girl who always helps me has come down with a cold,' he murmured. 'And since it's Sunday, lots of customers will be arriving any minute.'",
          },
          {
            text: "わたしは時計[とけい]を見[み]ました。次[つぎ]のバスまで、まだ一時間半[いちじかんはん]あります。「よかったら、わたしが手伝[てつだ]いましょうか」と言[い]うと、おじいさんの目[め]がぱっと明[あか]るくなりました。",
            english:
              "I glanced at my watch. There was still an hour and a half until the next bus. 'If you don't mind, may I help?' I asked, and the old man's eyes lit up at once.",
          },
        ],
        glossary: [
          { word: "小麦粉", reading: "こむぎこ", meaning: "wheat flour" },
          { word: "早起き", reading: "はやおき", meaning: "early riser; waking up early" },
          { word: "受話器", reading: "じゅわき", meaning: "telephone receiver" },
          { word: "手伝う", reading: "てつだう", meaning: "to help; to assist" },
          { word: "つぶやく", reading: "つぶやく", meaning: "to murmur; to mutter" },
        ],
      },
      {
        title: "第三章・にぎやかな日曜日の朝",
        titleRuby: "第三章[だいさんしょう]・にぎやかな日曜日[にちようび]の朝[あさ]",
        subtitle: "Chapter 3 · A Lively Sunday Morning",
        paragraphs: [
          {
            text: "予備[よび]のエプロンを借[か]りて手[て]を洗[あら]うと、すぐにお客[きゃく]さんが来[き]はじめました。犬[いぬ]と散歩[さんぽ]している人[ひと]、山[やま]へ登[のぼ]る人[ひと]、ねむそうな顔[かお]の小学生[しょうがくせい]。みんな「おはようございます」と元気[げんき]にドアを開[あ]けます。",
            english:
              "Just as I tied on a spare apron and washed my hands, customers began arriving, people walking their dogs, hikers heading into the hills, sleepy-eyed schoolchildren. Every one of them pushed open the door with a cheerful 'Good morning!'",
          },
          {
            text: "おじいさんがオーブンから次々[つぎつぎ]と丸[まる]いパンやくるみパンを出[だ]し、わたしは茶色[ちゃいろ]い紙袋[かみぶくろ]につめてお客[きゃく]さんへ渡[わた]しました。いそがしかったけれど、だれもがパンのにおいに笑顔[えがお]になるので、わたしの心[こころ]までぽかぽかになりました。",
            english:
              "While the baker pulled tray after tray of round loaves and walnut bread from the oven, I tucked them into brown paper bags and handed them over. We were busy, yet seeing everyone smile at the smell of the bread warmed my heart too.",
          },
          {
            text: "八時[はちじ]すぎには、木[き]の棚[たな]のパンがぜんぶ売[う]り切[き]れました。いつのまにか霧[きり]は晴[は]れて、杉[すぎ]の木[き]のあいだからまぶしい朝日[あさひ]がさしこんでいます。おじいさんは「ほんとうに助[たす]かったよ」と言[い]って、シナモンパンを二[ふた]つ紙袋[かみぶくろ]に入[い]れてくれました。",
            english:
              "Shortly after eight o'clock, every loaf on the wooden shelves was sold out. Without my noticing, the mist had lifted, and bright morning sun streamed through the cedar branches. 'You really saved the day,' the old man said, tucking two cinnamon rolls into a paper bag for me.",
          },
          {
            text: "「また、いつでも朝[あさ]ごはんを食[た]べにおいで」と手[て]をふるおじいさんに、わたしは深[ふか]くお礼[れい]を言[い]いました。バス停[てい]へ向[む]かう道[みち]、紙袋[かみぶくろ]のあたたかさを手[て]に感[かん]じながら、バスに乗[の]りおくれてよかったなと思[おも]いました。",
            english:
              "He waved and called out, 'Come back for breakfast anytime!' I thanked him deeply. Walking down toward the bus stop with the warm paper bag in my hands, I thought how glad I was that I had missed that first bus.",
          },
        ],
        glossary: [
          { word: "予備", reading: "よび", meaning: "spare; extra" },
          { word: "次々", reading: "つぎつぎ", meaning: "one after another" },
          { word: "紙袋", reading: "かみぶくろ", meaning: "paper bag" },
          { word: "朝日", reading: "あさひ", meaning: "morning sun" },
          { word: "お礼", reading: "おれい", meaning: "thanks; gratitude" },
        ],
      },
    ],
  },
  {
    id: "jp-book-clock-tower",
    language: "JP",
    format: "book",
    title: "海辺の古い時計台",
    titleRuby: "海辺[うみべ]の古[ふる]い時計台[とけいだい]",
    englishTitle: "The Old Clock Tower by the Sea",
    levelBadge: "Steady · N4",
    blurb:
      "Visiting her grandmother's seaside town, a student uncovers the history of a silent clock tower and the watchmaker who kept its brass key.",
    chapters: [
      {
        title: "第一章・止まったままの針",
        titleRuby: "第一章[だいいっしょう]・止[と]まったままの針[はり]",
        subtitle: "Chapter 1 · Frozen Hands",
        paragraphs: [
          {
            text: "夏休[なつやす]みに、わたしは祖母[そぼ]が住[す]む海辺[うみべ]の小[ちい]さな町[まち]へ帰[かえ]ってきました。港[みなと]を見[み]おろす丘[おか]の上[うえ]には、赤[あか]いレンガでできた古[ふる]い時計台[とけいだい]が立[た]っています。白[しろ]い文字盤[もじばん]の針[はり]は、五時[ごじ]十五分[じゅうごふん]をさしたまま動[うご]きません。",
            english:
              "For summer break, I returned to the small seaside town where my grandmother lives. On the hill overlooking the harbor stands an old red-brick clock tower. The hands on its white face point to five-fifteen, completely still.",
          },
          {
            text: "縁側[えんがわ]で冷[つめ]たい麦茶[むぎちゃ]を飲[の]みながら、わたしはその時計台[とけいだい]について聞[き]いてみました。「あの時計[とけい]、ずっと止[と]まったままだよね。どうしてなの？」",
            english:
              "While drinking chilled barley tea on the veranda, I asked about the tower. 'That clock has been stopped for as long as I can remember. Why is it still broken?'",
          },
          {
            text: "祖母[そぼ]はなつかしそうに丘[おか]の方[ほう]を見[み]あげました。「十年[じゅうねん]まえの大[おお]きな台風[たいふう]のあとに、歯車[はぐるま]がうまく回[まわ]らなくなってしまったのよ。直[なお]せる人[ひと]も年[とし]をとってしまってね。昔[むかし]は夕方[ゆうがた]になると、港[みなと]じゅうにきれいな鐘[かね]の音[おと]がひびいていたのに」",
            english:
              "My grandmother gazed fondly toward the hill. 'After a big typhoon ten years ago, the gears stopped turning properly. The people who knew how to care for it grew older, too. In the old days, a lovely bell used to echo across the whole harbor every evening.'",
          },
          {
            text: "風[かぜ]にのって運[はこ]ばれてくる潮[しお]のにおいの中[なか]で、わたしは黙[だま]って立[た]っている時計台[とけいだい]を見[み]つめました。もう一度[いちど]あの鐘[かね]の音[おと]を聞[き]いてみたい、という気持[きも]ちが静[しず]かにわいてきました。",
            english:
              "In the salt-scented breeze, I stared up at the silent clock tower. A quiet wish began to grow inside me, I wanted to hear that bell ring just once more.",
          },
        ],
        glossary: [
          { word: "港", reading: "みなと", meaning: "harbor; port" },
          { word: "文字盤", reading: "もじばん", meaning: "clock face; dial" },
          { word: "歯車", reading: "はぐるま", meaning: "gear; cogwheel" },
          { word: "鐘", reading: "かね", meaning: "bell" },
          { word: "潮", reading: "しお", meaning: "sea breeze; tide; salt air" },
        ],
      },
      {
        title: "第二章・図書館の手描きノート",
        titleRuby: "第二章[だいにしょう]・図書館[としょかん]の手描[てが]きノート",
        subtitle: "Chapter 2 · The Hand-Drawn Notebook",
        paragraphs: [
          {
            text: "次[つぎ]の日[ひ]の午後[ごご]、日[ひ]ざしが強[つよ]かったので、わたしは涼[すず]みがてら町[まち]の図書館[としょかん]へ行[い]きました。木[き]の床[ゆか]がぎしっと鳴[な]る、落[お]ち着[つ]いた建物[たてもの]です。奥[おく]の郷土資料[きょうどしりょう]の棚[たな]をさがしていると、色[いろ]あせた一冊[いっさつ]のノートが目[め]にとまりました。",
            english:
              "The next afternoon, the sun was intense, so I went to the town library to cool off. It was a calm building whose wooden floors creaked softly. While browsing the local history shelf in the back, a faded notebook caught my eye.",
          },
          {
            text: "表紙[ひょうし]には丁寧[ていねい]な字[じ]で「海辺[うみべ]の時計台[とけいだい]・記録[きろく]」と書[か]いてありました。ページを開[ひら]くと、細[こま]かい歯車[はぐるま]の絵[え]や、季節[きせつ]ごとの潮[しお]の満[み]ち引[ひ]き、油[あぶら]をさす場所[ばしょ]までが、すべて手描[てが]きで記[しる]されていました。",
            english:
              "On the cover, neat handwriting read 'Record of the Seaside Clock Tower.' Opening the pages, I found delicate sketches of gears, seasonal tide notes, and even diagrams showing where to oil the mechanism, all drawn by hand.",
          },
          {
            text: "ノートの途中[とちゅう]には、こんな文章[ぶんしょう]も残[のこ]っていました。「霧[きり]が深[ふか]い夕方[ゆうがた]、沖[おき]の漁船[ぎょせん]は港[みなと]の明[あ]かりが見[み]えにくくなる。五時[ごじ]の鐘[かね]は、船[ふね]が迷[まよ]わず帰[かえ]るための道[みち]しるべだ」。時計台[とけいだい]は、ただ時間[じかん]を知[し]らせるだけのものではなかったのです。",
            english:
              "Halfway through the notebook, a passage had been written: 'On misty evenings, fishing boats offshore struggle to spot the harbor lights. The five o'clock bell is a guidepost to bring them home without losing their way.' The clock tower had never been merely for telling time.",
          },
          {
            text: "最後[さいご]のページには、小[ちい]さな印[しるし]といっしょに「森田時計店[もりたとけいてん]・森田健一[もりたけんいち]」という名前[なまえ]が書[か]かれていました。図書館[としょかん]の司書[ししょ]さんにたずねると、森田[もりた]さんはいまも駅前[えきまえ]の商店街[しょうてんがい]で暮[く]らしているとのことでした。",
            english:
              "On the final page, next to a small stamp, was the name 'Morita Watch Shop, Kenichi Morita.' When I asked the librarian, she told me that Mr. Morita still lived in the shopping street near the station.",
          },
        ],
        glossary: [
          { word: "郷土資料", reading: "きょうどしりょう", meaning: "local history archives" },
          { word: "手描き", reading: "てがき", meaning: "hand-drawn" },
          { word: "漁船", reading: "ぎょせん", meaning: "fishing boat" },
          { word: "道しるべ", reading: "みちしるべ", meaning: "guidepost; landmark" },
          { word: "司書", reading: "ししょ", meaning: "librarian" },
        ],
      },
      {
        title: "第三章・真鍮の鍵",
        titleRuby: "第三章[だいさんしょう]・真鍮[しんちゅう]の鍵[かぎ]",
        subtitle: "Chapter 3 · The Brass Key",
        paragraphs: [
          {
            text: "商店街[しょうてんがい]の角[かど]に、古[ふる]いガラス窓[まど]の「森田時計店[もりたとけいてん]」はありました。中[なか]に入[はい]ると、壁[かべ]じゅうに掛[か]けられた時計[とけい]が「カチ、コチ」と静[しず]かに時[とき]をきざんでいます。カウンターの奥[おく]から、白髪[しらが]の優[やさ]しそうな男性[だんせい]が顔[かお]を上[あ]げました。",
            english:
              "On the corner of the shopping street stood 'Morita Watch Shop,' with its old glass storefront. Inside, dozens of wall clocks ticked softly together. From behind the counter, a gentle-looking white-haired man looked up.",
          },
          {
            text: "わたしは図書館[としょかん]で見[み]つけたノートの写真[しゃしん]を見[み]せながら、時計台[とけいだい]のことを聞[き]きました。森田[もりた]さんは驚[おどろ]いたように目[め]を細[ほそ]め、「あれをまだ読[よ]んでくれる人[ひと]がいるとはなあ」とうれしそうに笑[わら]いました。",
            english:
              "Showing him a photo of the notebook I had found in the library, I asked about the clock tower. Mr. Morita crinkled his eyes in surprise and smiled warmly. 'To think someone still reads that old notebook!'",
          },
          {
            text: "森田[もりた]さんは引[ひ]き出[だ]しから古[ふる]い木[き]の箱[はこ]を出[だ]し、中[なか]からずっしり重[おも]い真鍮[しんちゅう]の鍵[かぎ]を取[と]り出[だ]しました。金色[きんいろ]に鈍[にぶ]く光[ひか]るその鍵[かぎ]は、きれいにみがかれていました。「実[じつ]はね、部品[ぶひん]はもう直[なお]してあるんだ。ただ、あの狭[せま]いらせん階段[かいだん]をひとりでのぼるのが、もう難[むずか]しくてね」",
            english:
              "He pulled an old wooden box from a drawer and lifted out a heavy brass key. Its dull gold surface was lovingly polished. 'Actually, I repaired the spare part years ago,' he said. 'It's just that climbing that narrow spiral staircase alone became too hard for me.'",
          },
          {
            text: "「わたしが道具[どうぐ]を持[も]ちます。いっしょに登[のぼ]りませんか？」と思[おも]わず言[い]うと、森田[もりた]さんはしばらく鍵[かぎ]を見[み]つめてから、「ありがとう。じゃあ、あしたの夕方[ゆうがた]に試[ため]してみようか」と力強[ちからづよ]くうなずいてくれました。",
            english:
              "'I can carry your tools, would you like to climb up together?' I blurted out. Mr. Morita looked at the key for a moment, then gave a firm nod. 'Thank you. Then shall we give it a try tomorrow afternoon?'",
          },
        ],
        glossary: [
          { word: "白髪", reading: "しらが", meaning: "white/gray hair" },
          { word: "真鍮", reading: "しんちゅう", meaning: "brass" },
          { word: "磨く", reading: "みがく", meaning: "to polish; to shine" },
          { word: "部品", reading: "ぶひん", meaning: "parts; components" },
          { word: "らせん階段", reading: "らせんかいだん", meaning: "spiral staircase" },
        ],
      },
      {
        title: "第四章・港にひびく五時の鐘",
        titleRuby: "第四章[だいよんしょう]・港[みなと]にひびく五時[ごじ]の鐘[かね]",
        subtitle: "Chapter 4 · The Five O'Clock Bell",
        paragraphs: [
          {
            text: "翌日[よくじつ]の午後[ごご]四時[よじ]、わたしたちは丘[おか]の時計台[とけいだい]へ向[む]かいました。話[はなし]を聞[き]いた祖母[そぼ]や図書館[としょかん]の司書[ししょ]さん、そして何人[なんにん]かの漁師[りょうし]さんたちも、広場[ひろば]の下[した]から見守[みまも]っています。",
            english:
              "At four o'clock the next afternoon, we headed up to the clock tower on the hill. Having heard the news, my grandmother, the librarian, and several fishermen gathered in the square below to watch.",
          },
          {
            text: "ほこりの積[つ]もった狭[せま]い階段[かいだん]を一段[いちだん]ずつ登[のぼ]ると、てっぺんの部屋[へや]には大[おお]きな歯車[はぐるま]が静[しず]かに並[なら]んでいました。森田[もりた]さんはなれた手[て]つきでほこりをはらい、油[あぶら]をさし、真鍮[しんちゅう]の鍵[かぎ]を差[さ]しこんでゆっくり回[まわ]しました。",
            english:
              "Climbing the dusty narrow stairs one step at a time, we reached the top chamber where great gears stood quietly in a row. With practiced hands, Mr. Morita brushed off the dust, applied oil, inserted the brass key, and wound it slowly.",
          },
          {
            text: "「カチッ、カチッ」と重[おも]みのある音[おと]が響[ひび]き、止[と]まっていた大[おお]きな振[ふ]り子[こ]がゆらりと揺[ゆ]れはじめました。わたしたちは顔[かお]を見合[みあ]わせて、思[おも]わず小[ちい]さく拍手[はくしゅ]をしました。",
            english:
              "A deep, resonant 'tick, tock' rang out, and the halted pendulum began to swing smoothly back and forth. Looking at each other, we couldn't help breaking into quiet applause.",
          },
          {
            text: "やがて海[うみ]が金色[きんいろ]にそまり、時計[とけい]の針[はり]が五時[ごじ]をさした瞬間[しゅんかん]、「ゴーン、ゴーン」と澄[す]んだ鐘[かね]の音[おと]が十年[じゅうねん]ぶりに町[まち]へ広[ひろ]がりました。すると沖[おき]を走[はし]っていた二隻[にせき]の漁船[ぎょせん]から、返事[へんじ]をするように長[なが]い汽笛[きてき]が鳴[な]りひびきました。",
            english:
              "Soon the sea turned gold, and the instant the clock hands reached five, a clear, deep 'bong, bong' drifted out across the town for the first time in ten years. Out on the water, two fishing boats sounded long horns in answer.",
          },
        ],
        glossary: [
          { word: "見守る", reading: "みまもる", meaning: "to watch over" },
          { word: "振り子", reading: "ふりこ", meaning: "pendulum" },
          { word: "拍手", reading: "はくしゅ", meaning: "applause; clapping" },
          { word: "澄む", reading: "すむ", meaning: "to become clear; crisp (of sound or air)" },
          { word: "汽笛", reading: "きてき", meaning: "ship horn; steam whistle" },
        ],
      },
    ],
  },

  // =========================================================================
  // SHORT READS (6 standalone pieces, 3–4 paragraphs each)
  // =========================================================================
  {
    id: "jp-short-cafe",
    language: "JP",
    format: "short",
    title: "駅前の小さな喫茶店",
    titleRuby: "駅前[えきまえ]の小[ちい]さな喫茶店[きっさてん]",
    englishTitle: "The Little Café by the Station",
    levelBadge: "Steady · N4",
    readTimeLabel: "3 min",
    blurb:
      "A warm retro kissaten two minutes from the busy station where time slows down over hand-dripped coffee.",
    chapters: [
      {
        title: "駅前の小さな喫茶店",
        subtitle: "The Little Café by the Station",
        paragraphs: [
          {
            text: "駅前[えきまえ]のにぎやかな大通[おおどお]りから一本[いっぽん]だけ横[よこ]に入[はい]ると、レンガの壁[かべ]に囲[かこ]まれた小[ちい]さな喫茶店[きっさてん]があります。古[ふる]い木[き]のドアを押[お]して中[なか]へ入[はい]ると、外[そと]の電車[でんしゃ]の音[おと]がすっと遠[とお]くなり、香[こう]ばしいコーヒーの香[かお]りに包[つつ]まれます。",
            english:
              "Turn just one lane off the busy boulevard in front of the station, and you will find a little café framed by brick walls. Push open the old wooden door, and the clatter of trains outside fades away as the roasted aroma of coffee wraps around you.",
          },
          {
            text: "店内[てんない]にはカウンターが六席[ろくせき]と、こぢんまりしたテーブルが三[みっ]つしかありません。あたたかい色[いろ]のランプの下[した]で、静[しず]かなジャズが流[なが]れています。わたしのお気[き]に入[い]りは、窓[まど]ぎわのいちばん奥[おく]の席[せき]です。",
            english:
              "Inside, there are only six counter seats and three cozy tables. Soft jazz plays beneath amber lamps. My favorite spot is the farthest table right beside the window.",
          },
          {
            text: "マスターが豆[まめ]をひいて、細[ほそ]い口[くち]のポットでお湯[ゆ]をゆっくり注[そそ]ぐ姿[すがた]を見[み]ているだけで、せわしい気持[きも]ちが落[お]ち着[つ]いていきます。いっしょに頼[たの]んだ厚切[あつぎ]りのバタートーストは、焼[や]き色[いろ]がきれいで、かじるとじゅわっとバターが広[ひろ]がります。",
            english:
              "Simply watching the owner grind the beans and pour hot water slowly from a gooseneck kettle eases my hurried mood. The thick-cut buttered toast I ordered alongside is toasted to a golden brown, and warm butter melts across every bite.",
          },
          {
            text: "仕事[しごと]で疲[つか]れた日[ひ]でも、ここで二十分[にじゅっぷん]だけ本[ほん]を読[よ]んでコーヒーを飲[の]むと、不思議[ふしぎ]と肩[かた]の力[ちから]がぬけます。帰[かえ]り道[みち]にすこし立[た]ち寄[よ]れる場所[ばしょ]があるのは、毎日[まいにち]のささやかな幸[しあわ]せだと思[おも]います。",
            english:
              "Even on tiring workdays, spending just twenty minutes here reading a book over coffee somehow lets the tension leave my shoulders. Having a small place to stop by on the way home feels like one of everyday life's quiet joys.",
          },
        ],
        glossary: [
          { word: "香ばしい", reading: "こうばしい", meaning: "fragrant; toasty; aromatic" },
          { word: "注ぐ", reading: "そそぐ", meaning: "to pour" },
          { word: "せわしい", reading: "せわしい", meaning: "hectic; restless; busy" },
          { word: "厚切り", reading: "あつぎり", meaning: "thick-sliced" },
          { word: "立ち寄る", reading: "たちよる", meaning: "to drop by; to stop in" },
        ],
      },
    ],
  },
  {
    id: "jp-short-library",
    language: "JP",
    format: "short",
    title: "雨の図書館",
    titleRuby: "雨[あめ]の図書館[としょかん]",
    englishTitle: "A Rainy Afternoon at the Library",
    levelBadge: "Easy · N5",
    readTimeLabel: "3 min",
    blurb:
      "When Saturday rain cancels outdoor plans, a neighborhood library becomes the coziest retreat in town.",
    chapters: [
      {
        title: "雨の図書館",
        subtitle: "A Rainy Afternoon at the Library",
        paragraphs: [
          {
            text: "土曜日[どようび]の午後[ごご]、公園[こうえん]へ散歩[さんぽ]に行[い]くつもりでしたが、昼[ひる]すぎから静[しず]かな雨[あめ]がふりはじめました。わたしは黄色[きいろ]い傘[かさ]をさして、家[いえ]から歩[ある]いて十分[じゅっぷん]の図書館[としょかん]へ行[い]くことにしました。",
            english:
              "On Saturday afternoon I had planned to take a walk in the park, but a gentle rain began to fall just after noon. I opened my yellow umbrella and decided to walk ten minutes to the neighborhood library instead.",
          },
          {
            text: "図書館[としょかん]の入口[いりぐち]で傘[かさ]をたたむと、中[なか]は紙[かみ]のにおいと静[しず]かな空気[くうき]でいっぱいです。大[おお]きな窓[まど]のそばに木[き]の机[つくえ]がならんでいて、ちょうど一[ひと]つだけあいていました。",
            english:
              "When I folded my umbrella at the library entrance, the inside was filled with the scent of paper and calm air. Wooden desks lined the big window, and one seat happened to be free.",
          },
          {
            text: "わたしは旅行[りょこう]の棚[たな]から、海[うみ]の島[しま]の写真集[しゃしんしゅう]と、短[みじか]いエッセイの本[ほん]をえらびました。ページをめくる「さらっ」という音[おと]と、窓[まど]にあたる雨[あめ]の音[おと]がまざって、とてもここちよい時間[じかん]が流[なが]れます。",
            english:
              "From the travel shelves, I picked out a photo book of ocean islands and a volume of short essays. The soft rustle of turning pages blended with raindrops tapping the glass, creating a deeply soothing stretch of time.",
          },
          {
            text: "二時間[にじかん]ほど読[よ]んで外[そと]へ出[で]ると、雨[あめ]はもうやんでいて、ぬれた木[き]の葉[は]がきらきら光[ひか]っていました。借[か]りた本[ほん]をかばんに入[い]れて、わたしは少[すこ]し軽[かる]い足[あし]どりで家[いえ]へ帰[かえ]りました。",
            english:
              "When I stepped outside after reading for about two hours, the rain had already stopped, and the wet leaves sparkled. With my borrowed book tucked inside my bag, I walked home with a lighter step.",
          },
        ],
        glossary: [
          { word: "傘をさす", reading: "かさをさす", meaning: "to hold up an umbrella" },
          { word: "たたむ", reading: "たたむ", meaning: "to fold up" },
          { word: "写真集", reading: "しゃしんしゅう", meaning: "photo book" },
          { word: "めくる", reading: "めくる", meaning: "to turn (a page)" },
          { word: "足どり", reading: "あしどり", meaning: "pace; step; gait" },
        ],
      },
    ],
  },
  {
    id: "jp-short-market",
    language: "JP",
    format: "short",
    title: "日曜日の朝市",
    titleRuby: "日曜日[にちようび]の朝市[あさいち]",
    englishTitle: "The Sunday Morning Market",
    levelBadge: "Easy · N5",
    readTimeLabel: "3 min",
    blurb:
      "Bright vegetables, homemade jam, and friendly voices along the river on a crisp Sunday morning.",
    chapters: [
      {
        title: "日曜日の朝市",
        subtitle: "The Sunday Morning Market",
        paragraphs: [
          {
            text: "日曜日[にちようび]は、いつもよりすこし早[はや]く起[お]きて川[かわ]の近[ちか]くの朝市[あさいち]へ出[で]かけます。七時[しちじ]すぎに広場[ひろば]へ着[つ]くと、白[しろ]いテントがずらりとならんでいて、もうたくさんの人[ひと]でにぎわっていました。",
            english:
              "On Sundays, I wake up a little earlier than usual and head to the morning market near the river. When I arrive at the square just past seven, white tents stretch in a row, already bustling with people.",
          },
          {
            text: "最初[さいしょ]の店[みせ]には、つやつやした赤[あか]いトマトと、取[と]れたてのほうれん草[そう]が山[やま]のように積[つ]んであります。となりでは手作[てづく]りのいちごジャムと、あたたかい丸[まる]いパンを売[う]っています。どれも色[いろ]がきれいで、見[み]ているだけで元気[げんき]が出[で]ます。",
            english:
              "At the first stall, glossy red tomatoes and freshly picked spinach are stacked in bright mounds. Next door, someone is selling homemade strawberry jam and warm round loaves of bread. Every color looks so vivid that simply looking lifts my spirits.",
          },
          {
            text: "くだもの屋[や]さんのおばあさんと「きょうはいい天気[てんき]ですね」と話[はな]しながら、甘[あま]い桃[もも]を二[ふた]つ買[か]いました。するとおばあさんは「朝[あさ]早[はや]く来[き]てくれたから、おまけだよ」と笑[わら]って、小[ちい]さなみかんを一[ひと]つ袋[ふくろ]に入[い]れてくれました。",
            english:
              "Chatting with the grandmother at the fruit stand about the lovely weather, I bought two sweet peaches. She smiled and slipped a small tangerine into my bag, saying, 'Here's a little extra for coming out early.'",
          },
          {
            text: "最後[さいご]にお茶屋[ちゃや]さんの屋台[やたい]で、あたたかいほうじ茶[ちゃ]を一杯[いっぱい]飲[の]みました。布[ぬの]のバッグがずっしり重[おも]くなって、わたしの日曜日[にちようび]はとってもいい気持[きも]ちで始[はじ]まりました。",
            english:
              "At the end, I had a hot cup of roasted green tea from the tea stall. With my cloth bag pleasantly heavy in my hand, my Sunday got off to a wonderful start.",
          },
        ],
        glossary: [
          { word: "朝市", reading: "あさいち", meaning: "morning market" },
          { word: "にぎわう", reading: "にぎわう", meaning: "to be lively; to bustle" },
          { word: "取れたて", reading: "とれたて", meaning: "freshly harvested" },
          { word: "おまけ", reading: "おまけ", meaning: "free extra; small bonus" },
          { word: "ほうじ茶", reading: "ほうじちゃ", meaning: "roasted green tea" },
        ],
      },
    ],
  },
  {
    id: "jp-short-train",
    language: "JP",
    format: "short",
    title: "夕方の各駅停車",
    titleRuby: "夕方[ゆうがた]の各駅停車[かくえきていしゃ]",
    englishTitle: "The Evening Local Train",
    levelBadge: "Steady · N4",
    readTimeLabel: "3 min",
    blurb:
      "Skipping the crowded express on Friday evening for a slow, sunset-lit ride home on the local train.",
    chapters: [
      {
        title: "夕方の各駅停車",
        subtitle: "The Evening Local Train",
        paragraphs: [
          {
            text: "金曜日[きんようび]の夕方[ゆうがた]、いつもなら急行[きゅうこう]電車[でんしゃ]に乗[の]って急[いそ]いで帰[かえ]りますが、その日[ひ]はなんとなく各駅停車[かくえきていしゃ]をえらびました。ホームの反対側[はんたいがわ]をこんだ急行[きゅうこう]が通[とお]り過[す]ぎたあと、すいた車両[しゃりょう]のすみに腰[こし]をおろしました。",
            english:
              "On Friday evenings I usually hurry home on the express train, but that day I somehow chose the local train instead. After the crowded express rushed past the opposite platform, I settled into a corner seat in a quiet car.",
          },
          {
            text: "電車[でんしゃ]がゆっくり走[はし]り出[だ]すと、窓[まど]の外[そと]にはオレンジ色[いろ]に染[そ]まった空[そら]が広[ひろ]がっていました。川[かわ]の鉄橋[てっきょう]を渡[わた]るとき、水面[みなも]がまぶしく光[ひか]り、堤防[ていぼう]を犬[いぬ]と歩[ある]く人[ひと]の影[かげ]が長[なが]くのびているのが見[み]えました。",
            english:
              "As the train glided forward, an orange-tinted sky opened up beyond the glass. Crossing the iron river bridge, the water shimmered brightly, and I spotted the long shadow of someone walking a dog along the embankment.",
          },
          {
            text: "小[ちい]さな駅[えき]に止[と]まるたび、部活[ぶかつ]帰[がえ]りの高校生[こうこうせい]や、買[か]い物袋[ものぶくろ]をさげた人[ひと]が乗[の]りおりします。丘[おか]の上[うえ]の家々[いえいえ]には、いつのまにかあたたかい台所[だいどころ]の明[あ]かりがぽつぽつとともりはじめていました。",
            english:
              "At each small station, high schoolers returning from club practice and neighbors carrying grocery bags stepped on and off. One by one, warm kitchen lights began flickering on in the houses along the hillside.",
          },
          {
            text: "家[いえ]に着[つ]くのは急行[きゅうこう]より十分[じゅっぷん]ほどおそくなります。それでも、ゆれる電車[でんしゃ]で夕焼[ゆうや]けをながめていたおかげで、一週間[いっしゅうかん]のつかれがすっと軽[かる]くなった気[き]がしました。",
            english:
              "I got home about ten minutes later than I would have on the express. Even so, watching the sunset from the gently swaying train left the tiredness of the whole week feeling noticeably lighter.",
          },
        ],
        glossary: [
          { word: "各駅停車", reading: "かくえきていしゃ", meaning: "local train (stops at every station)" },
          { word: "鉄橋", reading: "てっきょう", meaning: "iron railway bridge" },
          { word: "堤防", reading: "ていぼう", meaning: "riverbank; embankment" },
          { word: "ともる", reading: "ともる", meaning: "to light up; to be lit" },
          { word: "夕焼け", reading: "ゆうやけ", meaning: "evening glow; sunset sky" },
        ],
      },
    ],
  },
  {
    id: "jp-short-bookshop",
    language: "JP",
    format: "short",
    title: "古本屋のしおり",
    titleRuby: "古本屋[ふるほんや]のしおり",
    englishTitle: "A Bookmark in a Used Bookshop",
    levelBadge: "Steady · N4",
    readTimeLabel: "4 min",
    blurb:
      "Inside an out-of-print travel book from a narrow secondhand bookshop hides a quiet note from fifteen years ago.",
    chapters: [
      {
        title: "古本屋のしおり",
        subtitle: "A Bookmark in a Used Bookshop",
        paragraphs: [
          {
            text: "大学[だいがく]の近[ちか]くの細[ほそ]い路地[ろじ]に、天井[てんじょう]まで本棚[ほんだな]がとどく古本屋[ふるほんや]があります。ドアを開[あ]けると、すこし甘[あま]くてなつかしい古[ふる]い紙[かみ]のにおいがします。すれ違[ちが]うのもやっとなほど狭[せま]い通路[つうろ]を、わたしはゆっくり歩[ある]くのが好[す]きです。",
            english:
              "In a narrow alley near the university sits a secondhand bookshop whose shelves reach all the way to the ceiling. Opening the door brings the slightly sweet, nostalgic scent of old paper. I love strolling slowly down its aisles, barely wide enough for two people to pass.",
          },
          {
            text: "ある秋[あき]の日[ひ]、旅[たび]の本[ほん]の棚[たな]のすみで、布[ぬの]の表紙[ひょうし]がついた小[ちい]さな紀行文[きこうぶん]を見[み]つけました。北[きた]の海辺[うみべ]の町[まち]を列車[れっしゃ]でめぐるエッセイです。ページのはしがすこし焼[や]けていましたが、ていねいに読[よ]まれていたことがわかる一冊[いっさつ]でした。",
            english:
              "One autumn day, in the corner of the travel shelf, I found a small cloth-bound book of travel essays about visiting northern seaside towns by train. The edges of the pages were slightly yellowed, yet you could tell it had been read with care.",
          },
          {
            text: "店[みせ]を出[で]て近[ちか]くの公園[こうえん]のベンチで本[ほん]を開[ひら]くと、まんなかあたりのページから、うすいもみじの押[お]し葉[ば]と一枚[いちまい]の古[ふる]い切符[きっぷ]がひらりと落[お]ちました。切符[きっぷ]の裏[うら]には鉛筆[えんぴつ]で、十五年[じゅうごねん]前[まえ]の日付[ひづけ]と「窓[まど]の外[そと]、海[うみ]がとても青[あお]かった」と小[ちい]さく書[か]いてありました。",
            english:
              "Leaving the shop, I opened the book on a bench in a nearby park, and from the middle pages fluttered a delicate pressed maple leaf and an old train ticket. On the back of the ticket, penciled beside a date from fifteen years ago, were the tiny words: 'Outside the window, the sea was so blue.'",
          },
          {
            text: "名前[なまえ]も顔[かお]も知[し]らない前[まえ]の持[も]ち主[ぬし]が、この本[ほん]を抱[かか]えて列車[れっしゃ]に乗[の]っていた姿[すがた]が、目[め]に浮[う]かぶようでした。わたしはもみじと切符[きっぷ]をそっと元[もと]のページにもどし、いつか自分[じぶん]もその海[うみ]を見[み]に行[い]こうと心[こころ]に決[き]めました。",
            english:
              "I could almost picture the previous owner, whose name and face I would never know, holding this very book on a train. I slipped the maple leaf and ticket gently back into their page, and promised myself that one day I would go see that sea too.",
          },
        ],
        glossary: [
          { word: "路地", reading: "ろじ", meaning: "narrow alley; lane" },
          { word: "紀行文", reading: "きこうぶん", meaning: "travelogue; travel essays" },
          { word: "押し葉", reading: "おしば", meaning: "pressed leaf" },
          { word: "持ち主", reading: "もちぬし", meaning: "owner" },
          { word: "目に浮かぶ", reading: "めにうかぶ", meaning: "to come to mind; to picture clearly" },
        ],
      },
    ],
  },
  {
    id: "jp-short-onsen",
    language: "JP",
    format: "short",
    title: "山あいの小さな温泉",
    titleRuby: "山[やま]あいの小[ちい]さな温泉[おんせん]",
    englishTitle: "A Quiet Mountain Hot Spring",
    levelBadge: "Stretch · N3",
    readTimeLabel: "4 min",
    blurb:
      "Late-autumn steam, cedar air, and the steady rush of a mountain stream at a secluded hillside hot spring inn.",
    chapters: [
      {
        title: "山あいの小さな温泉",
        subtitle: "A Quiet Mountain Hot Spring",
        paragraphs: [
          {
            text: "晩秋[ばんしゅう]の土曜日[どようび]、町[まち]の喧騒[けんそう]から離[はな]れたくなって、路線[ろせん]バスに揺[ゆ]られながら山[やま]あいの温泉宿[おんせんやど]を訪[たず]ねた。曲[ま]がりくねった坂道[さかみち]をのぼるにつれて、窓[まど]の外[そと]の景色[けしき]は深[ふか]い緑[みどり]から赤[あか]や黄金色[こがねいろ]の紅葉[こうよう]へと変[か]わっていく。バスを降[お]りた瞬間[しゅんかん]、澄[す]んだ杉[すぎ]の香[かお]りとほのかな硫黄[いおう]のにおいが頬[ほお]をなでた。",
            english:
              "On a late-autumn Saturday, longing to step away from the city's bustle, I rode a swaying local bus into the hills to visit a small hot spring inn. As the bus climbed the winding slope, the scenery outside shifted from deep green to crimson and gold autumn foliage. The moment I stepped off, crisp cedar air and the faint scent of sulfur brushed my cheeks.",
          },
          {
            text: "築[ちく]五十年[ごじゅうねん]になるという木造[もくぞう]の宿[やど]は、客室[きゃくしつ]が六[むっ]つだけの静[しず]かな佇[たたず]まいだった。荷物[にもつ]を置[お]いてすぐ、川沿[かわぞ]いの露天風呂[ろてんぶろ]へ向[む]かう。白[しろ]い湯気[ゆげ]が夕暮[ゆうぐ]れ前[まえ]の空気[くうき]にふわりと溶[と]け、湯船[ゆぶね]に肩[かた]までつかった途端[とたん]、思[おも]わず深[ふか]いため息[いき]がこぼれた。",
            english:
              "The wooden inn, built fifty years ago, had a quiet presence with just six guest rooms. After setting down my bag, I headed straight for the open-air bath beside the river. White steam drifted gently into the pre-dusk air, and the instant I sank up to my shoulders in the warm water, a deep sigh escaped me.",
          },
          {
            text: "目[め]の前[まえ]を流[なが]れる渓流[けいりゅう]の水面[みなも]には、散[ち]ったばかりのもみじの葉[は]がいく枚[まい]も浮[う]かんでいる。時折[ときおり]冷[つめ]たい山風[やまかぜ]が頬[ほお]をかすめるものの、体[からだ]の芯[しん]はぽかぽかと温[あたた]まり、普段[ふだん]なら気[き]になる予定[よてい]や通知[つうち]のことなど、すっかり遠[とお]のいていくように思[おも]えた。",
            english:
              "Across the surface of the mountain stream rushing just ahead, newly fallen maple leaves floated past one after another. Though a cool mountain breeze occasionally grazed my cheeks, my core grew thoroughly warm, and the schedules and notifications that usually crowd my mind seemed to drift far away.",
          },
          {
            text: "湯[ゆ]あがりに浴衣[ゆかた]をはおって縁側[えんがわ]に腰掛[こしか]け、冷[ひ]えた番茶[ばんちゃ]をゆっくり味[あじ]わう。向[む]かいの山[やま]の稜線[りょうせん]が藍色[あいいろ]に沈[しず]み、谷間[たにま]に一番星[いちばんぼし]が光[ひか]りはじめるころ、せせらぎの音[おと]だけが心地[ここち]よく響[ひび]いていた。",
            english:
              "After my bath, I slipped on a cotton yukata, sat along the veranda, and savored a glass of chilled bancha tea. As the opposite ridge sank into indigo twilight and the first star began to shine above the valley, only the soothing murmur of the stream echoed through the dusk.",
          },
        ],
        glossary: [
          { word: "喧騒", reading: "けんそう", meaning: "hustle and bustle; noise" },
          { word: "佇まい", reading: "たたずまい", meaning: "atmosphere; appearance; presence" },
          { word: "露天風呂", reading: "ろてんぶろ", meaning: "open-air hot spring bath" },
          { word: "渓流", reading: "けいりゅう", meaning: "mountain stream" },
          { word: "稜線", reading: "りょうせん", meaning: "mountain ridgeline" },
          { word: "せせらぎ", reading: "せせらぎ", meaning: "gentle murmur of a stream" },
        ],
      },
    ],
  },
];
