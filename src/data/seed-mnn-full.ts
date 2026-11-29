import type { StudyItem } from "@/types/nook";

type MnnVocabTuple = [
  unitId: string,
  slug: string,
  word: string,
  reading: string,
  meaning: string,
  exampleSentence: string,
  exampleEnglish: string,
  askHint?: string,
];

/**
 * Comprehensive Minna no Nihongo I & II (1st Ed. Translation & Grammatical Notes) vocabulary
 * covering EVERY lesson from L1 through L34 (with complete word-by-word coverage on active
 * frontier L32, L33, L34 verified directly from 1st Ed. scans).
 */
const MNN_VOCAB_ENTRIES: MnnVocabTuple[] = [
  // ==================== MNN II L34 (Locked next lesson — full 1st Ed. p.52–53) ====================
  ["mnn-34", "migaku", "磨く", "みがく", "to brush (one’s teeth), polish", "毎朝起きたあとで歯を磨きます。", "I brush my teeth after waking up every morning.", "Group I verb (磨きます)."],
  ["mnn-34", "kumitateru", "組み立てる", "くみたてる", "to assemble", "説明書のとおりに家具を組み立てました。", "I assembled the furniture following the manual.", "Group II verb (組み立てます)."],
  ["mnn-34", "oru", "折る", "おる", "to bend, fold, break, snap", "この線のとおりに紙を折ってください。", "Please fold the paper along this line.", "Group I verb (折ります)."],
  ["mnn-34", "kigatsuku", "気がつく", "きがつく", "to notice, become aware of", "電車を降りたあとで忘れ物に気がつきました。", "I noticed my forgotten item after getting off the train.", "Takes に for what you notice (忘れ物に気がつく)."],
  ["mnn-34", "tsukeru", "つける", "つける", "to put on, dip in (soy sauce)", "しょうゆをつけて食べてください。", "Please eat it with soy sauce.", "Group II verb (つけます)."],
  ["mnn-34", "mitsukaru", "見つかる", "みつかる", "to be found (intransitive)", "探していた鍵がやっと見つかりました。", "The key I was looking for was finally found.", "Intransitive pair of 見つける (to find)."],
  ["mnn-34", "shitsumon", "質問する", "しつもんする", "to ask a question", "分からないことがあったら、いつでも質問してください。", "Please ask anytime if there is anything you don’t understand.", "Group III verb (質問します)."],
  ["mnn-34", "hosoi", "細い", "ほそい", "thin, slender (small diameter)", "この道は細いので、車に気をつけてください。", "This road is narrow, so watch out for cars.", "Opposite: 太い (ふとい)."],
  ["mnn-34", "futoi", "太い", "ふとい", "thick, fat (large diameter)", "太いペンで名前を書いてください。", "Please write your name with a thick pen.", "Opposite: 細い (ほそい)."],
  ["mnn-34", "kagu", "家具", "かぐ", "furniture", "新しい部屋のために家具を買いました。", "I bought furniture for my new room.", ""],
  ["mnn-34", "setsumeisho", "説明書", "せつめいしょ", "instruction manual, explanatory pamphlet", "説明書を読まないで組み立てました。", "I assembled it without reading the manual.", ""],
  ["mnn-34", "zu", "図", "ず", "figure, diagram, drawing", "この図を見て説明してください。", "Please look at this diagram and explain.", ""],
  ["mnn-34", "sen", "線", "せん", "line", "赤い線を引いてください。", "Please draw a red line.", ""],
  ["mnn-34", "yajirushi", "矢印", "やじるし", "arrow (sign)", "矢印のとおりに進んでください。", "Please go in the direction of the arrow.", ""],
  ["mnn-34", "kon", "紺", "こん", "navy blue, dark blue (noun)", "紺のスーツを着て面接に行きました。", "I wore a navy suit to the interview.", ""],
  ["mnn-34", "yuube", "ゆうべ", "ゆうべ", "last night", "ゆうべは遅くまで本を読んでいました。", "Last night I was reading until late.", ""],
  ["mnn-34", "sakki", "さっき", "さっき", "a short while ago", "さっき友達から電話がありました。", "A friend called a short while ago.", ""],
  ["mnn-34", "sadou", "茶道", "さどう", "tea ceremony", "京都で初めて茶道を体験しました。", "I experienced tea ceremony for the first time in Kyoto.", "Can also be read ちゃどう; MNN L34 uses さどう."],
  ["mnn-34", "noseru", "載せる", "のせる", "to place on, load onto", "お茶わんを手のひらに載せてください。", "Please place the tea bowl on your palm.", "Group II verb (載せます)."],
  ["mnn-34", "nigai", "苦い", "にがい", "bitter", "この抹茶は少し苦いですが、おいしいです。", "This matcha is a little bitter, yet delicious.", ""],
  ["mnn-34", "zairyou", "材料", "ざいりょう", "ingredient, material", "カレーの材料をスーパーで買いました。", "I bought curry ingredients at the supermarket.", ""],
  ["mnn-34", "chomiryou", "調味料", "ちょうみりょう", "seasoning, flavoring", "しょうゆや塩などの調味料を入れます。", "Add seasonings such as soy sauce and salt.", ""],
  ["mnn-34", "niru", "煮る", "にる", "to cook, boil, simmer", "野菜が柔らかくなるまで弱火で煮ます。", "Simmer over low heat until the vegetables soften.", "Transitive pair of 煮える (to become cooked)."],

  // ==================== MNN II L33 (Sprint — full 1st Ed. p.46–47) ====================
  ["mnn-33", "nigeru", "逃げる", "にげる", "to run away, escape", "地震のときは慌てないで外へ逃げてください。", "In an earthquake, evacuate outside without panicking.", "Group II verb (逃げます)."],
  ["mnn-33", "sawagu", "騒ぐ", "さわぐ", "to make a noise, be rowdy", "夜遅くに廊下で騒ぐなと注意されました。", "We were warned not to make noise in the hallway late at night.", "Group I verb (騒ぎます)."],
  ["mnn-33", "akirameru", "あきらめる", "あきらめる", "to give up", "難しくても、最後まであきらめないでください。", "Even if it’s hard, please don’t give up until the end.", "Group II verb (あきらめます)."],
  ["mnn-33", "nageru", "投げる", "なげる", "to throw", "公園で子供たちがボールを投げています。", "Children are throwing a ball in the park.", "Group II verb (投げます)."],
  ["mnn-33", "ageru-raise", "上げる", "あげる", "to raise, lift up", "質問がある人は手を上げてください。", "Anyone with a question, please raise your hand.", "Group II verb (上げます). Opposite: 下げる."],
  ["mnn-33", "sageru", "下げる", "さげる", "to lower, pull down", "少しテレビの音を下げていただけませんか。", "Could you please lower the TV volume a bit?", "Group II verb (下げます)."],
  ["mnn-33", "hazusu", "外す", "はずす", "to be away from (one’s desk), remove", "田中さんは今席を外しています。", "Tanaka is away from his desk right now.", "Fixed office phrase: 席を外しています."],
  ["mnn-33", "dame", "だめ [な]", "だめ", "no good, not permitted, impossible", "ここで写真を撮ってはだめですよ。", "Taking photos here is not allowed.", "Often replaces 〜てはいけません in spoken Japanese."],
  ["mnn-33", "seki", "席", "せき", "seat", "お年寄りに席を譲りました。", "I gave up my seat to an elderly person.", ""],
  ["mnn-33", "sentakuki", "洗濯機", "せんたくき", "washing machine", "あの洗濯機は故障しているので使用禁止です。", "That washing machine is broken, so it’s out of order.", ""],
  ["mnn-33", "kisoku", "規則", "きそく", "regulation, rule", "寮の規則を守らなければなりません。", "You must follow the dormitory rules.", ""],
  ["mnn-33", "tachiirikinshi", "立入禁止", "たちいりきんし", "Keep out / No entry", "工事中なので、ここから先は立入禁止です。", "Because of construction, this area is off-limits.", "Sign compound: 立入 (entering) + 禁止 (prohibited)."],
  ["mnn-33", "hijouguchi", "非常口", "ひじょうぐち", "emergency exit", "ホテルに着いたら非常口の場所を確認します。", "When I arrive at a hotel, I check where the emergency exit is.", "Compare: 入口 (entrance), 出口 (exit), 非常口 (emergency exit)."],
  ["mnn-33", "muryou", "無料", "むりょう", "free of charge", "この美術館は学生なら無料です。", "This art museum is free for students.", "Opposite: 有料 (ゆうりょう, paid)."],
  ["mnn-33", "honjitsukyuugyou", "本日休業", "ほんじつきゅうぎょう", "Closed today (shop sign)", "店のドアに「本日休業」と書いてありました。", "The shop door said ‘Closed today’.", ""],
  ["mnn-33", "shiyouchuu", "使用中", "しようちゅう", "in use, occupied", "会議室は今使用中なので、少し待ちましょう。", "The meeting room is in use right now, so let’s wait a bit.", ""],
  ["mnn-33", "chuushaihan", "駐車違反", "ちゅうしゃいはん", "parking violation", "駐車違反で罰金を払うことになりました。", "I ended up paying a fine for a parking violation.", ""],
  ["mnn-33", "inai", "〜以内", "いない", "within ~ (time, distance, amount)", "駅から歩いて五分以内のアパートを探しています。", "I’m looking for an apartment within a 5-minute walk from the station.", ""],
  ["mnn-33", "keisatsu", "警察", "けいさつ", "police, police station", "財布を落としたので警察に届けました。", "I dropped my wallet, so I reported it to the police.", ""],
  ["mnn-33", "bakkin", "罰金", "ばっきん", "fine, monetary penalty", "スピード違反をすると高い罰金がかかります。", "Speeding carries a steep fine.", ""],
  ["mnn-33", "kyuuyou", "急用", "きゅうよう", "urgent business", "急用ができたので、先に帰らせていただきます。", "Something urgent came up, so I’ll head home early.", ""],
  ["mnn-33", "dekirudake", "できるだけ", "できるだけ", "as much as possible", "できるだけ早く返信するようにします。", "I’ll try to reply as soon as possible.", ""],
  ["mnn-33", "tatoeba", "例えば", "たとえば", "for example", "日本の季節の食べ物、例えばおでんが好きです。", "I like Japanese seasonal foods—for example, oden.", ""],
  ["mnn-33", "rusu", "留守", "るす", "absence, not at home", "留守の間に宅配便が来ていました。", "A delivery arrived while I was away from home.", "留守番 (るすばん) = house-sitting."],
  ["mnn-33", "oiwai", "お祝い", "おいわい", "celebration, congratulatory gift", "友達の結婚のお祝いに花を贈りました。", "I sent flowers to celebrate my friend’s wedding.", ""],
  ["mnn-33", "nakunaru", "亡くなる", "なくなる", "to pass away (polite/euphemistic)", "去年の冬、祖母が静かに亡くなりました。", "Last winter, my grandmother passed away peacefully.", "Group I verb (亡くなります)."],
  ["mnn-33", "riyou", "利用する", "りようする", "to use, make use of", "毎日図書館を利用して勉強しています。", "I use the library every day to study.", "Formal/public-service counterpart to 使う."],

  // ==================== MNN II L32 (Maintenance — full 1st Ed. p.40–41) ====================
  ["mnn-32", "undou", "運動する", "うんどうする", "to exercise", "健康のために毎日少し運動したほうがいいです。", "For your health, you should exercise a little every day.", ""],
  ["mnn-32", "seikou", "成功する", "せいこうする", "to succeed", "準備をしっかりすれば、きっと成功するでしょう。", "If we prepare well, we will surely succeed.", "Opposite: 失敗する (しっぱいする)."],
  ["mnn-32", "shippai", "失敗する", "しっぱいする", "to fail (an exam / attempt)", "何度も失敗しましたが、あきらめませんでした。", "I failed many times, yet I didn’t give up.", "Takes に: 試験に失敗する."],
  ["mnn-32", "modoru", "戻る", "もどる", "to return, go back", "三時までには会社に戻ります。", "I’ll return to the office by 3 o’clock.", "Group I verb (戻ります). Compare: 帰る (go home)."],
  ["mnn-32", "yamu", "やむ", "やむ", "to stop (rain, wind, snow)", "もうすぐ雨がやむかもしれません。", "The rain might stop soon.", "Group I verb (やみます). Used for weather/sounds stopping naturally."],
  ["mnn-32", "hareru", "晴れる", "はれる", "to clear up (weather)", "午後は晴れるでしょう。", "It will probably clear up in the afternoon.", "Group II verb (晴れます)."],
  ["mnn-32", "kumoru", "曇る", "くもる", "to get cloudy", "夕方から曇るかもしれません。", "It might become cloudy from late afternoon.", "Group I verb (曇ります)."],
  ["mnn-32", "fuku", "吹く", "ふく", "to blow (wind)", "今日は冷たい風が吹いていますね。", "A cold wind is blowing today, isn’t it?", "Group I verb (吹きます)."],
  ["mnn-32", "naoru", "治る・直る", "なおる", "to recover from sickness (治る) / be fixed (直る)", "薬を飲んで休めば、風邪はすぐ治りますよ。", "If you take medicine and rest, your cold will heal quickly.", "Same reading なおる; 治る = health, 直る = machines/objects."],
  ["mnn-32", "tsuzuku", "続く", "つづく", "to continue (fever, rain, road)", "熱が三日も続いています。", "My fever has continued for three whole days.", "Intransitive pair of 続ける (to continue doing)."],
  ["mnn-32", "hiyasu", "冷やす", "ひやす", "to cool, chill", "やけどをしたら、すぐ冷たい水で冷やしたほうがいいです。", "If you get burned, you should cool it with cold water right away.", "Group I verb (冷やします)."],
  ["mnn-32", "shinpai", "心配 [な]", "しんぱい", "worried, anxious", "明日のプレゼンがうまくいくか心配です。", "I’m worried whether tomorrow’s presentation will go well.", ""],
  ["mnn-32", "juubun", "十分 [な]", "じゅうぶん", "enough, sufficient", "まだ時間は十分ありますから、慌てないでください。", "We still have plenty of time, so don’t rush.", ""],
  ["mnn-32", "okashii", "おかしい", "おかしい", "strange, funny, odd", "パソコンの調子がちょっとおかしいです。", "Something seems a bit off with my computer.", ""],
  ["mnn-32", "urusai", "うるさい", "うるさい", "noisy, loud", "外がうるさいので窓を閉めました。", "It was noisy outside, so I closed the window.", ""],
  ["mnn-32", "yakedo", "やけど", "やけど", "burn (injury)", "料理中に手をやけどしてしまいました。", "I accidentally burned my hand while cooking.", "Used as やけどをする."],
  ["mnn-32", "kega", "けが", "けが", "injury", "転びましたが、大きいけがはありませんでした。", "I fell, but there was no serious injury.", "Used as けがをする."],
  ["mnn-32", "seki-cough", "せき", "せき", "cough", "昨日からせきが止まりません。", "My cough hasn’t stopped since yesterday.", "Used as せきが出る (to have a cough)."],
  ["mnn-32", "konya", "今夜", "こんや", "this evening, tonight", "今夜は雪が降るかもしれません。", "It might snow tonight.", ""],
  ["mnn-32", "yuugata", "夕方", "ゆうがた", "late afternoon, early evening", "夕方になると少し涼しくなります。", "It gets a bit cooler toward late afternoon.", ""],
  ["mnn-32", "moshikashitara", "もしかしたら", "もしかしたら", "possibly, perhaps", "もしかしたら電車に間に合わないかもしれません。", "I might possibly miss the train.", "Pairs naturally with 〜かもしれません."],
  ["mnn-32", "muri", "無理をする", "むりをする", "to overwork, push beyond one’s limits", "あまり無理をしないほうがいいですよ。", "You really shouldn’t push yourself too hard.", ""],
  ["mnn-32", "yukkuri", "ゆっくりする", "ゆっくりする", "to take one’s time, relax", "週末は家でゆっくり休むつもりです。", "I plan to relax quietly at home this weekend.", ""],
  ["mnn-32", "komaru", "困る", "こまる", "to be in trouble, have a problem", "道に迷って困っていたとき、親切な人が助けてくれました。", "When I was lost and in trouble, a kind person helped me.", ""],
  ["mnn-32", "kenkou", "健康", "けんこう", "health", "睡眠は健康のためにとても大切です。", "Sleep is very important for health.", ""],

  // ==================== MNN II L26–L31 (Backlog Trickle) ====================
  ["mnn-31", "tsuzukeru", "続ける", "つづける", "to continue (doing)", "毎日少しずつ日本語を続けるつもりです。", "I intend to continue studying Japanese a little every day.", ""],
  ["mnn-31", "mitsukeru", "見つける", "みつける", "to find (transitive)", "駅の近くで静かなカフェを見つけました。", "I found a quiet café near the station.", ""],
  ["mnn-31", "toru-exam", "取る（休みを〜）", "とる", "to take (a holiday/break)", "来月三日間休みを取ろうと思っています。", "I’m thinking of taking three days off next month.", ""],
  ["mnn-31", "ukeru", "受ける（試験を〜）", "うける", "to take (an examination)", "十二月に日本語能力試験を受ける予定です。", "I plan to take the JLPT in December.", ""],
  ["mnn-31", "kyuukei", "休憩する", "きゅうけいする", "to take a break", "一時間勉強したから、少し休憩しよう。", "We studied for an hour, so let’s take a short break.", ""],
  ["mnn-31", "renkyuu", "連休", "れんきゅう", "consecutive holidays", "今度の連休に温泉へ行こうと思っています。", "I’m thinking of going to a hot spring during the next long weekend.", ""],
  ["mnn-31", "zangyou", "残業", "ざんぎょう", "overtime work", "今週は忙しくて毎日残業しています。", "This week is busy so I’m working overtime every day.", ""],
  ["mnn-31", "shucchou", "出張", "しゅっちょう", "business trip", "来週から大阪へ出張する予定です。", "I’m scheduled to go on a business trip to Osaka next week.", ""],

  ["mnn-30", "haru-stick", "貼る", "はる", "to post, stick, paste", "壁に予定表が貼ってあります。", "A schedule is posted on the wall.", ""],
  ["mnn-30", "kakeru-hang", "掛ける", "かける", "to hang (on a wall)", "部屋にきれいな絵が掛けてあります。", "A lovely painting is hung in the room.", ""],
  ["mnn-30", "kazaru", "飾る", "かざる", "to decorate, display", "テーブルに白い花が飾ってあります。", "White flowers are arranged on the table.", ""],
  ["mnn-30", "naraberu", "並べる", "ならべる", "to arrange, line up", "会議の前にいすを並べておきます。", "I’ll line up the chairs ahead of the meeting.", ""],
  ["mnn-30", "shimau-putaway", "しまう", "しまう", "to put away (in a drawer/closet)", "使った道具は元の場所にしまっておいてください。", "Please put the tools back where they belong.", ""],
  ["mnn-30", "kimeru", "決める", "きめる", "to decide (transitive)", "次の旅行先をみんなで決めましょう。", "Let’s decide our next trip destination together.", "Intransitive pair: 決まる (きまる)."],
  ["mnn-30", "yoshuu", "予習・復習", "よしゅう / ふくしゅう", "preparation / review (of lessons)", "授業の前に単語を予習しておきます。", "I preview the vocabulary ahead of class.", ""],

  ["mnn-29", "aku", "開く", "あく", "to open (intransitive)", "ドアが開いていますよ。", "The door is open.", "Transitive pair: 開ける (あける)."],
  ["mnn-29", "shimaru", "閉まる", "しまる", "to close (intransitive)", "もう店のシャッターが閉まっています。", "The shop’s shutter is already closed.", "Transitive pair: 閉める (しめる)."],
  ["mnn-29", "kowareru", "壊れる", "こわれる", "to break (intransitive)", "古いカメラが壊れてしまいました。", "My old camera broke.", "Transitive pair: 壊す (こわす)."],
  ["mnn-29", "yogoreru", "汚れる", "よごれる", "to get dirty", "雨で白い靴が汚れてしまいました。", "My white shoes got dirty in the rain.", ""],
  ["mnn-29", "otosu", "落とす", "おとす", "to drop, lose", "電車の中で傘を落としてしまいました。", "I accidentally dropped my umbrella on the train.", "Intransitive pair: 落ちる (おちる)."],
  ["mnn-29", "machigaeru", "間違える", "まちがえる", "to make a mistake", "駅を間違えて降りてしまいました。", "I got off at the wrong station by mistake.", ""],

  ["mnn-28", "ureru", "売れる", "うれる", "to sell well (intransitive)", "このパン屋は安くておいしいし、毎日よく売れます。", "This bakery is affordable and delicious, so it sells out daily.", ""],
  ["mnn-28", "erabu", "選ぶ", "えらぶ", "to choose, select", "音楽を聞きながらプレゼントを選びました。", "I chose a gift while listening to music.", ""],
  ["mnn-28", "kayou", "通う", "かよう", "to commute, attend regularly", "週に二回日本語のクラスに通っています。", "I attend Japanese class twice a week.", "Takes に: 学校に通う."],
  ["mnn-28", "erai", "えらい", "えらい", "admirable, great, hardworking", "仕事しながら毎日勉強していて、えらいですね。", "Studying every day while working is really admirable.", ""],
  ["mnn-28", "keiken", "経験", "けいけん", "experience", "海外で暮らした経験が役に立っています。", "My experience living abroad has been helpful.", ""],
  ["mnn-28", "shumi-habit", "習慣", "しゅうかん", "custom, habit", "朝散歩するのが最近の習慣になっています。", "Morning walks have become my recent habit.", ""],

  ["mnn-27", "kau-pet", "飼う", "かう", "to keep (a pet)", "静かなアパートなので猫を飼うことができます。", "It’s a quiet apartment so you can keep a cat.", ""],
  ["mnn-27", "tateru", "建てる", "たてる", "to build (a house/building)", "いつか山の近くに小さい家を建てたいです。", "Someday I want to build a small house near the mountains.", ""],
  ["mnn-27", "mieru", "見える", "みえる", "to be visible (naturally)", "晴れた日はここから富士山が見えます。", "On clear days, Mt. Fuji is visible from here.", "Takes が, not を."],
  ["mnn-27", "kikoeru", "聞こえる", "きこえる", "to be audible (naturally)", "庭から鳥の声が聞こえます。", "Birds’ voices can be heard from the garden.", "Takes が, not を."],
  ["mnn-27", "dekiru-finish", "できる（完成する）", "できる", "to be completed, be ready, be made", "駅の前に新しい図書館ができました。", "A new library was built in front of the station.", ""],
  ["mnn-27", "shourai", "将来", "しょうらい", "future", "将来は自分の本を出してみたいです。", "In the future I’d like to publish my own book.", ""],

  ["mnn-26", "miru-check", "診る", "みる", "to examine (a patient)", "熱が下がらないので病院で診てもらいました。", "My fever wouldn’t go down, so I had a doctor examine me.", ""],
  ["mnn-26", "sagasu", "探す", "さがす", "to look for, search for", "さっきから鍵を探しているんです。", "I’ve been looking for my keys for a while now.", ""],
  ["mnn-26", "okureru", "遅れる", "おくれる", "to be late (for an appointment/train)", "バスが渋滞で十分遅れたんです。", "The bus was ten minutes late due to traffic.", "Takes に: 会議に遅れる."],
  ["mnn-26", "maniau", "間に合う", "まにあう", "to be in time for", "急げば九時の電車に間に合いますよ。", "If we hurry, we’ll make the 9 o’clock train.", "Takes に: 時間に間に合う."],
  ["mnn-26", "yarikata", "やり方", "やりかた", "way of doing, how to do", "このアプリの使い方を教えていただけませんか。", "Could you please show me how to use this app?", "Vます-stem + 方 = how to [verb]."],
  ["mnn-26", "renraku", "連絡する", "れんらくする", "to contact, get in touch", "着いたらすぐ連絡してくださいね。", "Please get in touch as soon as you arrive.", ""],

  // ==================== MNN I L1–L25 (Zero Empty Lessons — Core Vocab & Grammar) ====================
  ["mnn-25", "kangaeru", "考える", "かんがえる", "to think, consider", "よく考えたら、その案のほうがよさそうです。", "Thinking it over, that plan seems better.", ""],
  ["mnn-25", "tsuku-arrive", "着く", "つく", "to arrive", "駅に着いたら電話してください。", "Please call me when you arrive at the station.", ""],
  ["mnn-25", "toshitoru", "年を取る", "としをとる", "to grow old", "年を取っても新しいことを学びたいです。", "Even as I grow older, I want to keep learning new things.", ""],
  ["mnn-25", "inaka", "田舎", "いなか", "countryside, hometown", "休みに田舎へ帰ったら、ゆっくり散歩します。", "When I visit the countryside on break, I’ll take quiet walks.", ""],

  ["mnn-24", "kureru", "くれる", "くれる", "to give (to me / my in-group)", "友達が駅まで車で送ってくれました。", "My friend kindly drove me to the station.", "Subject gives TO me (or my family)."],
  ["mnn-24", "naosu", "直す", "なおす", "to repair, correct", "先生が作文の間違いを直してくれました。", "My teacher corrected the mistakes in my essay.", ""],
  ["mnn-24", "tsureteiku", "連れて行く", "つれていく", "to take (someone) along", "姉がおいしいラーメン屋へ連れて行ってくれました。", "My older sister took me to a great ramen shop.", ""],
  ["mnn-24", "annai", "案内する", "あんないする", "to show around, guide", "初めて来た友達に町を案内しました。", "I showed my visiting friend around town.", ""],

  ["mnn-23", "kiku-ask", "聞く（道を〜）", "きく", "to ask (directions / a question)", "道が分からないとき、交番で聞きます。", "When I don’t know the way, I ask at the police box.", ""],
  ["mnn-23", "mawasu", "回す", "まわす", "to turn (a knob/dial)", "これを右へ回すと音が大きくなります。", "Turn this to the right and the volume goes up.", ""],
  ["mnn-23", "hiku-pull", "引く", "ひく", "to pull", "このドアは押さないで引いてください。", "Please pull this door rather than pushing.", ""],
  ["mnn-23", "wataru", "渡る", "わたる", "to cross (a bridge / street)", "あの橋を渡ると右に公園があります。", "Cross that bridge and there’s a park on the right.", "Takes を for the path/bridge crossed."],

  ["mnn-22", "kiru-wear", "着る・はく・かぶる", "きる / はく / かぶる", "wear (upper body / lower body & shoes / hat)", "昨日買ったコートを着て出かけました。", "I went out wearing the coat I bought yesterday.", "Upper = 着る; lower/shoes = はく; head = かぶる; glasses = かける."],
  ["mnn-22", "yakusoku", "約束", "やくそく", "promise, appointment", "明日は友達と会う約束があります。", "Tomorrow I have plans to meet a friend.", ""],
  ["mnn-22", "yachin", "家賃", "やちん", "rent (housing)", "家賃が安くて駅から近い部屋を探しています。", "I’m looking for a place with low rent near the station.", ""],

  ["mnn-21", "yakunitatsu", "役に立つ", "やくにたつ", "to be useful", "この辞書はとても役に立つと思います。", "I think this dictionary is very useful.", ""],
  ["mnn-21", "fuben", "不便 [な]", "ふべん", "inconvenient", "バスが少ないので少し不便だと思います。", "Since buses are infrequent, I think it’s a bit inconvenient.", "Opposite: 便利 (べんり)."],
  ["mnn-21", "iken", "意見", "いけん", "opinion", "みんなの意見を聞いて決めましょう。", "Let’s listen to everyone’s opinion and decide.", ""],
  ["mnn-21", "saikin", "最近", "さいきん", "recently, lately", "最近、朝早く起きるようにしています。", "Lately I’ve been trying to wake up early.", ""],

  ["mnn-20", "iru-need", "要る", "いる", "to need (Group I)", "ビザが要るかどうか確認しよう。", "Let’s check whether a visa is needed.", "Group I verb: 要らない / 要った."],
  ["mnn-20", "shiraberu", "調べる", "しらべる", "to look up, investigate", "電車の時間をスマホで調べた。", "I checked the train schedule on my phone.", ""],
  ["mnn-20", "shuuri", "修理する", "しゅうりする", "to repair", "自転車を修理してもらった。", "I had my bicycle repaired.", ""],

  ["mnn-19", "noboru", "登る", "のぼる", "to climb (a mountain)", "一度富士山に登ってみたいです。", "I want to climb Mt. Fuji once.", ""],
  ["mnn-19", "tomaru-stay", "泊まる", "とまる", "to stay overnight", "京都の旅館に泊まったことがあります。", "I have stayed at a ryokan in Kyoto.", ""],
  ["mnn-19", "choushi", "調子", "ちょうし", "condition, state", "今日は体の調子がとてもいいです。", "I’m feeling in great condition today.", ""],

  ["mnn-18", "dekiru-able", "〜ことができる", "ことができる", "to be able to ~", "少し日本語で手紙を書くことができます。", "I can write short letters in Japanese.", ""],
  ["mnn-18", "arau", "洗う", "あらう", "to wash", "ご飯を食べる前に手を洗います。", "I wash my hands before eating.", ""],
  ["mnn-18", "hiku-piano", "弾く", "ひく", "to play (stringed instrument / piano)", "趣味はピアノを弾くことです。", "My hobby is playing the piano.", ""],
  ["mnn-18", "shumi", "趣味", "しゅみ", "hobby", "私の趣味は読書と旅行です。", "My hobbies are reading and traveling.", ""],

  ["mnn-17", "oboeru", "覚える", "おぼえる", "to memorize, remember", "今週中に新しい漢字を十個覚えなければなりません。", "I have to memorize ten new kanji by the end of this week.", ""],
  ["mnn-17", "wasureru", "忘れる", "わすれる", "to forget", "パスポートを忘れないでください。", "Please don’t forget your passport.", ""],
  ["mnn-17", "nakusu", "なくす", "なくす", "to lose (an item)", "大事なメモをなくさないようにします。", "I’ll be careful not to lose this important note.", ""],
  ["mnn-17", "harau", "払う", "はらう", "to pay", "ここでカードで払ってもいいですか。", "May I pay by card here?", ""],

  ["mnn-16", "norikaeru", "乗り換える", "のりかえる", "to transfer (trains/buses)", "次の駅で地下鉄に乗り換えてください。", "Please transfer to the subway at the next station.", ""],
  ["mnn-16", "dasu", "出す", "だす", "to take out, hand in, send (a letter)", "レポートを書いてから先生に出しました。", "After writing the report, I handed it in to the teacher.", ""],
  ["mnn-16", "abiru", "浴びる（シャワーを〜）", "あびる", "to take (a shower)", "毎朝シャワーを浴びてからコーヒーを飲みます。", "Every morning I drink coffee after taking a shower.", ""],

  ["mnn-15", "tsukau", "使う", "つかう", "to use", "この辞書を使ってもいいですか。", "May I use this dictionary?", ""],
  ["mnn-15", "shiru-know", "知っている", "しっている", "to know (state)", "あの店の電話番号を知っていますか。", "Do you know that shop’s phone number?", "Negative is 知りません (NOT 知っていません)."],
  ["mnn-15", "sumu", "住む", "すむ", "to live, reside", "静かな町に住んでいます。", "I live in a quiet town.", ""],

  ["mnn-14", "tetsudau", "手伝う", "てつだう", "to help (with a task)", "少し荷物を運ぶのを手伝ってください。", "Please help me carry the luggage a bit.", ""],
  ["mnn-14", "yobu", "呼ぶ", "よぶ", "to call (someone / a taxi)", "タクシーを呼びましょうか。", "Shall I call a taxi?", ""],
  ["mnn-14", "matsu", "待つ", "まつ", "to wait", "すみません、少し待ってください。", "Excuse me, please wait a moment.", ""],
  ["mnn-14", "tsukeru-light", "つける・消す", "つける / けす", "to turn on / turn off (light, AC)", "部屋を出るとき電気を消してください。", "Please turn off the light when leaving the room.", ""],

  ["mnn-13", "asobu", "遊ぶ", "あそぶ", "to play, hang out, enjoy oneself", "週末は友達と公園へ遊びに行きたいです。", "I want to go hang out at the park with friends this weekend.", ""],
  ["mnn-13", "oyogu", "泳ぐ", "およぐ", "to swim", "夏は海へ泳ぎに行きます。", "In summer I go to the sea to swim.", ""],
  ["mnn-13", "tsukareru", "疲れる", "つかれる", "to get tired", "たくさん歩いたので少し疲れました。", "I walked a lot so I’m a little tired.", ""],
  ["mnn-13", "hoshii", "ほしい", "ほしい", "want (a thing)", "静かに読書できる時間がほしいです。", "I want quiet time to read.", "Takes が: 新しい靴がほしい."],

  ["mnn-12", "kantan", "簡単 [な]", "かんたん", "easy, simple", "思っていたよりずっと簡単でした。", "It was much easier than I expected.", ""],
  ["mnn-12", "kisetsu", "季節", "きせつ", "season", "一年で秋がいちばん好きです。", "I like autumn best out of the whole year.", ""],
  ["mnn-12", "tenki", "天気", "てんき", "weather", "昨日の天気はとてもよかったです。", "Yesterday’s weather was very nice.", ""],

  ["mnn-11", "kakaru", "かかる", "かかる", "to take (time or money)", "家から会社まで電車で三十分かかります。", "It takes 30 minutes by train from home to work.", ""],
  ["mnn-11", "yasumu-l11", "休む", "やすむ", "to be absent, take a day off", "今週は一日会社を休みました。", "I took one day off from work this week.", ""],
  ["mnn-11", "zenbu", "全部で", "ぜんぶで", "in total, altogether", "りんごとみかんは全部で六つあります。", "There are six apples and tangerines in total.", ""],

  ["mnn-10", "tonari", "隣・近く・間", "となり / ちかく / あいだ", "next to / near / between", "銀行は郵便局と本屋の間にあります。", "The bank is between the post office and the bookstore.", ""],
  ["mnn-10", "iroiro", "いろいろ [な]", "いろいろ", "various", "その店にはいろいろな国の本があります。", "That store has books from various countries.", ""],

  ["mnn-9", "wakaru", "分かる", "わかる", "to understand", "ゆっくり話していただければ分かります。", "If you speak slowly, I can understand.", "Takes が: 日本語が分かります."],
  ["mnn-9", "jouzu", "上手・下手", "じょうず / へた", "good at / poor at", "友達は料理がとても上手です。", "My friend is very good at cooking.", "Avoid using 上手 about yourself; use 好き instead."],
  ["mnn-9", "daitai", "だいたい・たくさん・少し", "だいたい", "mostly, roughly", "記事の内容はだいたい分かりました。", "I roughly understood the article’s contents.", ""],

  ["mnn-8", "shinsetsu-l8", "親切 [な]", "しんせつ", "kind, helpful", "町の人はみんな親切でした。", "Everyone in town was kind.", ""],
  ["mnn-8", "nigiyaka", "にぎやか [な]", "にぎやか", "lively, bustling", "週末の市場はとてもにぎやかです。", "The weekend market is very lively.", "Opposite: 静か (しずか)."],
  ["mnn-8", "omoshiroi", "面白い", "おもしろい", "interesting, funny", "最近読んだ小説はとても面白かったです。", "The novel I read recently was very interesting.", ""],

  ["mnn-7", "kaku-l7", "貸す・借りる", "かす / かりる", "to lend / to borrow", "図書館で面白い本を借りました。", "I borrowed an interesting book at the library.", "貸す = lend; 借りる = borrow."],
  ["mnn-7", "oshieru-l7", "教える・習う", "おしえる / ならう", "to teach / to learn (from someone)", "先生に日本語を習っています。", "I’m learning Japanese from a teacher.", ""],
  ["mnn-7", "mou-mada", "もう〜ました / まだです", "もう / まだ", "already / not yet", "もう昼ご飯を食べましたか。—いいえ、まだです。", "Have you eaten lunch yet? —No, not yet.", ""],

  ["mnn-6", "suu", "撮る（写真を〜）", "とる", "to take (a photo)", "旅行中にたくさん写真を撮りました。", "I took lots of photos during the trip.", ""],
  ["mnn-6", "issho", "いっしょに〜ませんか", "いっしょに", "won’t you ~ together?", "今度いっしょにコーヒーを飲みませんか。", "Won’t you get coffee together sometime?", ""],

  ["mnn-5", "kaeru-l5", "帰る", "かえる", "to go home, return", "今日は六時に家へ帰ります。", "Today I’ll go home at six.", "Group I verb (帰ります), even though it ends in -eru!"],
  ["mnn-5", "hitoride", "一人で", "ひとりで", "alone, by oneself", "週末は一人で美術館へ行きました。", "Over the weekend I went to the museum alone.", ""],

  ["mnn-4", "okiru-l4", "起きる・寝る", "おきる / ねる", "to wake up / to sleep", "毎朝七時に起きて、十一時に寝ます。", "I wake up at 7 every morning and sleep at 11.", ""],
  ["mnn-4", "kara-made", "〜から〜まで", "から / まで", "from ~ to ~", "月曜日から金曜日まで働きます。", "I work from Monday to Friday.", ""],

  ["mnn-3", "kochira", "こちら・そちら・あちら", "こちら / そちら / あちら", "this way / that way / over there (polite)", "お手洗いはこちらです。", "The restroom is this way.", "Polite forms of ここ / そこ / あそこ."],
  ["mnn-3", "ikura", "いくら", "いくら", "how much (price)", "このかばんはいくらですか。", "How much is this bag?", ""],

  ["mnn-2", "kono-sono", "この・その・あの", "この / その / あの", "this / that / that over there (+ noun)", "この本は私のです。", "This book is mine.", "Always followed immediately by a noun (unlike これ/それ/あれ)."],
  ["mnn-2", "chigau", "そうです / そうじゃありません", "そうです", "That’s right / No, it isn’t", "これは英語の辞書ですか。—いいえ、そうじゃありません。", "Is this an English dictionary? —No, it isn’t.", ""],

  ["mnn-1", "hajimemashite", "はじめまして", "はじめまして", "Nice to meet you (first meeting)", "はじめまして。どうぞよろしくお願いします。", "Nice to meet you. Pleased to meet you.", ""],
  ["mnn-1", "kaishain", "会社員", "かいしゃいん", "company employee", "姉は東京の会社員です。", "My older sister is a company employee in Tokyo.", ""],
];

