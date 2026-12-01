import type { GradedReadingItem } from "./graded-reading-types";

export const ORIGINAL_GRADED_READINGS_2: GradedReadingItem[] = [
  // =========================================================================
  // JAPANESE MINI-BOOKS (2 serialized stories, 4 chapters each)
  // =========================================================================
  {
    id: "jp-book-kyoto-mystery",
    language: "JP",
    format: "book",
    origin: "original",
    title: "路地裏の古時計と青い封筒",
    titleRuby: "路地裏[ろじうら]の古時計[ふるどけい]と青[あお]い封筒[ふうとう]",
    englishTitle: "The Alleyway Clock and the Blue Envelope",
    levelBadge: "Steady · N4",
    blurb:
      "Inside a quiet Kyoto antique shop, a stopped wall clock hides a faded blue envelope, and a gentle decades-old mystery.",
    chapters: [
      {
        title: "第一章・止まった振り子",
        titleRuby: "第一章[だいいっしょう]・止[と]まった振[ふ]り子[こ]",
        subtitle: "Chapter 1 · The Stopped Pendulum",
        paragraphs: [
          {
            text: "京都[きょうと]の静[しず]かな路地裏[ろじうら]に、わたしの祖父[そふ]が営[いとな]む小[ちい]さな古道具屋[ふるどうぐや]があります。古[ふる]い茶碗[ちゃわん]や木[き]の箱[はこ]、ガラスの瓶[びん]が並[なら]ぶ店内[てんない]は、いつも少[すこ]し甘[あま]い木[き]の香[かお]りがします。大学[だいがく]の授業[じゅぎょう]がない土曜日[どようび]、わたしは店番[みせばん]を手伝[てつだ]うのが好[す]きです。",
            english:
              "In a quiet back alley of Kyoto sits a small antique shop run by my grandfather. Filled with old teacups, wooden boxes, and glass bottles, the shop always carries the faintly sweet scent of aged wood. On Saturdays when I have no university classes, I love helping mind the counter.",
          },
          {
            text: "ある秋[あき]の午後[ごご]、上品[じょうひん]な女性[じょせい]が古[ふる]い掛[か]け時計[どけい]を大切[たいせつ]そうに抱[かか]えて入[はい]ってきました。「叔父[おじ]の部屋[へや]を片付[かたづ]けていたら見[み]つけたんです。四十年[よんじゅうねん]も止[と]まったままなのですが、直[なお]せますか」と女性[じょせい]は静[しず]かに尋[たず]ねました。",
            english:
              "One autumn afternoon, a gentle-looking woman walked in carefully cradling an old wall clock. 'I found this while tidying my uncle’s room,' she asked softly. 'It has been stopped for forty years, but could it be repaired?'",
          },
          {
            text: "祖父[そふ]は眼鏡[めがね]をかけ直[なお]し、時計[とけい]の真鍮[しんちゅう]の振[ふ]り子[こ]をやさしくなでました。文字盤[もじばん]の針[はり]は、ちょうど五時[ごじ]の位置[いち]で止[と]まっていました。「いい仕事[しごと]がしてある時計[とけい]だ。中[なか]を見[み]てみましょう」と祖父[そふ]は言[い]いました。",
            english:
              "Grandfather adjusted his glasses and gently stroked the clock’s brass pendulum. The hands on the dial had stopped right at five o’clock. 'This is a finely crafted clock,' Grandfather said. 'Let’s take a look inside.'",
          },
          {
            text: "女性[じょせい]が帰[かえ]ったあと、祖父[そふ]が時計[とけい]の裏蓋[うらぶた]をそっと開[あ]けると、歯車[はぐるま]のすき間[ま]から一通[いっつう]の薄[うす]い青[あお]い封筒[ふうとう]がすべり落[お]ちました。紙[かみ]の端[はし]は少[すこ]し色[いろ]あせていましたが、まだ封[ふう]は開[あ]けられていないようでした。",
            english:
              "After the woman left, Grandfather carefully opened the wooden back panel of the clock, and a single pale blue envelope slipped out from beside the gears. The edges of the paper were slightly faded, yet it looked as though the seal had never been broken.",
          },
        ],
        glossary: [
          { word: "路地裏", reading: "ろじうら", meaning: "back alley; side lane" },
          { word: "古道具屋", reading: "ふるどうぐや", meaning: "antique shop; secondhand curios shop" },
          { word: "振り子", reading: "ふりこ", meaning: "pendulum" },
          { word: "文字盤", reading: "もじばん", meaning: "clock face; dial" },
          { word: "裏蓋", reading: "うらぶた", meaning: "back cover; rear panel" },
          { word: "歯車", reading: "はぐるま", meaning: "gear; cogwheel" },
        ],
      },
      {
        title: "第二章・消印のない手紙",
        titleRuby: "第二章[だいにしょう]・消印[けしいん]のない手紙[てがみ]",
        subtitle: "Chapter 2 · The Unstamped Letter",
        paragraphs: [
          {
            text: "わたしたちはすぐ女性[じょせい]に電話[でんわ]をして、時計[とけい]の中[なか]から封筒[ふうとう]が出[で]てきたことを伝[つた]えました。すると女性[じょせい]は驚[おどろ]いた声[こえ]で、「ぜひ中[なか]を確[たし]かめてみてください。叔父[おじ]が誰[だれ]かに渡[わた]したかったものかもしれません」と言[い]いました。",
            english:
              "We telephoned the woman right away to tell her an envelope had turned up inside the clock. Sounding surprised, she replied, 'Please go ahead and check what’s inside. It might be something my uncle meant to give to someone.'",
          },
          {
            text: "青[あお]い封筒[ふうとう]には切手[きって]も消印[けしいん]もなく、表[おもて]には万年筆[まんねんひつ]で『つばきへ』とだけ書[か]かれていました。そっと中[なか]を開[あ]けると、古[ふる]い絵葉書[えはがき]と一枚[いちまい]のメモ、それに乾[かわ]いた椿[つばき]の花[はな]びらが入[はい]っていました。",
            english:
              "The blue envelope bore neither a stamp nor a postmark; on the front, written in fountain pen, were only the words 'To Tsubaki.' Gently opening it, we found an old picture postcard, a single note, and a dried camellia petal.",
          },
          {
            text: "メモには、四十年[よんじゅうねん]前[まえ]の十一月[じゅういちがつ]の日付[ひづけ]と、丁寧[ていねい]な字[じ]で短[みじか]い言葉[ことば]が残[のこ]っていました。『時計[とけい]が五時[ごじ]を打[う]つころ、柳[やなぎ]の橋[はし]のそばで待[ま]っています。これまで本当[ほんとう]にありがとう。　Ｈ・Ｋ』。",
            english:
              "On the note, beside a November date from forty years ago, a short message remained in neat handwriting: 'When the clock strikes five, I will be waiting by Willow Bridge. Thank you truly for everything. H.K.'",
          },
          {
            text: "「つばき、というのは人[ひと]の名前[なまえ]かな。それとも、お店[みせ]の名前[なまえ]だろうか」とわたしはつぶやきました。絵葉書[えはがき]の裏[うら]をよく見[み]ると、小[ちい]さなコーヒーカップのスタンプが薄[うす]く押[お]されていることに気[き]づきました。",
            english:
              "'I wonder if Tsubaki is a person’s name, or the name of a shop,' I murmured. Looking closely at the back of the postcard, I noticed the faint imprint of a tiny coffee-cup stamp.",
          },
        ],
        glossary: [
          { word: "消印", reading: "けしいん", meaning: "postmark" },
          { word: "万年筆", reading: "まんねんひつ", meaning: "fountain pen" },
          { word: "絵葉書", reading: "えはがき", meaning: "picture postcard" },
          { word: "椿", reading: "つばき", meaning: "camellia flower" },
          { word: "柳", reading: "やなぎ", meaning: "willow tree" },
        ],
      },
      {
        title: "第三章・柳の橋の喫茶店",
        titleRuby: "第三章[だいさんしょう]・柳[やなぎ]の橋[はし]の喫茶店[きっさてん]",
        subtitle: "Chapter 3 · The Café by Willow Bridge",
        paragraphs: [
          {
            text: "翌日[よくじつ]の午後[ごご]、わたしはメモを手掛[てが]かりに、高瀬川[たかせがわ]沿[ぞ]いの細[ほそ]い道[みち]を歩[ある]きました。川[かわ]の上[うえ]に柳[やなぎ]の枝[えだ]が揺[ゆ]れる小[ちい]さな橋[はし]を渡[わた]ると、すぐ角[かど]に古[ふる]い木造[もくぞう]の喫茶店[きっさてん]が見[み]つかりました。ガラス戸[ど]には『珈琲[こーひー]・つばき』と書[か]かれていました。",
            english:
              "The next afternoon, following the note as my clue, I walked down the narrow lane beside the Takase Canal. Crossing a small bridge where willow branches swayed above the water, I spotted an old wooden coffee shop right on the corner. Painted on its glass door were the words 'Coffee · Tsubaki.'",
          },
          {
            text: "チリンと鈴[すず]の音[おと]が鳴[な]り、カウンターの奥[おく]から白髪[しらが]の優[やさ]しそうな店主[てんしゅ]が迎[むか]えてくれました。店内[てんない]には焙煎[ばいせん]した豆[まめ]の香[かお]りが満[み]ちていて、壁[かべ]には古[ふる]い白黒[しろくろ]写真[しゃしん]が何枚[なんまい]も飾[かざ]られていました。",
            english:
              "A little bell chimed, and a kind-looking silver-haired owner welcomed me from behind the counter. The café was filled with the aroma of roasted beans, and several old black-and-white photographs lined the wall.",
          },
          {
            text: "わたしは温[あたた]かいブレンドを注文[ちゅうもん]してから、青[あお]い封筒[ふうとう]と時計[とけい]の写真[しゃしん]をそっと見[み]せました。すると店主[てんしゅ]は目[め]を丸[まる]くして、なつかしそうに微笑[ほほえ]みました。「ああ、これは修業[しゅぎょう]していた時計職人[とけいしょくにん]の健一[けんいち]くんの字[じ]ですよ」と店主[てんしゅ]は言[い]いました。",
            english:
              "After ordering a warm house blend, I gently showed him the blue envelope and a photo of the clock. The owner’s eyes widened, and a fond smile crossed his face. 'Ah, this is the handwriting of Ken’ichi, a young watchmaker apprentice who used to come here,' he said.",
          },
          {
            text: "店主[てんしゅ]の話[はなし]によると、健一[けんいち]さんは毎日[まいにち]仕事[しごと]のあとでコーヒーを飲[の]みに来[き]ていたそうです。急[きゅう]に大阪[おおさか]へ引[ひ]っ越[こ]すことになった日[ひ]、お礼[れい]に時計[とけい]を贈[おく]るつもりだったのに、台風[たいふう]で汽車[きしゃ]の時刻[じこく]が早[はや]まり、渡[わた]せないままになってしまったのだと言[い]います。",
            english:
              "According to the owner, Ken’ichi used to stop by every evening after work for a cup of coffee. On the day he had to move suddenly to Osaka, he had planned to leave the clock as a thank-you gift, but a typhoon moved his train departure earlier and he never got the chance to deliver it.",
          },
        ],
        glossary: [
          { word: "手掛かり", reading: "てがかり", meaning: "clue; lead" },
          { word: "白髪", reading: "しらが", meaning: "white or silver hair" },
          { word: "焙煎", reading: "ばいせん", meaning: "roasting (coffee beans)" },
          { word: "目を丸くする", reading: "めをまるくする", meaning: "to open one's eyes wide in surprise" },
          { word: "修業", reading: "しゅぎょう", meaning: "apprenticeship; training" },
          { word: "時計職人", reading: "とけいしょくにん", meaning: "watchmaker; clockmaker" },
        ],
      },
      {
        title: "第四章・五時の鐘",
        titleRuby: "第四章[だいよんしょう]・五時[ごじ]の鐘[かね]",
        subtitle: "Chapter 4 · The Five O’Clock Chime",
        paragraphs: [
          {
            text: "その週[しゅう]の終[お]わり、祖父[そふ]は時計[とけい]の錆[さび]をていねいに落[お]とし、細[こま]かい歯車[はぐるま]に油[あぶら]をさして、ついに修理[しゅうり]を終[お]えました。振[ふ]り子[こ]をそっと押[お]すと、コチ、コチ、と落[お]ち着[つ]いた音[おと]がお店[みせ]に響[ひび]き始[はじ]めました。",
            english:
              "By the end of the week, Grandfather had carefully cleaned away the rust, oiled the tiny gears, and finished the repair. When he gave the pendulum a gentle nudge, a steady tick-tock began to echo through the shop.",
          },
          {
            text: "日曜日[にちようび]の夕方[ゆうがた]、時計[とけい]を持[も]ってきた姪[めい]の女性[じょせい]とわたしは、修理[しゅうり]の終[お]わった古時計[ふるどけい]と青[あお]い封筒[ふうとう]を抱[かか]えて『つばき』を訪[たず]ねました。店主[てんしゅ]はカウンターの横[よこ]に空[あ]けておいた壁[かべ]の釘[くぎ]に、時計[とけい]を大事[だいじ]そうに掛[か]けました。",
            english:
              "On Sunday evening, Ken’ichi’s niece and I carried the repaired clock and the blue envelope to Café Tsubaki. The owner carefully hung the clock on an empty nail he had saved on the wall beside the counter.",
          },
          {
            text: "女性[じょせい]は「叔父[おじ]は生前[せいぜん]、京都[きょうと]の喫茶店[きっさてん]のコーヒーが一番[いちばん]おいしかったとよく話[はな]していました」と微笑[ほほえ]みました。店主[てんしゅ]は青[あお]い封筒[ふうとう]の手紙[てがみ]を静[しず]かに読[よ]み、目元[めもと]をそっと拭[ぬぐ]いました。",
            english:
              "'When my uncle was alive, he often told us that the coffee at a café in Kyoto was the best he had ever tasted,' the niece smiled. The owner quietly read the letter from the blue envelope and gently dabbed the corner of his eye.",
          },
          {
            text: "ちょうどその瞬間[しゅんかん]、古時計[ふるどけい]の針[はり]が五時[ごじ]を指[さ]しました。ボーン、ボーン、と深[ふか]くて温[あたた]かい鐘[かね]の音[おと]が五回[ごかい]鳴[な]り響[ひび]きます。四十年[よんじゅうねん]の時[とき]を越[こ]えて届[とど]いた約束[やくそく]に、夕暮[ゆうぐ]れの喫茶店[きっさてん]は優[やさ]しい拍手[はくしゅ]に包[つつ]まれました。",
            english:
              "At that exact moment, the hands of the old clock reached five. Bong, bong, a deep, warm chime rang out five times. As a promise arrived forty years later, the twilight café filled with soft applause.",
          },
        ],
        glossary: [
          { word: "錆", reading: "さび", meaning: "rust" },
          { word: "修理", reading: "しゅうり", meaning: "repair; mending" },
          { word: "姪", reading: "めい", meaning: "niece" },
          { word: "生前", reading: "せいぜん", meaning: "during one's lifetime" },
          { word: "目元", reading: "めもと", meaning: "around the eyes" },
          { word: "拍手", reading: "はくしゅ", meaning: "applause" },
        ],
      },
    ],
  },

  {
    id: "jp-book-star-train",
    language: "JP",
    format: "book",
    origin: "original",
    title: "星明かりの夜間列車",
    titleRuby: "星明[ほしあ]かりの夜間列車[やかんれっしゃ]",
    englishTitle: "The Starlight Night Train",
    levelBadge: "Stretch · N3",
    blurb:
      "At 11:47 p.m., a quiet brass-trimmed train appears on a disused seaside platform, carrying travelers to forgotten coastal towns.",
    chapters: [
      {
        title: "第一章・時刻表にないホーム",
        titleRuby: "第一章[だいいっしょう]・時刻表[じこくひょう]にないホーム",
        subtitle: "Chapter 1 · The Unlisted Platform",
        paragraphs: [
          {
            text: "晩秋[ばんしゅう]の夜[よる]、海辺[うみべ]の支線[しせん]の終電[しゅうでん]を乗[の]り過[す]ごしたぼくは、人気[ひとけ]のない無人駅[むじんえき]のベンチで風[かぜ]をしのいでいた。波[なみ]の音[おと]だけが暗闇[くらやみ]の向[む]こうから寄[よ]せては返[かえ]し、改札[かいさつ]の上[うえ]の古[ふる]い時計[とけい]は十一時[じゅういちじ]四十五分[よんじゅうごふん]を指[さ]していた。",
            english:
              "On a late-autumn night, having missed the last train on a seaside branch line, I sheltered from the wind on the bench of an unmanned station. Only the sound of waves rose and receded out of the dark, and the old clock above the gate pointed to 11:45.",
          },
          {
            text: "ふと線路[せんろ]の向[む]かい側[がわ]を見[み]ると、使[つか]われていないはずの三番[さんばん]ホームに、淡[あわ]い琥珀色[こはくいろ]のランタンがともっていた。いつ点[つ]いたのかもわからないその光[ひかり]に引[ひ]かれるように、ぼくは錆[さ]びた跨線橋[こせんきょう]をゆっくり渡[わた]った。",
            english:
              "Glancing across the tracks, I saw a pale amber lantern glowing on Platform 3, which was supposed to be disused. Drawn by that quiet light whose appearance I had not noticed, I walked slowly across the rusted footbridge.",
          },
          {
            text: "十一時[じゅういちじ]四十七分[よんじゅうななふん]、レールの軋[きし]みひとつ立[た]てず、深[ふか]い藍色[あいいろ]の一両編成[いちりょうへんせい]の列車[れっしゃ]が滑[なめ]らかに滑[すべ]り込[こ]んできた。屋根[やね]には細[ほそ]いガラスの採光窓[さいこうまど]が並[なら]び、夜空[よぞら]の星明[ほしあ]かりを静[しず]かに集[あつ]めて青白[あおじろ]く光[ひか]っている。",
            english:
              "At 11:47, without a single screech of rail, a single-car train painted deep indigo glided smoothly in. Narrow glass skylights lined its roof, quietly gathering starlight from the night sky with a soft silvery-blue glow.",
          },
          {
            text: "真鍮[しんちゅう]の縁取[ふちど]りがある扉[とびら]が音[おと]もなく開[ひら]き、中[なか]からほのかな紅茶[こうちゃ]と古[ふる]い木[き]の香[かお]りが流[なが]れ出[で]た。行先[ゆきさき]表示[ひょうじ]には地図[ちず]にも載[の]っていない『星見岬[ほしみみさき]』の文字[もじ]。ぼくは迷[まよ]いながらも、そっと一歩[いっぽ]を踏[ふ]み入[い]れた。",
            english:
              "Its brass-trimmed door slid open silently, releasing a gentle scent of black tea and polished wood. On the destination board appeared a name absent from any map: 'Cape Hoshimi.' Though hesitant, I stepped softly aboard.",
          },
        ],
        glossary: [
          { word: "無人駅", reading: "むじんえき", meaning: "unmanned train station" },
          { word: "跨線橋", reading: "こせんきょう", meaning: "railway footbridge; overpass" },
          { word: "藍色", reading: "あいいろ", meaning: "deep indigo" },
          { word: "採光窓", reading: "さいこうまど", meaning: "skylight; light-gathering window" },
          { word: "真鍮", reading: "しんちゅう", meaning: "brass" },
          { word: "行先表示", reading: "ゆきさきひょうじ", meaning: "destination sign" },
        ],
      },
      {
        title: "第二章・潮風の車掌",
        titleRuby: "第二章[だいにしょう]・潮風[しおかぜ]の車掌[しゃしょう]",
        subtitle: "Chapter 2 · The Sea-Breeze Conductor",
        paragraphs: [
          {
            text: "車内[しゃない]の座席[ざせき]は深[ふか]い緑色[みどりいろ]のビロードで、窓辺[まどべ]ごとに小[ちい]さな読書灯[どくしょとう]が灯[とも]っていた。乗客[じょうきゃく]は数人[すうにん]だけだった。望遠鏡[ぼうえんきょう]を膝[ひざ]に置[お]いた天文学者[てんもんがくしゃ]らしい女性[じょせい]や、シナモンの香[かお]る缶[かん]を抱[かか]えたパン職人[しょくにん]が、思[おも]い思[おも]いに夜[よる]の海[うみ]を眺[なが]めている。",
            english:
              "Inside, the seats were upholstered in deep forest velvet, with a small reading lamp glowing beside each window. Only a handful of passengers rode along: a woman who looked like an astronomer resting a telescope on her lap, and a baker hugging a cinnamon-scented tin, each gazing out at the night sea.",
          },
          {
            text: "「今夜[こんや]は星[ほし]が澄[す]んでいますね。切符[きっぷ]をどうぞ」と、紺色[こんいろ]の制服[せいふく]を着[き]た車掌[しゃしょう]が穏[おだ]やかに声[こえ]をかけてきた。渡[わた]された厚紙[あつがみ]の切符[きっぷ]に鋏[はさみ]が入[はい]ると、そこには三日月[みかづき]の形[かたち]をした小[ちい]さな穴[あな]が開[あ]いた。",
            english:
              "'The stars are unusually clear tonight. Your ticket, please,' said a conductor in a navy uniform with a calm smile. When he punched the thick cardboard ticket he handed me, it left a tiny crescent-shaped cutout.",
          },
          {
            text: "車掌[しゃしょう]の説明[せつめい]では、この夜間列車[やかんれっしゃ]は、かつて線路[せんろ]が外[はず]されてしまった海辺[うみべ]の小[ちい]さな町々[まちまち]を、星明[ほしあ]かりの電力[でんりょく]だけで結[むす]んでいるのだという。「急[いそ]ぐ旅人[たびびと]には見[み]えにくいのですが、少[すこ]し立[た]ち止[ど]まった夜[よる]には乗[の]り場[ば]が開[ひら]くんです」と彼[かれ]は笑[わら]った。",
            english:
              "According to the conductor, this night train connects small coastal towns whose rail lines were dismantled long ago, running solely on collected starlight. 'Travelers in a hurry rarely spot it,' he chuckled, 'but on nights when you pause for a breath, the platform opens.'",
          },
          {
            text: "車両[しゃりょう]の隅[すみ]にある古[ふる]いラジオからは、遠[とお]い港[みなと]の潮位[ちょうい]と風向[かざむ]きを告[つ]げる静[しず]かな声[こえ]が流[なが]れていた。窓[まど]の外[そと]では、黒[くろ]い水面[みなも]に銀河[ぎんが]の帯[おび]が映[うつ]り、まるで海[うみ]の上[うえ]を滑[すべ]るように列車[れっしゃ]は進[すす]んでいった。",
            english:
              "From an antique radio in the corner of the carriage came a quiet voice announcing tides and wind directions for distant harbors. Outside the glass, the band of the Milky Way reflected across the dark water, and the train glided onward as though skimming the surface of the sea.",
          },
        ],
        glossary: [
          { word: "読書灯", reading: "どくしょとう", meaning: "reading lamp" },
          { word: "天文学者", reading: "てんもんがくしゃ", meaning: "astronomer" },
          { word: "車掌", reading: "しゃしょう", meaning: "train conductor" },
          { word: "三日月", reading: "みかづき", meaning: "crescent moon" },
          { word: "潮位", reading: "ちょうい", meaning: "tide level" },
          { word: "銀河", reading: "ぎんが", meaning: "Milky Way; galaxy" },
        ],
      },
      {
        title: "第三章・忘れられた灯台駅",
        titleRuby: "第三章[だいさんしょう]・忘[わす]れられた灯台駅[とうだいえき]",
        subtitle: "Chapter 3 · The Forgotten Lighthouse Station",
        paragraphs: [
          {
            text: "やがて列車[れっしゃ]が速度[そくど]を落[お]とし、石造[いしづく]りの白[しろ]い灯台[とうだい]が立[た]つ小[ちい]さな湾[わん]のほとりに停車[ていしゃ]した。木造[もくぞう]の駅舎[えきしゃ]には『星見岬[ほしみみさき]・停車[ていしゃ]二十分[にじゅっぷん]』と書[か]かれた看板[かんばん]が揺[ゆ]れている。ホームに降[お]りると、冷[つめ]たく澄[す]んだ潮風[しおかぜ]が頬[ほお]をなでた。",
            english:
              "Before long, the train slowed and halted beside a quiet cove where a white stone lighthouse stood watch. On the wooden station house swayed a sign reading 'Cape Hoshimi · 20-Minute Stop.' Stepping onto the platform, I felt the crisp, clean sea breeze brush my cheeks.",
          },
          {
            text: "桟橋[さんばし]の近[ちか]くには、十人[じゅうにん]ほどの町[まち]の人[ひと]たちがランタンを提[さ]げて待[ま]っていた。さきほどのパン職人[しょくにん]が焼[や]きたてのビスケットを手渡[てわた]し、代[か]わりに乾燥[かんそう]させた海藻[かいそう]や野草[やそう]の束[たば]、手書[てが]きの手紙[てがみ]を受[う]け取[と]っている。",
            english:
              "Near the pier, about ten townspeople waited with hand lanterns. The baker from the train handed over freshly baked biscuits and received bundles of dried seaweed, wild herbs, and handwritten letters in return.",
          },
          {
            text: "ぼくが波打[なみう]ち際[ぎわ]を歩[ある]いていると、灯台守[とうだいもり]の老人[ろうじん]が温[あたた]かい生姜湯[しょうがゆ]の紙[かみ]コップを差[さ]し出[だ]してくれた。「ここは地図[ちず]から消[き]えたと言[い]われるが、灯[あか]りを守[まも]る人[ひと]がいるかぎり、ちゃんと残[のこ]っているんだよ」と老人[ろうじん]は空[そら]を見上[みあ]げた。",
            english:
              "As I walked near the water’s edge, an elderly lighthouse keeper offered me a warm paper cup of ginger tea. 'People say this place vanished from the maps,' he said, looking up at the sky, 'yet as long as someone keeps the light burning, it stays right here.'",
          },
          {
            text: "足元[あしもと]の砂浜[すなはま]には、波[なみ]に磨[みが]かれたシーグラスが星[ほし]の粒[つぶ]のように散[ち]らばっていた。遠[とお]くで列車[れっしゃ]の柔[やわ]らかなベルが二度[にど]鳴[な]り、町[まち]の人々[ひとびと]はまた次[つぎ]の新月[しんげつ]に会[あ]おうと手[て]を振[ふ]った。",
            english:
              "Along the sand at our feet, wave-polished sea glass glinted like fallen grains of starlight. In the distance, the train’s gentle bell rang twice, and the townspeople waved, promising to meet again on the next new moon.",
          },
        ],
        glossary: [
          { word: "灯台", reading: "とうだい", meaning: "lighthouse" },
          { word: "桟橋", reading: "さんばし", meaning: "pier; jetty" },
          { word: "海藻", reading: "かいそう", meaning: "seaweed" },
          { word: "灯台守", reading: "とうだいもり", meaning: "lighthouse keeper" },
          { word: "生姜湯", reading: "しょうがゆ", meaning: "hot sweet ginger drink" },
          { word: "新月", reading: "しんげつ", meaning: "new moon" },
        ],
      },
      {
        title: "第四章・夜明け前の終点",
        titleRuby: "第四章[だいよんしょう]・夜明[よあ]け前[まえ]の終点[しゅうてん]",
        subtitle: "Chapter 4 · The Pre-Dawn Terminus",
        paragraphs: [
          {
            text: "復路[ふくろ]の車内[しゃない]はさらに静[しず]かだった。生姜湯[しょうがゆ]の温[あたた]かさが指先[ゆびさき]に広[ひろ]がり、ぼくは窓[まど]ガラスに額[ひたい]を寄[よ]せて、水平線[すいへいせん]の向[む]こうがわずかに白[しろ]み始[はじ]めるのを眺[なが]めていた。天井[てんじょう]の星明[ほしあ]かりパネルが、夜明[よあ]けとともにゆっくり光[ひかり]を収[おさ]めていく。",
            english:
              "The return ride was even quieter. Warmth from the ginger tea spread to my fingertips as I leaned my forehead against the glass and watched the far horizon begin to pale. Along the ceiling, the starlight panels gradually dimmed their glow with the approaching dawn.",
          },
          {
            text: "天文学者[てんもんがくしゃ]の女性[じょせい]が席[せき]を立[た]ち際[ぎわ]に言[い]った。「世界[せかい]には、効率[こうりつ]や速度[そくど]だけでは測[はか]れない距離[きょり]があるものですよ」。彼女[かのじょ]はそう微笑[ほほえ]むと、手帖[てちょう]に星座[せいざ]の記録[きろく]を閉[と]じた。",
            english:
              "As she stood to gather her things, the astronomer said softly, 'There are distances in this world that cannot be measured by efficiency or speed alone.' With that smile, she closed her notebook of constellation sketches.",
          },
          {
            text: "列車[れっしゃ]が滑[なめ]らかに止[と]まり、ぼくが扉[とびら]を出[で]ると、そこは見慣[みな]れた始発[しはつ]前[まえ]の地元[じもと]のホームだった。振[ふ]り返[かえ]ったときには、もう藍色[あいいろ]の車両[しゃりょう]は朝霧[あさぎり]の向[む]こうへ溶[と]け込[こ]み、ただ三番[さんばん]ホームのランタンだけがふっと消[き]えた。",
            english:
              "When the train glided to a stop and I stepped out, I was back on my familiar hometown platform just before the first morning train. By the time I turned around, the indigo carriage had already melted into the dawn mist, and the lantern on Platform 3 flickered out.",
          },
          {
            text: "夢[ゆめ]だったのだろうかと思[おも]いながらコートのポケットに手[て]を入[い]れると、三日月[みかづき]の穴[あな]が開[あ]いた厚紙[あつがみ]の切符[きっぷ]と、薄[うす]い青緑[あおみどり]のシーグラスが一粒[ひとつぶ]、確[たし]かに指[ゆび]に触[ふ]れた。ぼくは深呼吸[しんこきゅう]をして、朝[あさ]の光[ひかり]の中[なか]へ歩[ある]き出[だ]した。",
            english:
              "Wondering if it had all been a dream, I slipped my hand into my coat pocket, and my fingers met a thick cardboard ticket with a crescent cutout and a single pale sea-green pebble of sea glass. Taking a deep breath, I walked out into the morning light.",
          },
        ],
        glossary: [
          { word: "復路", reading: "ふくろ", meaning: "return journey; way back" },
          { word: "水平線", reading: "すいへいせん", meaning: "horizon (over the sea)" },
          { word: "効率", reading: "こうりつ", meaning: "efficiency" },
          { word: "星座", reading: "せいざ", meaning: "constellation" },
          { word: "朝霧", reading: "あさぎり", meaning: "morning mist" },
          { word: "深呼吸", reading: "しんこきゅう", meaning: "deep breath" },
        ],
      },
    ],
  },

  // =========================================================================
  // JAPANESE SHORT READS (3 standalone pieces, 1 chapter each)
  // =========================================================================
  {
    id: "jp-short-cat-bookstore",
    language: "JP",
    format: "short",
    origin: "original",
    title: "猫と雨宿りのブックカフェ",
    titleRuby: "猫[ねこ]と雨宿[あまやど]りのブックカフェ",
    englishTitle: "The Book Café Where Cats Shelter from Rain",
    levelBadge: "Easy · N5",
    readTimeLabel: "3 min",
    blurb:
      "When a sudden afternoon shower begins, a quiet neighborhood book café welcomes both readers and two sleepy tabby cats.",
    chapters: [
      {
        title: "猫と雨宿りのブックカフェ",
        titleRuby: "猫[ねこ]と雨宿[あまやど]りのブックカフェ",
        subtitle: "The Book Café Where Cats Shelter from Rain",
        paragraphs: [
          {
            text: "駅[えき]から五分[ごふん]ほど歩[ある]いたところに、小[ちい]さなブックカフェがあります。お店[みせ]の中[なか]には高[たか]い本棚[ほんだな]があって、コーヒーを飲[の]みながら好[す]きな本[ほん]をゆっくり読[よ]むことができます。日曜日[にちようび]の午後[ごご]、わたしは傘[かさ]を持[も]たずに散歩[さんぽ]をしていたら、急[きゅう]に雨[あめ]が降[ふ]ってきました。",
            english:
              "About a five-minute walk from the station, there is a small book café. Inside the shop stand tall bookshelves where you can sip coffee and read any book you like at your own pace. On Sunday afternoon, while I was strolling without an umbrella, rain suddenly began to fall.",
          },
          {
            text: "あわててブックカフェのドアを開[あ]けると、あたたかいカフェオレのにおいがしました。窓[まど]ぎわの席[せき]にすわると、すぐ横[よこ]のクッションの上[うえ]で、茶色[ちゃいろ]いしま模様[もよう]の猫[ねこ]が二匹[にひき]ならんで寝[ね]ていました。名前[なまえ]は『モカ』と『きなこ』だそうです。",
            english:
              "When I hurried through the door of the book café, I was greeted by the warm scent of café au lait. Sitting by the window, I noticed two brown tabby cats sleeping side by side on a cushion right next to me. Their names, I learned, were Mocha and Kinako.",
          },
          {
            text: "お店[みせ]の人[ひと]が「雨[あめ]の日[ひ]は、猫[ねこ]たちもここで雨宿[あまやど]りをするんですよ」と笑[わら]って教[おし]えてくれました。わたしは熱[あつ]いココアと、旅[たび]の写真集[しゃしんしゅう]をえらびました。しばらくすると、モカが起[お]きて、わたしのひざのそばで小[ちい]さくごろごろと鳴[な]きました。",
            english:
              "The shopkeeper smiled and told me, 'On rainy days, the cats shelter from the rain in here too.' I chose a hot cocoa and a book of travel photographs. After a while, Mocha woke up and purred softly beside my knee.",
          },
          {
            text: "一時間[いちじかん]ほどして窓[まど]の外[そと]を見[み]ると、雨[あめ]はやんで、きれいな青空[あおぞら]が出[で]ていました。急[きゅう]な雨[あめ]はすこしたいへんでしたが、猫[ねこ]と本[ほん]のおかげで、とてもしあわせな日曜日[にちようび]になりました。",
            english:
              "When I looked out the window about an hour later, the rain had stopped and a bright blue sky had appeared. The sudden shower was a little bit of trouble, yet thanks to the cats and the books, it turned into a wonderfully happy Sunday.",
          },
        ],
        glossary: [
          { word: "雨宿り", reading: "あまやどり", meaning: "taking shelter from the rain" },
          { word: "本棚", reading: "ほんだな", meaning: "bookshelf" },
          { word: "しま模様", reading: "しまもよう", meaning: "striped / tabby pattern" },
          { word: "写真集", reading: "しゃしんしゅう", meaning: "photo book; collection of photographs" },
          { word: "ごろごろ", reading: "ごろごろ", meaning: "purring sound (of a cat)" },
          { word: "やむ", reading: "やむ", meaning: "to stop (rain or wind)" },
        ],
      },
    ],
  },

  {
    id: "jp-short-ai-diary",
    language: "JP",
    format: "short",
    origin: "original",
    title: "AIと書くわたしの日記",
    titleRuby: "AIと書[か]くわたしの日記[にっき]",
    englishTitle: "Writing My Diary Alongside AI",
    levelBadge: "Stretch · N3",
    readTimeLabel: "4 min",
    blurb:
      "A reflective essay on using AI as a gentle evening sounding board, while keeping the messy, human words truly our own.",
    chapters: [
      {
        title: "AIと書くわたしの日記",
        titleRuby: "AIと書[か]くわたしの日記[にっき]",
        subtitle: "Writing My Diary Alongside AI",
        paragraphs: [
          {
            text: "半年[はんとし]ほど前[まえ]から、夜[よる]寝[ね]る前[まえ]に十分[じゅっぷん]だけAIと対話[たいわ]しながら日記[にっき]をつけるようになった。きっかけは単純[たんじゅん]で、白紙[はくし]のノートを前[まえ]にするといつも何[なに]を書[か]けばよいかわからず、三日坊主[みっかぼうず]で終[お]わっていたからだ。",
            english:
              "About six months ago, I started keeping a diary by chatting with an AI for just ten minutes before bed. The reason was simple: whenever I faced a blank notebook page, I never knew what to write and always gave up after three days.",
          },
          {
            text: "最初[さいしょ]のうちは、今日[きょう]あった出来事[できごと]を箇条書[かじょうが]きにして渡[わた]し、きれいな文章[ぶんしょう]に整[ととの]えてもらっていた。確[たし]かに読[よ]みやすい日記[にっき]はすぐ完成[かんせい]する。しかし、一週間[いっしゅうかん]後[ご]に読[よ]み返[かえ]したとき、どこか他人[たにん]の記録[きろく]を読[よ]んでいるような違和感[いわかん]を覚[おぼ]えた。",
            english:
              "At first, I handed over bullet points of my day and asked it to polish them into smooth prose. Certainly, a tidy diary entry appeared right away. Yet when I reread those entries a week later, I felt an odd unease, as though I were reading a stranger’s log.",
          },
          {
            text: "そこで使[つか]い方[かた]を変[か]えてみた。文章[ぶんしょう]を代[か]わりに書[か]かせるのではなく、『今日[きょう]、少[すこ]し気[き]にかかったことは何[なに]？』と一[ひと]つだけ質問[しつもん]を投[な]げかけてもらうことにしたのだ。すると不思議[ふしぎ]なことに、自分[じぶん]でも忘[わす]れかけていた同僚[どうりょう]の一言[ひとこと]や、帰[かえ]り道[みち]の夕焼[ゆうや]けの色[いろ]が次々[つぎつぎ]と思[おも]い出[だ]された。",
            english:
              "So I changed my approach. Instead of asking the AI to write for me, I asked it to pose just one gentle question, such as 'What lingered in your mind today?' Strangely enough, details I had nearly forgotten, a passing remark from a colleague, the color of the sunset on my walk home, came flooding back one by one.",
          },
          {
            text: "道具[どうぐ]がどれだけ賢[かしこ]くなっても、迷[まよ]いながら言葉[ことば]を選[えら]ぶ時間[じかん]そのものが、心[こころ]を整理[せいり]してくれるのだと思[おも]う。今[いま]も私[わたし]はAIに小[ちい]さな問[と]いをもらったあと、最後[さいご]の五行[ごぎょう]だけは少[すこ]し不格好[ぶかっこう]でも自分[じぶん]の手[て]でノートに書[か]き残[のこ]している。",
            english:
              "No matter how clever our tools become, I think it is the act of hesitating and choosing our own words that actually untangles the mind. Even now, after receiving a small prompt from AI, I write the final five lines by hand in my notebook, slightly imperfect, yet unmistakably mine.",
          },
        ],
        glossary: [
          { word: "対話", reading: "たいわ", meaning: "dialogue; conversation" },
          { word: "三日坊主", reading: "みっかぼうず", meaning: "giving up after a few days; short-lived resolve" },
          { word: "箇条書き", reading: "かじょうがき", meaning: "bullet points; itemized list" },
          { word: "違和感", reading: "いわかん", meaning: "sense of unease; feeling that something is off" },
          { word: "問い", reading: "とい", meaning: "question; prompt" },
          { word: "不格好", reading: "ぶかっこう", meaning: "clumsy; rough-hewn; unpolished" },
        ],
      },
    ],
  },

  {
    id: "jp-short-convenience-culture",
    language: "JP",
    format: "short",
    origin: "original",
    title: "日本のコンビニと季節の味",
    titleRuby: "日本[にほん]のコンビニと季節[きせつ]の味[あじ]",
    englishTitle: "Japanese Convenience Stores and Seasonal Flavors",
    levelBadge: "Steady · N4",
    readTimeLabel: "3 min",
    blurb:
      "From spring sakura sweets to steaming winter oden, Japanese convenience stores quietly mark the turning of the seasons.",
    chapters: [
      {
        title: "日本のコンビニと季節の味",
        titleRuby: "日本[にほん]のコンビニと季節[きせつ]の味[あじ]",
        subtitle: "Japanese Convenience Stores and Seasonal Flavors",
        paragraphs: [
          {
            text: "日本[にほん]の町[まち]を歩[ある]くと、角[かど]を曲[ま]がるたびに明[あか]るいコンビニエンスストアが目[め]に入[はい]ります。二十四時間[にじゅうよじかん]いつでもおにぎりや飲[の]み物[もの]が買[か]えて便利[べんり]ですが、実[じつ]は棚[たな]の並[なら]び方[かた]をよく見[み]ると、日本[にほん]の四季[しき]を身近[みぢか]に感[かん]じることができます。",
            english:
              "Walk through any town in Japan, and around nearly every corner you spot a brightly lit convenience store. They are handy for picking up rice balls or drinks at any hour, yet if you look closely at the shelves, you can also sense the turning of Japan’s four seasons right at hand.",
          },
          {
            text: "三月[さんがつ]になると、お菓子[かし]の棚[たな]はいっせいに薄[うす]いピンク色[いろ]に染[そ]まります。桜餅[さくらもち]やいちごのサンドイッチが並[なら]び、まだ風[かぜ]が冷[つめ]たくても「もうすぐ春[はる]だな」と感[かん]じさせてくれます。夏[なつ]が来[く]れば、冷[つめ]たいそうめんや抹茶[まっちゃ]のアイス、塩分[えんぶん]を補[おぎな]うレモン味[あじ]の飲[の]み物[もの]が主役[しゅやく]になります。",
            english:
              "When March arrives, the snack shelves blush all at once in pale pink. Sakura mochi and strawberry sandwiches appear, reminding you that spring is nearly here even while the wind is still crisp. Once summer comes, chilled somen noodles, matcha ice cream, and salted lemon drinks take center stage.",
          },
          {
            text: "秋[あき]の訪[おとず]れを教[おし]えてくれるのは、栗[くり]やさつまいも、かぼちゃを使[つか]った限定[げんてい]スイーツです。そして夜[よる]の空気[くうき]が冷[ひ]え込[こ]み始[はじ]める十一月[じゅういちがつ]ごろ、レジの横[よこ]から湯気[ゆげ]と一緒[いっしょ]に中華[ちゅうか]まんやおでんのだしの香[かお]りが漂[ただよ]ってきます。",
            english:
              "Autumn announces itself with limited-edition sweets made from chestnuts, sweet potatoes, and pumpkin. Then around November, when the night air turns brisk, steam rises beside the register along with the savory aroma of steamed buns and simmering oden broth.",
          },
          {
            text: "忙[いそが]しい毎日[まいにち]の中[なか]では、木々[きぎ]の変化[へんか]に気[き]づかないこともあります。そんなとき、仕事[しごと]帰[がえ]りに立[た]ち寄[よ]ったコンビニで季節限定[きせつげんてい]の一品[いっぴん]を手[て]に取[と]ると、「ああ、もうこんな時期[じき]か」と少[すこ]しだけ心[こころ]がほぐれるのです。",
            english:
              "During busy weeks, it is easy to miss the shifting colors of the trees. At times like those, stopping by a convenience store on the way home and picking up a seasonal treat makes you pause, 'Ah, it’s already that time of year', and lets your shoulders relax just a little.",
          },
        ],
        glossary: [
          { word: "四季", reading: "しき", meaning: "the four seasons" },
          { word: "桜餅", reading: "さくらもち", meaning: "pink rice cake wrapped in a salted cherry leaf" },
          { word: "主役", reading: "しゅやく", meaning: "leading role; star attraction" },
          { word: "湯気", reading: "ゆげ", meaning: "steam; vapor" },
          { word: "季節限定", reading: "きせつげんてい", meaning: "limited to the season; seasonal edition" },
          { word: "ほぐれる", reading: "ほぐれる", meaning: "to loosen up; to relax (tension)" },
        ],
      },
    ],
  },

  // =========================================================================
  // FRENCH MINI-BOOKS (2 serialized stories, 4 chapters each)
  // =========================================================================
  {
    id: "fr-book-bordeaux-mystery",
    language: "FR",
    format: "book",
    origin: "original",
    title: "L’Énigme du carnet bleu",
    englishTitle: "The Mystery of the Blue Notebook",
    levelBadge: "Steady · B1",
    blurb:
      "In a sunlit Bordeaux bookshop in the Chartrons district, a forgotten blue leather notebook sparks a gentle trail of clues along the Garonne.",
    chapters: [
      {
        title: "Chapitre 1 : L’oubli de la librairie",
        subtitle: "The Forgotten Notebook",
        paragraphs: [
          {
            text: "Par un matin doré d’octobre, Clara range les anciens atlas de la librairie où elle travaille, dans le quartier des Chartrons à Bordeaux. Entre deux gros volumes consacrés à la Garonne, ses doigts rencontrent un objet inhabituel : un petit carnet relié en toile bleu cobalt, glissé tout au fond de l’étagère.",
            english:
              "On a golden October morning, Clara is tidying the old atlases in the bookshop where she works, in Bordeaux’s Chartrons district. Between two heavy volumes devoted to the Garonne, her fingers brush an unusual object: a small notebook bound in cobalt-blue cloth, tucked right at the back of the shelf.",
          },
          {
            text: "Elle l’ouvre avec prudence, pensant y trouver l’adresse d’un client distrait. Mais la première page ne porte aucun nom. À la place, une fine écriture à l’encre sépia indique simplement une date, « 14 octobre », suivie d’une phrase énigmatique: « Ne pas oublier ce qui dort derrière le balcon aux lys. »",
            english:
              "She opens it carefully, expecting to find the address of a forgetful customer. Yet the first page bears no name. Instead, fine handwriting in sepia ink notes only a date, 'October 14', followed by a puzzling sentence: 'Do not forget what sleeps behind the lily balcony.'",
          },
          {
            text: "En feuilletant les pages épaisses, Clara découvre une dizaine de croquis à l’aquarelle d’une grande finesse. On y reconnaît les façades en pierre blonde de Bordeaux, les mâts des bateaux sur le fleuve, et surtout la cour intérieure d’un vieil immeuble ornée d’une grille en fer forgé dessinant des fleurs de lys.",
            english:
              "Flipping through the thick pages, Clara discovers a dozen remarkably delicate watercolor sketches. She recognizes Bordeaux’s pale limestone facades, boat masts along the river, and above all the inner courtyard of an old building graced by a wrought-iron balcony shaped like lilies.",
          },
          {
            text: "À midi, pendant sa pause, Clara s’installe sur un banc face au miroir d’eau avec un café et un canelé encore tiède. L’idée de laisser ce petit trésor dormir dans une boîte d’objets trouvés lui paraît soudain impossible. Elle décide de consacrer son après-midi libre à retrouver son propriétaire.",
            english:
              "At noon, during her break, Clara sits on a bench facing the Miroir d’Eau with a coffee and a still-warm canelé. The thought of leaving this little treasure to gather dust in a lost-and-found box suddenly feels impossible. She decides to spend her free afternoon tracking down its owner.",
          },
        ],
        glossary: [
          { word: "relié", meaning: "bound (of a book or notebook)" },
          { word: "feuilleter", meaning: "to flip through, leaf through" },
          { word: "un croquis", meaning: "a sketch, rough drawing" },
          { word: "le fer forgé", meaning: "wrought iron" },
          { word: "les objets trouvés", meaning: "lost and found" },
        ],
      },
      {
        title: "Chapitre 2 : Les croquis de pierre blonde",
        subtitle: "Sketches in Blonde Stone",
        paragraphs: [
          {
            text: "Clara remonte tranquillement le quai des Chartrons, le carnet bleu ouvert dans la main. Elle compare les corniches sculptées, les volets gris perle et les porches arrondis avec les aquarelles. Dans la lumière douce de l’automne, la ville entière ressemble à un immense jeu de piste silencieux.",
            english:
              "Clara strolls calmly up the Quai des Chartrons, the blue notebook open in her hand. She compares sculpted cornices, pearl-gray shutters, and arched doorways against the watercolors. In the soft autumn light, the whole city feels like a vast, quiet treasure hunt.",
          },
          {
            text: "Au détour de la rue Notre-Dame, son regard s’arrête brusquement au premier étage d’une ancienne maison de négociants. Là, juste au-dessus d’un portail vert olive, s’étire exactement le balcon aux fleurs de lys dessiné dans le carnet. Le cœur un peu plus rapide, elle examine la marge du croquis correspondant.",
            english:
              "Turning down Rue Notre-Dame, her gaze catches abruptly on the first floor of a former wine merchant’s house. There, right above an olive-green gate, stretches the exact lily balcony drawn in the notebook. Her heart beating a little faster, she examines the margin of the matching sketch.",
          },
          {
            text: "Sous le dessin, une note minuscule avait échappé à sa première lecture: « Étui laissé chez M. Henri, atelier au fond de la cour. » Clara hésite deux secondes devant la lourde porte entrouverte, puis traverse le passage pavé où poussent des fougères dans des pots en terre cuite.",
            english:
              "Beneath the drawing, a tiny note had escaped her first glance: 'Case left with M. Henri, workshop at the back of the courtyard.' Clara hesitates for two seconds before the heavy, half-open door, then crosses the cobblestone passage lined with ferns in terracotta pots.",
          },
          {
            text: "Au fond de la cour, une verrière laisse voir un établi couvert de rabots minuscules, de flacons ambrés et de violons suspendus par le manche. Une odeur chaleureuse de bois d’érable et de résine flotte dans l’air. Clara frappe doucement à la vitre.",
            english:
              "At the far end of the courtyard, a glass-paned doorway reveals a workbench covered with miniature planes, amber vials, and violins hanging by their scrolls. A warm scent of maple wood and pine resin drifts through the air. Clara taps gently on the glass.",
          },
        ],
        glossary: [
          { word: "un jeu de piste", meaning: "a treasure hunt, trail of clues" },
          { word: "un négociant", meaning: "a merchant (historically a wine merchant in Bordeaux)" },
          { word: "entrouvert", meaning: "half-open, ajar" },
          { word: "un établi", meaning: "a craftsman’s workbench" },
          { word: "frapper à la vitre", meaning: "to tap on the windowpane" },
        ],
      },
      {
        title: "Chapitre 3 : Le luthier de la rue Notre-Dame",
        subtitle: "The Violin Maker of Rue Notre-Dame",
        paragraphs: [
          {
            text: "Un homme aux cheveux argentés et au tablier de cuir ouvre la porte en souriant. « Entrez donc, mademoiselle, ne restez pas dans le courant d’air ! » dit-il avec l’accent chantant du Sud-Ouest. Quand Clara lui tend le carnet bleu, le luthier pose aussitôt son pinceau à vernis et ajuste ses lunettes.",
            english:
              "A silver-haired man in a leather apron opens the door with a smile. 'Come on in, miss, don’t stand in the draft!' he says with the lilting accent of southwestern France. When Clara hands him the blue notebook, the violin maker immediately sets down his varnish brush and adjusts his glasses.",
          },
          {
            text: "« Mais c’est le carnet d’Éléonore ! s’exclame Monsieur Henri, visiblement ému. Elle l’a cherché partout l’an dernier avant de partir vivre à Arcachon. » Il explique qu’Éléonore, ancienne violoncelliste de l’orchestre, avait l’habitude de peindre les rues de Bordeaux en attendant que son instrument soit réglé.",
            english:
              "'Why, that’s Éléonore’s notebook!' exclaims Monsieur Henri, visibly moved. 'She searched everywhere for it last year before moving out to Arcachon.' He explains that Éléonore, a retired orchestra cellist, used to paint the streets of Bordeaux while waiting for her instrument to be adjusted.",
          },
          {
            text: "Le luthier tourne délicatement les dernières pages jusqu’à une petite pochette collée contre la couverture cartonnée. À l’intérieur se trouve une feuille pliée en quatre, jaunie par le temps : une valse manuscrite composée par le grand-père d’Éléonore en 1952, qu’elle croyait perdue à jamais.",
            english:
              "The luthier carefully turns the last pages until he reaches a small pocket glued against the stiff cover. Inside lies a sheet folded in quarters, yellowed with age: a handwritten waltz composed by Éléonore’s grandfather in 1952, which she had believed lost forever.",
          },
          {
            text: "« Elle avait justement laissé un vieil étui de partition ici pour que je répare la serrure, poursuit Henri en désignant une étagère haute. Si nous l’appelions tout de suite ? Je parie qu’elle prendra le prochain train depuis le bassin dès demain matin. »",
            english:
              "'She had in fact left an old sheet-music case here for me to fix the clasp,' Henri continues, pointing to a high shelf. 'What if we called her right now? I’ll wager she catches the very next train from the bay tomorrow morning.'",
          },
        ],
        glossary: [
          { word: "un courant d’air", meaning: "a draft (of air)" },
          { word: "un luthier", meaning: "a violin or string-instrument maker" },
          { word: "le vernis", meaning: "varnish" },
          { word: "une partition", meaning: "a musical score, sheet music" },
          { word: "la serrure", meaning: "lock, clasp" },
          { word: "parier", meaning: "to bet, wager" },
        ],
      },
      {
        title: "Chapitre 4 : La partition retrouvée",
        subtitle: "The Rediscovered Score",
        paragraphs: [
          {
            text: "Le lendemain après-midi, le ciel de Bordeaux est d’un bleu limpide. Éléonore arrive dans la cour pavée avec un manteau couleur camel et les yeux brillants de gratitude. Lorsqu’elle reprend le carnet bleu entre ses mains, elle effleure la reliure comme on salue une vieille amie longtemps absente.",
            english:
              "The following afternoon, the Bordeaux sky is a crystal blue. Éléonore arrives in the cobblestone courtyard wearing a camel coat, her eyes bright with gratitude. When she takes the blue notebook back into her hands, she strokes the cloth binding as one greets a dear old friend long away.",
          },
          {
            text: "« J’ai fouillé trois cartons de déménagement sans rien trouver, confie-t-elle à Clara. Je n’aurais jamais pensé l’avoir posé entre deux atlas ! » En dépliant la valse de 1952, elle fredonne déjà les premières mesures, et un sourire paisible éclaire tout son visage.",
            english:
              "'I rummaged through three moving boxes without finding a thing,' she confides to Clara. 'I never would have imagined I’d set it down between two atlases!' Unfolding the 1952 waltz, she is already humming the opening bars, a peaceful smile lighting up her whole face.",
          },
          {
            text: "Monsieur Henri apporte alors un violoncelle d’étude fraîchement accordé et deux chaises en bois près des fougères. Sans se faire prier, Éléonore pose l’archet sur les cordes. Une mélodie douce, légèrement mélancolique mais pleine de lumière, s’élève bientôt jusqu’au balcon aux fleurs de lys.",
            english:
              "Monsieur Henri then brings out a freshly tuned studio cello and two wooden chairs near the ferns. Needing no coaxing, Éléonore sets the bow upon the strings. A gentle melody, slightly wistful yet brimming with light, soon rises toward the lily balcony.",
          },
          {
            text: "Quelques voisins ouvrent leur fenêtre pour écouter en silence, tandis que le soleil descend lentement derrière les toits d’ardoise. En repartant vers la librairie avec une aquarelle que lui a offerte Éléonore, Clara songe qu’il suffit parfois d’un peu de curiosité pour réveiller la musique endormie d’une ville.",
            english:
              "A few neighbors open their windows to listen in silence as the sun sinks slowly behind the slate rooftops. Walking back to the bookshop with a watercolor Éléonore gifted her, Clara reflects that sometimes a little curiosity is all it takes to awaken a city’s sleeping music.",
          },
        ],
        glossary: [
          { word: "limpide", meaning: "crystal clear" },
          { word: "effleurer", meaning: "to brush lightly, touch gently" },
          { word: "fouiller", meaning: "to rummage through, search thoroughly" },
          { word: "fredonner", meaning: "to hum (a tune)" },
          { word: "l’archet", meaning: "violin or cello bow" },
          { word: "l’ardoise", meaning: "slate (roofing stone)" },
        ],
      },
    ],
  },

  {
    id: "fr-book-cloud-botanist",
    language: "FR",
    format: "book",
    origin: "original",
    title: "La Serre au-dessus des nuages",
    englishTitle: "The Greenhouse Above the Clouds",
    levelBadge: "Stretch · B1+",
    blurb:
      "Aboard a floating botanical conservatory drifting gently above an ocean of clouds, a young botanist tends rare plants that remember rain.",
    chapters: [
      {
        title: "Chapitre 1 : L’archipel de verre",
        subtitle: "The Glass Archipelago",
        paragraphs: [
          {
            text: "À trois mille mètres d’altitude, porté par des voiles solaires silencieuses et des ballons d’hélium nacrés, dérive lentement le Conservatoire du Mistral. Cette immense serre en verre courbé et en laiton abrite les plantes les plus fragiles de la planète, préservées au-dessus d’une mer de nuages blancs qui s’étend à l’infini.",
            english:
              "Three thousand meters up, carried by silent solar sails and pearlescent helium balloons, drifts the Conservatory of Mistral. This vast greenhouse of curved glass and brass shelters the planet’s most fragile plants, preserved above a sea of white clouds stretching without end.",
          },
          {
            text: "Chaque matin à l’aube, Marin parcourt les passerelles suspendues un vaporisateur de cuivre à la main. Jeune botaniste chargé des espèces d’altitude, il brumise des fougères translucides dont les feuilles frémissent à l’approche des orages, puis note avec soin l’humidité de chaque alcôve dans un grand registre relié.",
            english:
              "Each morning at dawn, Marin walks the suspended catwalks with a copper mister in hand. A young botanist in charge of high-altitude species, he mists translucent ferns whose fronds tremble when storms draw near, then carefully logs the humidity of each alcove in a thick bound ledger.",
          },
          {
            text: "Dans la serre, le temps s’écoule au rythme paisible des gouttes de condensation qui glissent le long des verrières. De temps à autre, un planeur postal léger vient s’amarrer au ponton extérieur pour livrer du courrier, des échantillons de terre et des graines rares envoyées par les jardins des vallées.",
            english:
              "Inside the greenhouse, time flows to the unhurried rhythm of condensation droplets sliding down the glass arches. Now and then, a lightweight postal glider docks at the outer landing deck to deliver mail, soil samples, and rare seeds sent up from valley gardens.",
          },
          {
            text: "Ce mardi-là, alors que la lumière rose du lever du jour embrase les cumulus, une petite cloche de cuivre retentit sur le ponton. Un planeur bleu pâle vient de déposer une capsule scellée portant le sceau d’un village côtier frappé depuis trois étés par une sécheresse tenace.",
            english:
              "That Tuesday, as the rosy light of sunrise sets the cumulus clouds aglow, a small copper bell rings on the landing deck. A pale blue glider has just delivered a sealed capsule bearing the emblem of a coastal village struck by a stubborn drought for three summers running.",
          },
        ],
        glossary: [
          { word: "dériver", meaning: "to drift gently" },
          { word: "le laiton", meaning: "brass" },
          { word: "une passerelle", meaning: "footbridge, elevated walkway" },
          { word: "brumiser", meaning: "to mist, spray lightly with water" },
          { word: "s’amarrer", meaning: "to dock, moor" },
          { word: "la sécheresse", meaning: "drought" },
        ],
      },
      {
        title: "Chapitre 2 : La graine silencieuse",
        subtitle: "The Silent Seed",
        paragraphs: [
          {
            text: "Dans le laboratoire lumineux du conservatoire, Marin et la directrice, Madame Solange, ouvrent la capsule avec précaution. Sur un lit de coton blanc repose une unique graine ovale aux reflets d’opale, accompagnée d’un mot tremblant : « Dernière semence de brume-lune, trouvée dans le grenier de notre ancien phare. Pouvez-vous l’aider à germer ? »",
            english:
              "In the conservatory’s sunlit laboratory, Marin and the director, Madame Solange, carefully unseal the capsule. Upon a bed of white cotton rests a single oval seed with opalescent glints, accompanied by a trembling note: 'Last seed of the moon-mist orchid, found in the attic of our old lighthouse. Can you help it sprout?'",
          },
          {
            text: "Madame Solange retient son souffle. La brume-lune passait pour disparue depuis près d’un siècle ; autrefois, ses pétales captaient la rosée nocturne et rafraîchissaient tout un coteau aride. Mais réveiller une graine endormie depuis si longtemps relève presque de l’impossible.",
            english:
              "Madame Solange holds her breath. The moon-mist orchid had been considered extinct for nearly a century; long ago, its petals captured nocturnal dew and cooled entire parched hillsides. Yet waking a seed that has slept for so long borders on the impossible.",
          },
          {
            text: "Durant deux semaines, Marin tente tout ce que la botanique moderne lui a appris. Il prépare un terreau léger enrichi en minéraux marins, règle la température au degré près et diffuse une bruine tiède matin et soir. Pourtant, la graine d’opale demeure parfaitement immobile, sourde à ses soins.",
            english:
              "For two weeks, Marin tries everything modern botany has taught him. He prepares a light potting mix enriched with sea minerals, adjusts the temperature to the exact degree, and releases a warm mist morning and night. Still, the opalescent seed remains utterly motionless, deaf to his care.",
          },
          {
            text: "Découragé, il s’attarde tard le soir dans la bibliothèque vitrée où sommeillent les carnets jaunis des anciens gardiens de la serre. En cherchant une simple mention de la brume-lune, il découvre une remarque griffonnée à l’encre bleue en 1918 : « Ne fleurit jamais sous la chaleur. Attend que le baromètre descende. »",
            english:
              "Discouraged, he lingers late one evening in the glass-walled library where the yellowed logbooks of the conservatory’s former keepers sleep. Searching for any mention of the moon-mist orchid, he finds a remark scribbled in blue ink in 1918: 'Never blooms in warmth. Waits for the barometer to fall.'",
          },
        ],
        glossary: [
          { word: "la semence", meaning: "seed (botanical or literary term)" },
          { word: "germer", meaning: "to sprout, germinate" },
          { word: "la rosée", meaning: "dew" },
          { word: "le terreau", meaning: "potting soil, compost" },
          { word: "la bruine", meaning: "fine drizzle, light mist" },
          { word: "griffonner", meaning: "to scribble, jot down hastily" },
        ],
      },
      {
        title: "Chapitre 3 : Le chant du baromètre",
        subtitle: "The Song of the Barometer",
        paragraphs: [
          {
            text: "Le lendemain matin, Marin montre la vieille note à Madame Solange. Tout s’éclaire d’un coup : dans son milieu d’origine, la brume-lune ne germait pas au printemps ensoleillé, mais au moment exact où la pression atmosphérique chutait avant les grandes pluies d’automne. De plus, les archives évoquent une vibration particulière portée par le vent marin.",
            english:
              "The next morning, Marin shows the old note to Madame Solange. Everything clicks at once: in its native habitat, the moon-mist orchid did not sprout in sunny spring, but at the exact moment atmospheric pressure dropped ahead of the autumn rains. Moreover, the archives mention a subtle vibration carried by the sea wind.",
          },
          {
            text: "« Alors cessons de la protéger du mauvais temps, décide Madame Solange avec un sourire malicieux. Allons plutôt à sa rencontre. » Ensemble, ils inclinent les gouvernails solaires pour diriger doucement le conservatoire vers un vaste banc de nuages gris argenté qui approche par l’ouest.",
            english:
              "'Then let us stop shielding it from bad weather,' Madame Solange decides with a mischievous smile. 'Let us go meet it instead.' Together, they tilt the solar rudders to steer the conservatory gently toward a vast bank of silver-gray clouds approaching from the west.",
          },
          {
            text: "Tandis que la serre glisse dans la fraîcheur du front nuageux, l’aiguille du grand baromètre en laiton commence à descendre lentement. Marin transfère le pot de terre cuite dans l’alcôve nord, entrouvre les volets d’aération et suspend trois fins carillons de verre au-dessus de la graine.",
            english:
              "As the greenhouse glides into the cool embrace of the cloud front, the needle of the great brass barometer begins to dip slowly. Marin moves the terracotta pot into the north alcove, cracks open the ventilation louvers, and hangs three slender glass wind chimes above the seed.",
          },
          {
            text: "À la tombée du crépuscule, une brume fraîche et salée envahit silencieusement la galerie. Les carillons se mettent à tinter sur une note grave et cristalline, comme une berceuse d’orage lointain. Marin s’assoit sur un tabouret de bois et décide de veiller toute la nuit.",
            english:
              "As twilight falls, a cool, salty mist drifts silently into the gallery. The chimes begin to ring with a low, crystalline hum, like the lullaby of a distant storm. Marin sits on a wooden stool and resolves to keep watch through the night.",
          },
        ],
        glossary: [
          { word: "la pression atmosphérique", meaning: "atmospheric pressure" },
          { word: "un gouvernail", meaning: "rudder, steering vane" },
          { word: "un carillon", meaning: "wind chime, set of chimes" },
          { word: "tinter", meaning: "to clink, chime softly" },
          { word: "une berceuse", meaning: "a lullaby" },
          { word: "veiller", meaning: "to stay awake, keep watch" },
        ],
      },
      {
        title: "Chapitre 4 : Pluie de pollen",
        subtitle: "A Rain of Pollen",
        paragraphs: [
          {
            text: "Vers minuit, alors que la fatigue alourdit les paupières de Marin, un léger craquement brise le silence de l’alcôve. Sous le faisceau doux de sa lampe, l’enveloppe d’opale vient de s’ouvrir. Une pousse minuscule, d’un vert presque lunaire, perce lentement la terre humide.",
            english:
              "Around midnight, just as fatigue weighs down Marin’s eyelids, a faint crack breaks the quiet of the alcove. Beneath the soft beam of his lamp, the opalescent shell has split open. A tiny shoot, almost moonlit green, pushes slowly through the damp earth.",
          },
          {
            text: "Au fil des jours qui suivent, la plante grandit avec une grâce surprenante dans la fraîcheur retrouvée. Un soir de pleine lune, ses pétales translucides se déploient enfin, diffusant une lueur bleu pâle et un parfum d’herbe mouillée. À l’aube, chaque fleur retient dans son calice une perle d’eau pure condensée à partir du brouillard.",
            english:
              "Over the days that follow, the plant grows with surprising grace in the cool air. On an evening of full moon, its translucent petals finally unfurl, radiating a pale blue glow and the scent of rain-washed grass. By dawn, each blossom holds in its cup a bead of pure water condensed from the mist.",
          },
          {
            text: "Quelques semaines plus tard, la brume-lune offre une vingtaine de nouvelles graines brillantes. Marin les glisse une par une dans des sachets de papier kraft, accompagnés de ses croquis et de la vieille recommandation de 1918 recopiée d’une écriture soignée.",
            english:
              "A few weeks later, the moon-mist orchid yields twenty shimmering new seeds. Marin slips them one by one into kraft-paper packets, alongside his sketches and the old 1918 note copied out in careful handwriting.",
          },
          {
            text: "Quand le planeur postal s’élance depuis le ponton et plonge à travers les nuages vers la côte, Marin reste un moment appuyé au bastingage de laiton. Il sait désormais que certaines merveilles ne demandent ni hâte ni perfection, mais seulement qu’on prenne le temps d’écouter la saison qu’elles attendent.",
            english:
              "When the postal glider launches from the deck and dives through the clouds toward the coast, Marin lingers a moment leaning on the brass railing. He knows now that certain wonders ask for neither haste nor perfection, only the patience to listen for the season they are waiting for.",
          },
        ],
        glossary: [
          { word: "un faisceau", meaning: "beam (of light)" },
          { word: "une pousse", meaning: "a shoot, sprout" },
          { word: "se déployer", meaning: "to unfurl, open out" },
          { word: "une lueur", meaning: "faint glow, soft glimmer" },
          { word: "le brouillard", meaning: "fog, mist" },
          { word: "la hâte", meaning: "haste, rush" },
        ],
      },
    ],
  },

  // =========================================================================
  // FRENCH SHORT READS (3 standalone pieces, 1 chapter each)
  // =========================================================================
  {
    id: "fr-short-chat-boulangerie",
    language: "FR",
    format: "short",
    origin: "original",
    title: "Le chat de la boulangerie du coin",
    englishTitle: "The Cat of the Corner Bakery",
    levelBadge: "Easy · A2",
    readTimeLabel: "3 min",
    blurb:
      "Every morning at seven, a plump gray cat greets the neighborhood from the warm stone step of Madame Lemoine’s bakery.",
    chapters: [
      {
        title: "Le chat de la boulangerie du coin",
        subtitle: "The Cat of the Corner Bakery",
        paragraphs: [
          {
            text: "Tous les matins à sept heures, une bonne odeur de pain chaud remplit ma petite rue. C’est l’heure où Madame Lemoine ouvre la boulangerie du coin. Juste devant la vitrine, assis sur la marche en pierre encore tiède, on trouve toujours le même gardien : un gros chat gris aux pattes blanches qui s’appelle Brioche.",
            english:
              "Every morning at seven o’clock, a wonderful scent of warm bread fills my little street. That is when Madame Lemoine opens the corner bakery. Right in front of the display window, perched on the still-warm stone step, sits the very same guardian: a plump gray cat with white paws named Brioche.",
          },
          {
            text: "Brioche n’entre jamais dans la boutique, parce qu’il connaît très bien les règles. Il préfère observer les clients qui passent, cligner lentement des yeux et accepter quelques caresses derrière les oreilles. Les enfants qui vont à l’école s’arrêtent presque tous pour lui dire bonjour avant de continuer leur chemin.",
            english:
              "Brioche never steps inside the shop, because he knows the rules very well. He prefers watching the customers go by, blinking slowly, and accepting a few scratches behind the ears. Almost all the children walking to school stop to say hello to him before continuing on their way.",
          },
          {
            text: "Samedi dernier, il faisait très froid et j’avais oublié mon porte-monnaie à la maison. En attendant de rentrer le chercher, j’ai discuté deux minutes avec la voisine qui faisait la queue devant moi. Pendant ce temps, Brioche s’est frotté doucement contre mes chaussures en ronronnant très fort, comme pour me consoler.",
            english:
              "Last Saturday it was very cold, and I had forgotten my wallet at home. While waiting to head back for it, I chatted for two minutes with the neighbor standing ahead of me in line. Meanwhile, Brioche rubbed gently against my shoes, purring loudly as if to cheer me up.",
          },
          {
            text: "À midi, quand la foule du matin disparaît, Madame Lemoine apporte à Brioche un petit bol d’eau fraîche et un coussin vert près de la porte. Grâce à lui, même les lundis gris commencent toujours avec un sourire et une baguette croustillante sous le bras.",
            english:
              "At noon, when the morning rush fades, Madame Lemoine brings Brioche a little bowl of fresh water and a green cushion beside the door. Thanks to him, even gray Mondays always begin with a smile and a crisp baguette tucked under your arm.",
          },
        ],
        glossary: [
          { word: "la vitrine", meaning: "shop window, display window" },
          { word: "cligner des yeux", meaning: "to blink" },
          { word: "une caresse", meaning: "a gentle stroke, pet" },
          { word: "le porte-monnaie", meaning: "wallet, coin purse" },
          { word: "faire la queue", meaning: "to stand in line, queue up" },
          { word: "croustillant", meaning: "crispy, crunchy" },
        ],
      },
    ],
  },

  {
    id: "fr-short-ia-creativite",
    language: "FR",
    format: "short",
    origin: "original",
    title: "L’IA, les livres et notre temps d’attention",
    englishTitle: "AI, Books, and Our Attention Span",
    levelBadge: "Stretch · B1+",
    readTimeLabel: "4 min",
    blurb:
      "When artificial intelligence can summarize a novel in three seconds, why does slow, unhurried reading matter more than ever?",
    chapters: [
      {
        title: "L’IA, les livres et notre temps d’attention",
        subtitle: "AI, Books, and Our Attention Span",
        paragraphs: [
          {
            text: "Aujourd’hui, il suffit de trois secondes à une intelligence artificielle pour résumer un roman de quatre cents pages en cinq points clairs. Sur le papier, cette prouesse semble remarquable : elle nous promet de gagner du temps, d’absorber davantage d’informations et de ne plus jamais manquer l’essentiel. Pourtant, devant un résumé parfait, quelque chose d’impalpable manque presque toujours.",
            english:
              "Today, it takes an artificial intelligence just three seconds to summarize a four-hundred-page novel into five neat bullet points. On paper, that feat looks remarkable: it promises to save us time, absorb more information, and never again miss the main point. Yet in front of a flawless summary, something intangible is almost always missing.",
          },
          {
            text: "Car nous ne lisons pas un livre uniquement pour en extraire des faits utiles, comme on presse une orange pour en garder le jus. La lecture lente façonne notre manière de penser par ses détours mêmes : une phrase qui résiste, une description qui nous rappelle une odeur d’enfance, un silence entre deux chapitres où l’imagination prend le relais.",
            english:
              "For we do not read a book merely to extract useful facts, like squeezing an orange for its juice. Slow reading shapes the way we think through its very detours: a sentence that resists us, a description that recalls a childhood scent, a quiet pause between two chapters where imagination takes over.",
          },
          {
            text: "Bien entendu, les outils d’IA ont toute leur place lorsqu’il s’agit d’éclairer un passage difficile, de traduire une expression rare ou d’explorer un sujet nouveau. Le piège commence seulement quand la vitesse devient notre unique boussole et que notre temps d’attention, fragmenté par les écrans, perd l’habitude de s’attarder.",
            english:
              "Of course, AI tools have a genuine place when it comes to illuminating a tricky passage, translating a rare idiom, or exploring an unfamiliar topic. The trap begins only when speed becomes our sole compass and our attention span, fragmented by screens, loses the habit of lingering.",
          },
          {
            text: "Dans un monde où les réponses arrivent instantanément, choisir d’ouvrir un livre papier ou de lire une page sans se presser devient presque un petit acte de liberté. L’IA peut certes nous indiquer le chemin le plus court, mais c’est en marchant lentement que nous découvrons vraiment le paysage.",
            english:
              "In a world where answers arrive instantaneously, choosing to open a paper book or read a page without rushing becomes almost a quiet act of freedom. AI can certainly point out the shortest route, yet it is by walking slowly that we truly discover the landscape.",
          },
        ],
        glossary: [
          { word: "une prouesse", meaning: "a feat, impressive achievement" },
          { word: "impalpable", meaning: "intangible, hard to pin down" },
          { word: "façonner", meaning: "to shape, mold" },
          { word: "prendre le relais", meaning: "to take over, pick up the baton" },
          { word: "une boussole", meaning: "a compass" },
          { word: "s’attarder", meaning: "to linger, dwell on something" },
        ],
      },
    ],
  },

  {
    id: "fr-short-cinema-quartier",
    language: "FR",
    format: "short",
    origin: "original",
    title: "Pourquoi les cinémas de quartier résistent",
    englishTitle: "Why Neighborhood Cinemas Endure",
    levelBadge: "Steady · B1",
    readTimeLabel: "3 min",
    blurb:
      "In the age of home streaming, how do France’s independent neighborhood cinemas keep drawing curious crowds week after week?",
    chapters: [
      {
        title: "Pourquoi les cinémas de quartier résistent",
        subtitle: "Why Neighborhood Cinemas Endure",
        paragraphs: [
          {
            text: "Alors que les plateformes de streaming permettent de regarder des milliers de films sans quitter son canapé, on aurait pu craindre la disparition des petits cinémas indépendants. En France pourtant, des centaines de salles de quartier continuent d’afficher complet plusieurs soirs par semaine, des grandes villes jusqu’aux petites communes rurales.",
            english:
              "Now that streaming platforms let anyone watch thousands of films without leaving the sofa, one might have feared the disappearance of small independent cinemas. In France, however, hundreds of neighborhood theaters continue to sell out several evenings a week, from major cities down to small rural towns.",
          },
          {
            text: "Ce succès tient d’abord à un modèle culturel original. Grâce au label « art et essai » et à un système de soutien financé par chaque billet vendu dans le pays, les petites salles peuvent prendre des risques. Elles diffusent des films étrangers en version originale, des documentaires ou des œuvres restaurées qu’un algorithme ne nous proposerait pas forcément.",
            english:
              "This resilience owes first to an unusual cultural model. Thanks to the 'art et essai' designation and a support system funded by every movie ticket sold nationwide, small theaters can afford to take risks. They screen foreign films in their original language, documentaries, and restored classics that an algorithm might never recommend to us.",
          },
          {
            text: "Mais le secret réside aussi dans la chaleur humaine de ces lieux. On y vient pour rencontrer un réalisateur après la projection, écouter un ciné-concert, ou simplement suivre les conseils du programmateur qui connaît bien son public. Contrairement au choix infini et parfois fatigant d’un catalogue en ligne, une programmation choisie à la main rassure et éveille la curiosité.",
            english:
              "Yet the secret also lies in the human warmth of these spaces. People come to meet a director after a screening, enjoy a live-scored silent film, or simply trust the recommendations of a programmer who knows their audience well. Unlike the endless and sometimes exhausting choices of an online catalog, a hand-curated lineup reassures viewers and sparks curiosity.",
          },
          {
            text: "Enfin, s’asseoir dans le noir loin de son téléphone offre un plaisir devenu rare : celui de vivre une émotion collective. Qu’il s’agisse d’un rire partagé ou d’un silence ému au générique final, le cinéma de quartier rappelle que la culture reste avant tout une histoire de rencontres.",
            english:
              "Finally, sitting in the dark away from one’s phone offers a pleasure that has grown rare: sharing a collective emotion. Whether it is a burst of shared laughter or a moved hush as the closing credits roll, the neighborhood cinema reminds us that culture remains, above all, a matter of human connection.",
          },
        ],
        glossary: [
          { word: "afficher complet", meaning: "to be sold out, full house" },
          { word: "en version originale", meaning: "in the original language (with subtitles)" },
          { word: "un réalisateur", meaning: "a film director" },
          { word: "la projection", meaning: "screening, showing of a film" },
          { word: "la programmation", meaning: "lineup, curated film schedule" },
          { word: "le générique final", meaning: "closing credits" },
        ],
      },
    ],
  },
];