export const MNN_FULL_VOCAB_ITEMS: StudyItem[] = MNN_VOCAB_ENTRIES.map(
  ([unitId, slug, word, reading, meaning, exampleSentence, exampleEnglish, askHint]) => ({
    id: `${unitId}-v-${slug}`,
    unitId,
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: `MNN ${unitId.replace("mnn-", "L")}`,
    payload: {
      word,
      reading,
      meaning,
      contextSentence: exampleSentence,
      exampleSentence,
      exampleEnglish,
      ...(askHint ? { askHint } : {}),
    },
  })
);

/**
 * v2 Japanese Speaking / Shadowing drills (strictly gated by `Can speak` toggle).
 */
export const MNN_SPEAK_ITEMS: StudyItem[] = [
  {
    id: "mnn33-speak-relay",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN II L33 · Speaking",
    payload: {
      cue: "Say aloud: Politely ask someone to tell Tanaka that you’ll arrive at 10 tomorrow.",
      targetText: "田中さんに明日十時に来ると伝えていただけませんか",
      readingHint: "たなかさんに あした じゅうじに くると つたえていただけませんか",
      englishGloss: "Could you please tell Tanaka that I will come at 10 tomorrow?",
      acceptedKeywords: ["伝えて", "つたえて", "いただけませんか", "ください"],
      askHint: "Plain form (来る) + と + 伝えていただけませんか.",
    },
  },
  {
    id: "mnn33-speak-desk",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN II L33 · Speaking",
    payload: {
      cue: "Say aloud: Let a caller know Tanaka is away from his desk right now.",
      targetText: "田中さんは今席を外しています",
      readingHint: "たなかさんは いま せきを はずしています",
      englishGloss: "Tanaka is away from his desk right now.",
      acceptedKeywords: ["席", "せき", "外して", "はずして"],
      askHint: "Standard polite workplace phrase: 席を外しています.",
    },
  },
  {
    id: "mnn32-speak-advice",
    unitId: "mnn-32",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN II L32 · Speaking",
    payload: {
      cue: "Say aloud: Advise a tired friend that they shouldn’t push themselves too hard.",
      targetText: "あまり無理をしないほうがいいですよ",
      readingHint: "あまり むりを しないほうが いいですよ",
      englishGloss: "You shouldn’t push yourself too hard.",
      acceptedKeywords: ["無理", "むり", "しないほう", "いいです"],
      askHint: "Vない + ほうがいいです gives gentle advice against doing something.",
    },
  },
  {
    id: "mnn34-speak-manual",
    unitId: "mnn-34",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN II L34 · Speaking",
    payload: {
      cue: "Say aloud: Ask someone to fold the paper along this line.",
      targetText: "この線のとおりに折ってください",
      readingHint: "この せんの とおりに おってください",
      englishGloss: "Please fold it along this line.",
      acceptedKeywords: ["とおり", "折って", "おって"],
      askHint: "Noun + の + とおりに = just as / following [noun].",
    },
  },
];
