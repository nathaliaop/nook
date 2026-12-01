import type { LessonRecap } from "./lesson-recaps";

export const MNN_LESSON_RECAPS: Record<string, LessonRecap> = {
  "mnn-1": {
    unitId: "mnn-1",
    grammarPoints: [
      {
        pattern: "N1 は N2 です / じゃありません / 〜ですか",
        summary: "State identity or affiliation (“N1 is N2”). Use じゃありません (formal: ではありません) for the negative, and add か at the end to form a yes/no question.",
        examples: [
          { text: "わたしは学生です。会社員じゃありません。", translation: "I am a student. I am not a company employee." },
          { text: "サントスさんはブラジル人ですか。 / はい、そうです。", translation: "Is Mr. Santos Brazilian? / Yes, that's right." },
        ],
      },
      {
        pattern: "N も (also) · N1 の N2 (belonging) · 〜歳 (age)",
        summary: "も replaces は when the same statement applies to another person. の links an institution or group to a noun. Ask ages politely with おいくつですか.",
        examples: [
          { text: "ミラーさんもIMCの社員です。", translation: "Mr. Miller is also an employee of IMC." },
          { text: "テレサちゃんは9歳です。", translation: "Teresa is nine years old." },
        ],
      },
    ],
  },
  "mnn-2": {
    unitId: "mnn-2",
    grammarPoints: [
      {
        pattern: "これ・それ・あれ / この・その・あの + N",
        summary: "Point to objects by distance: こ (near speaker), そ (near listener), あ (far from both). これ/それ/あれ stand alone. この/その/あの attach directly before a noun.",
        examples: [
          { text: "これは辞書です。この本はわたしのです。", translation: "This is a dictionary. This book is mine." },
          { text: "それは何ですか。 / これはボールペンです。", translation: "What is that? / This is a ballpoint pen." },
        ],
      },
      {
        pattern: "S1 か、S2 か (choice) and N1 の N2 (possession / topic)",
        summary: "Present two options without answering はい/いいえ. Use の to show ownership (わたしの傘) or subject matter (日本語の本).",
        examples: [
          { text: "これは「1」ですか、「7」ですか。 / 「7」です。", translation: "Is this a '1' or a '7'? / It's a '7'." },
          { text: "それはカメラの雑誌です。", translation: "That is a magazine about cameras." },
        ],
      },
    ],
  },
  "mnn-3": {
    unitId: "mnn-3",
    grammarPoints: [
      {
        pattern: "ここ・そこ・あそこ / こちら・そちら・あちら",
        summary: "Refer to places by distance. こちら/そちら/あちら are polite equivalents for places, directions, or companies/countries.",
        examples: [
          { text: "お手洗いはあそこです。エレベーターはこちらです。", translation: "The restroom is over there. The elevator is this way." },
          { text: "お国はどちらですか。 / フランスです。", translation: "Where are you from? / France." },
        ],
      },
      {
        pattern: "N は どこの N ですか and いくらですか",
        summary: "Ask where a product was made (どこの〜) and how much it costs (いくらですか).",
        examples: [
          { text: "このワインはどこのですか。いくらですか。", translation: "Where is this wine from? How much is it?" },
          { text: "フランスのワインです。2,800円です。", translation: "It's French wine. It's 2,800 yen." },
        ],
      },
    ],
  },
  "mnn-4": {
    unitId: "mnn-4",
    grammarPoints: [
      {
        pattern: "今 〜時〜分です / Time に V / 〜から〜まで",
        summary: "Use に after specific clock times or days of the week (never after 今, 今日, 毎日, 明日). Mark start and end points with から and まで.",
        examples: [
          { text: "毎朝7時に起きます。昼休みは12時から1時までです。", translation: "I wake up at 7 every morning. Lunch break is from 12 to 1." },
        ],
      },
      {
        pattern: "V-ます / V-ません / V-ました / V-ませんでした",
        summary: "The 4 polite verb tenses: present/future affirmative and negative, and past affirmative and negative.",
        examples: [
          { text: "きのう勉強しました。おとといは勉強しませんでした。", translation: "I studied yesterday. I didn't study the day before yesterday." },
        ],
        formation: {
          rule: "Swap the ending after the ます-stem to shift tense and polarity:",
          exampleVerb: "起きます (wake up) → stem: 起き-",
          rows: [
            { label: "Present / Future (+ / −)", value: "起きます · 起きません" },
            { label: "Past (+ / −)", value: "起きました · 起きませんでした" },
          ],
        },
      },
    ],
  },
  "mnn-5": {
    unitId: "mnn-5",
    grammarPoints: [
      {
        pattern: "Place へ 行きます・来ます・帰ります",
        summary: "Mark the destination of movement with へ (pronounced e). Use どこへも + negative for “nowhere”.",
        examples: [
          { text: "日曜日、京都へ行きます。きのうはどこへも行きませんでした。", translation: "I'm going to Kyoto on Sunday. Yesterday I didn't go anywhere." },
        ],
      },
      {
        pattern: "Vehicle で (by means of) and Person と (with)",
        summary: "Use で for transport (歩いて needs no で) and と for companions (一人で needs no と).",
        examples: [
          { text: "友達と新幹線で東京へ行きました。駅まで歩いて帰ります。", translation: "I went to Tokyo with a friend by Shinkansen. I walk home to the station." },
        ],
      },
    ],
  },
  "mnn-6": {
    unitId: "mnn-6",
    grammarPoints: [
      {
        pattern: "Object を V and Place で V",
        summary: "を marks the direct object of an action. で marks the location where an action actively takes place.",
        examples: [
          { text: "駅のカフェでコーヒーを飲みます。", translation: "I drink coffee at the station café." },
          { text: "きのう図書館で日本語を勉強しました。", translation: "Yesterday I studied Japanese at the library." },
        ],
      },
      {
        pattern: "V-ませんか (invitation) and V-ましょう (let's)",
        summary: "Use V-ませんか to gently invite someone, and V-ましょう to accept or suggest doing something together.",
        examples: [
          { text: "いっしょに昼ごはんを食べませんか。 / ええ、食べましょう。", translation: "Won't you have lunch together? / Sure, let's eat." },
        ],
      },
    ],
  },
  "mnn-7": {
    unitId: "mnn-7",
    grammarPoints: [
      {
        pattern: "Tool / Language で V",
        summary: "Marks the tool, utensil, or language used to perform an action.",
        examples: [
          { text: "はしでごはんを食べます。日本語で手紙を書きます。", translation: "I eat with chopsticks. I write a letter in Japanese." },
          { text: "「ありがとう」は英語で何ですか。", translation: "What is 'arigatō' in English?" },
        ],
      },
      {
        pattern: "あげます (give) / もらいます (receive) and もう V-ました",
        summary: "Person に marks who receives (with あげます) or who gave it to you (with もらいます, から also works for institutions). もう + past asks “already?” (neg: まだです).",
        examples: [
          { text: "母に花をあげました。友達に本をもらいました。", translation: "I gave flowers to my mom. I received a book from a friend." },
          { text: "もう昼ごはんを食べましたか。 / いいえ、まだです。", translation: "Have you already eaten lunch? / No, not yet." },
        ],
      },
    ],
  },
  "mnn-8": {
    unitId: "mnn-8",
    grammarPoints: [
      {
        pattern: "い-adjectives and な-adjectives",
        summary: "い-adjectives keep い before nouns (高い山) and negate as 〜くないです. な-adjectives take な before nouns (静かな町) and negate as 〜じゃありません.",
        examples: [
          { text: "この町はとても静かです。ここはあまりにぎやかじゃありません。", translation: "This town is very quiet. It isn't very lively here." },
        ],
        formation: {
          rule: "Watch いい (good), its negative uses よ-:",
          rows: [
            { label: "い-adj negative", value: "高い → 高くないです · いい → よくないです" },
            { label: "な-adj negative", value: "きれい → きれいじゃありません (looks like い, acts like な!)" },
          ],
        },
      },
      {
        pattern: "N は どうですか and どんな N ですか",
        summary: "Use どうですか to ask for an impression (“How is...?”) and どんな + Noun to ask what kind of thing/place it is.",
        examples: [
          { text: "日本の生活はどうですか。 / とても楽しいです。", translation: "How is life in Japan? / It's very enjoyable." },
          { text: "奈良はどんな町ですか。 / 古くて静かな町です。", translation: "What kind of town is Nara? / It's an old, quiet town." },
        ],
      },
    ],
  },
  "mnn-9": {
    unitId: "mnn-9",
    grammarPoints: [
      {
        pattern: "N が あります・わかります・好きです・上手です",
        summary: "Possession, understanding, likes, and skills use が (not を) for the object. Pair with degree adverbs: よく, だいたい, 少し, あまり (+ neg), 全然 (+ neg).",
        examples: [
          { text: "わたしは料理が好きです。ひらがながよくわかります。", translation: "I like cooking. I understand hiragana well." },
          { text: "時間が全然ありません。", translation: "I have no time at all." },
        ],
      },
      {
        pattern: "Reason から、Result (because)",
        summary: "Connects a reason (“because”) to a result or conclusion. Answer どうしてですか with 〜からです.",
        examples: [
          { text: "時間がありませんから、新聞を読みません。", translation: "Because I don't have time, I don't read the newspaper." },
        ],
      },
    ],
  },
  "mnn-10": {
    unitId: "mnn-10",
    grammarPoints: [
      {
        pattern: "Place に N が あります (things) / います (people and animals)",
        summary: "State what exists at a location (あります for inanimate objects and plants, います for people and animals). Use N は Place に あります/います when stating where a known item is.",
        examples: [
          { text: "机の上に本があります。公園に子供がいます。", translation: "There is a book on the desk. There are children in the park." },
          { text: "コンビニは駅の前にあります。", translation: "The convenience store is in front of the station." },
        ],
      },
      {
        pattern: "Position nouns (上・下・前・後ろ・右・左・中・外・隣・近く・間) and N1 や N2 など",
        summary: "Attach position words with の (テーブルの下に). Use や〜など for an open-ended list (“things like A and B”).",
        examples: [
          { text: "かばんの中に財布や鍵などがあります。", translation: "Inside the bag there are things like a wallet and keys." },
        ],
      },
    ],
  },
  "mnn-11": {
    unitId: "mnn-11",
    grammarPoints: [
      {
        pattern: "Counters (〜つ・〜人・〜台・〜枚) and Duration (どのくらい)",
        summary: "Place counters directly before the verb with no particle after them. Use だけ (“only”) with affirmative verbs.",
        examples: [
          { text: "りんごを3つ買いました。日本語を2年勉強しました。", translation: "I bought three apples. I studied Japanese for two years." },
          { text: "休みは日曜日だけです。", translation: "My day off is only Sunday." },
        ],
      },
      {
        pattern: "Frequency (Period に 〜回)",
        summary: "Express how often an action occurs within a time period using Period に Number + 回.",
        examples: [
          { text: "1週間に2回ジムへ行きます。1か月に3回映画を見ます。", translation: "I go to the gym twice a week. I watch movies three times a month." },
        ],
      },
    ],
  },
  "mnn-12": {
    unitId: "mnn-12",
    grammarPoints: [
      {
        pattern: "Past adjectives (〜かったです / 〜くなかったです / 〜でした)",
        summary: "い-adjectives change final い to かったです (neg: 〜くなかったです). な-adjectives and nouns use でした / じゃありませんでした.",
        examples: [
          { text: "きのうの映画はおもしろかったです。雨で静かでした。", translation: "Yesterday's movie was interesting. It was quiet with the rain." },
        ],
        formation: {
          rule: "How to put い-adjectives and な-adjectives into the polite past:",
          rows: [
            { label: "い-adj past (+ / −)", value: "高い → 高かったです · 高くなかったです" },
            { label: "いい (irregular)", value: "よかったです · よくなかったです" },
            { label: "な-adj / N past (+ / −)", value: "静かでした · 静かじゃありませんでした" },
          ],
        },
        relatedLessons: [{ label: "Present adjectives", unitId: "mnn-8", unitCode: "MNN L8" }],
      },
      {
        pattern: "Comparisons (より · のほうが · いちばん)",
        summary: "Compare two items with A は B より Adj, choose between two with A と B と どちらが, and pick the superlative with いちばん.",
        examples: [
          { text: "夏より冬のほうが好きです。季節の中で秋がいちばん好きです。", translation: "I like winter more than summer. Among seasons, I like autumn best." },
        ],
      },
    ],
  },
  "mnn-13": {
    unitId: "mnn-13",
    grammarPoints: [
      {
        pattern: "N が ほしいです and V-ます stem + たいです (want)",
        summary: "Express what you want to own (ほしい) or want to do (〜たい). 〜たい conjugates just like an い-adjective!",
        examples: [
          { text: "新しいカメラがほしいです。日本へ旅行に行きたいです。", translation: "I want a new camera. I want to go on a trip to Japan." },
        ],
        formation: {
          rule: "Drop ます and attach たいです, conjugate 〜たい like an い-adjective:",
          exampleVerb: "食べます → 食べたいです",
          rows: [
            { label: "Present (+ / −)", value: "食べたいです · 食べたくないです" },
            { label: "Past (+ / −)", value: "食べたかったです · 食べたくなかったです" },
          ],
          irregulars: "Objects of 〜たい can take either が or を (水が飲みたいです / 水を飲みたいです).",
        },
      },
      {
        pattern: "Place へ V-ます stem / N に 行きます (purpose of movement)",
        summary: "State the purpose of going, coming, or returning somewhere.",
        examples: [
          { text: "京都へお寺を見に行きます。デパートへ買い物に行きます。", translation: "I'm going to Kyoto to see temples. I'm going to the department store to shop." },
        ],
      },
    ],
  },
  "mnn-14": {
    unitId: "mnn-14",
    grammarPoints: [
      {
        pattern: "V-てください (polite request) and V-ています (ongoing action)",
        summary: "The て-form unlocks polite requests (〜てください) and actions in progress right now (〜ています).",
        examples: [
          { text: "すみませんが、もう少しゆっくり話してください。", translation: "Excuse me, please speak a little more slowly." },
          { text: "今、雨が降っています。", translation: "It is raining right now." },
        ],
        formation: {
          rule: "How to build the て-form from the ます-stem (watch verb group!):",
          rows: [
            { label: "Group 1 (い・ち・り → って)", value: "買います → 買って · 待ちます → 待って · 取ります → 取って" },
            { label: "Group 1 (み・び・に → んで)", value: "飲みます → 飲んで · 呼びます → 呼んで · 死にます → 死んで" },
            { label: "Group 1 (き → いて / ぎ → いで / し → して)", value: "書きます → 書いて · 急ぎます → 急いで · 話します → 話して" },
            { label: "Group 2 (drop ます + て)", value: "食べます → 食べて · 見ます → 見て" },
            { label: "Group 3 (irregular)", value: "来ます → 来て (きて) · します → して" },
          ],
          irregulars: "One Group 1 exception: 行きます → 行って (not いいて).",
        },
      },
      {
        pattern: "V-ましょうか (offering help)",
        summary: "Offer to do something for the listener (“Shall I carry that for you?”).",
        examples: [
          { text: "荷物を持ちましょうか。 / すみません、お願いします。", translation: "Shall I carry your bag? / Thank you, please." },
        ],
      },
    ],
  },
  "mnn-15": {
    unitId: "mnn-15",
    grammarPoints: [
      {
        pattern: "V-てもいいです (permission) and V-てはいけません (prohibition)",
        summary: "Ask or grant permission (“may I...?”) and state rules (“must not...”).",
        examples: [
          { text: "ここで写真を撮ってもいいですか。 / すみません、撮ってはいけません。", translation: "May I take photos here? / Sorry, you may not." },
        ],
        relatedLessons: [{ label: "て-form", unitId: "mnn-14", unitCode: "MNN L14" }],
      },
      {
        pattern: "V-ています (current state / occupation / habitual status)",
        summary: "Describes lasting states or occupations: 結婚しています (married), 住んでいます (live), 知っています (know, careful: negative is 知りません, never 知っていません!).",
        examples: [
          { text: "大阪に住んでいます。田中さんの電話番号を知っていますか。", translation: "I live in Osaka. Do you know Tanaka's phone number?" },
        ],
      },
    ],
  },
  "mnn-16": {
    unitId: "mnn-16",
    grammarPoints: [
      {
        pattern: "Chaining actions (V1-て、V2-て、V3) and V1-てから、V2",
        summary: "List sequential actions in chronological order. 〜てから stresses “after finishing V1, then V2.”",
        examples: [
          { text: "朝起きて、コーヒーを飲んで、会社へ行きます。", translation: "I wake up, drink coffee, and go to work." },
          { text: "仕事が終わってから、映画を見に行きます。", translation: "After work finishes, I'll go see a movie." },
        ],
        relatedLessons: [{ label: "て-form", unitId: "mnn-14", unitCode: "MNN L14" }],
      },
      {
        pattern: "Chaining adjectives and nouns (い → くて / な・N → で)",
        summary: "Join two adjectives or noun attributes smoothly in one sentence.",
        examples: [
          { text: "この部屋は広くて明るいです。京都は静かできれいな町です。", translation: "This room is spacious and bright. Kyoto is a quiet, pretty town." },
        ],
        formation: {
          rule: "Connect adjectives or nouns with their て-connective form:",
          rows: [
            { label: "い-adj (drop い + くて)", value: "広い → 広くて · 安い → 安くて · いい → よくて" },
            { label: "な-adj / Noun (+ で)", value: "静か → 静かで · きれい → きれいで · 学生 → 学生で" },
          ],
          irregulars: "Exception: いい → よくて (not いくて).",
        },
        relatedLessons: [{ label: "い and な adjectives", unitId: "mnn-8", unitCode: "MNN L8" }],
      },
    ],
  },
  "mnn-17": {
    unitId: "mnn-17",
    grammarPoints: [
      {
        pattern: "V-ないでください · V-なければなりません · V-なくてもいいです",
        summary: "Ask someone not to do something (〜ないでください), state obligation (must do), or say something isn't necessary (don't have to).",
        examples: [
          { text: "心配しないでください。明日は早く起きなければなりません。", translation: "Please don't worry. Tomorrow I have to wake up early." },
          { text: "土曜日は会社へ行かなくてもいいです。", translation: "I don't have to go to the office on Saturday." },
        ],
        formation: {
          rule: "How to build the ない-form from the ます-stem:",
          rows: [
            { label: "Group 1 (i-sound → a-sound + ない)", value: "書きます → 書かない · 飲みます → 飲まない · 買います → 買わない (い → わ!)" },
            { label: "Group 2 (drop ます + ない)", value: "食べます → 食べない · 見ます → 見ない" },
            { label: "Group 3 (irregular)", value: "来ます → 来ない (こない) · します → しない" },
          ],
          irregulars: "あります → ない (not あらない).",
        },
      },
      {
        pattern: "Time までに V (deadline “by”)",
        summary: "までに marks the deadline by which a one-time action must be completed (contrast with まで = continuous “until”).",
        examples: [
          { text: "金曜日までにこの本を返さなければなりません。", translation: "I must return this book by Friday." },
        ],
      },
    ],
  },
  "mnn-18": {
    unitId: "mnn-18",
    grammarPoints: [
      {
        pattern: "V-辞書形 ことができます (can do) and 趣味は V-辞書形 ことです",
        summary: "Use the dictionary form + こと to turn a verb into a noun phrase for abilities and hobbies.",
        examples: [
          { text: "日本語を少し話すことができます。趣味は写真を撮ることです。", translation: "I can speak a little Japanese. My hobby is taking photos." },
        ],
        formation: {
          rule: "How to build the Dictionary form (辞書形) from the ます-stem:",
          rows: [
            { label: "Group 1 (i-sound → u-sound)", value: "書きます → 書く · 飲みます → 飲む · 買います → 買う" },
            { label: "Group 2 (drop ます + る)", value: "食べます → 食べる · 見ます → 見る" },
            { label: "Group 3 (irregular)", value: "来ます → 来る (くる) · します → する" },
          ],
        },
      },
      {
        pattern: "V-辞書形 / N の / Period + まえに (before doing)",
        summary: "Always uses the dictionary form before まえに, even when the whole sentence is in the past!",
        examples: [
          { text: "寝るまえに、本を読みました。3年まえに日本へ来ました。", translation: "Before going to sleep, I read a book. I came to Japan three years ago." },
        ],
      },
    ],
  },
  "mnn-19": {
    unitId: "mnn-19",
    grammarPoints: [
      {
        pattern: "V-たことがあります (have experienced) and V-たり、V-たりします",
        summary: "Talk about life experiences (〜たことがあります) and list representative activities (“doing things like A and B”).",
        examples: [
          { text: "富士山に登ったことがあります。", translation: "I have climbed Mt. Fuji." },
          { text: "日曜日は本を読んだり、散歩したりします。", translation: "On Sundays I do things like read and take walks." },
        ],
        formation: {
          rule: "The た-form follows the exact same rules as the て-form, just swap て → た and で → だ:",
          rows: [
            { label: "て → た", value: "書いて → 書いた · 食べて → 食べた · 行って → 行った" },
            { label: "で → だ", value: "飲んで → 飲んだ · 急いで → 急いだ" },
          ],
        },
        relatedLessons: [{ label: "て-form", unitId: "mnn-14", unitCode: "MNN L14" }],
      },
      {
        pattern: "い-adj (く) / な-adj・N (に) + なります (change of state)",
        summary: "Express a natural change of state (“become warmer / become quiet / become a doctor”).",
        examples: [
          { text: "だんだん暖かくなりましたね。妹は医者になりました。", translation: "It's gradually gotten warmer, hasn't it? My younger sister became a doctor." },
        ],
        formation: {
          rule: "Convert adjectives and nouns to adverbial form before なります:",
          rows: [
            { label: "い-adj (drop い + くなります)", value: "暖かい → 暖かくなります · いい → よくなります" },
            { label: "な-adj / Noun (+ になります)", value: "静か → 静かになります · 25歳 → 25歳になります" },
          ],
        },
      },
    ],
  },
  "mnn-20": {
    unitId: "mnn-20",
    grammarPoints: [
      {
        pattern: "Plain form (普通形 / ふつうけい)",
        summary: "Used in casual conversation with friends/family AND inside grammar patterns like 〜と思います, 〜と言います, 〜とき, and noun-modifying clauses.",
        examples: [
          { text: "あした東京へ行く？ / うん、行くよ。", translation: "Going to Tokyo tomorrow? / Yeah, I am." },
        ],
        formation: {
          rule: "How every polite form maps to Plain form:",
          rows: [
            { label: "Verbs", value: "ます → 辞書形 · ません → ない · ました → た · ませんでした → なかった" },
            { label: "い-adj", value: "Simply drop です (高い · 高くない · 高かった · 高くなかった)" },
            { label: "な-adj / Nouns", value: "です → だ · じゃありません → じゃない · でした → だった · じゃありませんでした → じゃなかった" },
          ],
        },
        relatedLessons: [
          { label: "ない-form", unitId: "mnn-17", unitCode: "MNN L17" },
          { label: "Dictionary form", unitId: "mnn-18", unitCode: "MNN L18" },
          { label: "た-form", unitId: "mnn-19", unitCode: "MNN L19" },
        ],
      },
      {
        pattern: "Casual speech habits (dropping か・だ・い in ている)",
        summary: "In casual conversation, drop か and raise intonation for questions. Drop だ after nouns/な-adjectives in questions. Drop particles like を/は/へ when obvious.",
        examples: [
          { text: "コーヒー飲む？ / うん、ありがとう。", translation: "Want some coffee? / Yeah, thanks." },
          { text: "今ひま？ / ううん、ちょっと忙しい。", translation: "Free right now? / Nah, a bit busy." },
        ],
      },
    ],
  },
  "mnn-21": {
    unitId: "mnn-21",
    grammarPoints: [
      {
        pattern: "Plain form + と思います (I think) / と言います (say)",
        summary: "Quote opinions, guesses, or someone else's words using plain form directly before と.",
        examples: [
          { text: "あしたは雨が降ると思います。", translation: "I think it will rain tomorrow." },
          { text: "田中さんは来週休むと言っていました。", translation: "Tanaka said he's taking next week off." },
        ],
        relatedLessons: [{ label: "Plain form", unitId: "mnn-20", unitCode: "MNN L20" }],
      },
      {
        pattern: "Plain form (no だ) + でしょう？ and Event で N があります",
        summary: "Seek agreement with rising でしょう？ (“...right?”). Use で for the venue where an event/party takes place (東京でコンサートがあります).",
        examples: [
          { text: "このパン、おいしいでしょう？", translation: "This bread is delicious, right?" },
          { text: "来月、大阪で大きなお祭りがあります。", translation: "Next month there is a big festival in Osaka." },
        ],
      },
    ],
  },
  "mnn-22": {
    unitId: "mnn-22",
    grammarPoints: [
      {
        pattern: "Plain clause + Noun (noun-modifying clauses)",
        summary: "Put an entire plain-form phrase right before the noun it describes (subject inside the clause uses が, never は, な-adj takes な, noun takes の).",
        examples: [
          { text: "これは母が作ってくれたケーキです。", translation: "This is the cake my mom made for me." },
          { text: "わたしは静かなところに住みたいです。", translation: "I want to live in a quiet place." },
        ],
        relatedLessons: [{ label: "Plain form", unitId: "mnn-20", unitCode: "MNN L20" }],
      },
      {
        pattern: "V-辞書形 + 時間 / 約束 / 用事があります",
        summary: "Modify abstract nouns like 時間 (time), 約束 (appointment), and 用事 (errand) with a dictionary-form verb.",
        examples: [
          { text: "朝ごはんを食べる時間がありませんでした。", translation: "I didn't have time to eat breakfast." },
          { text: "今日は友達と映画を見る約束があります。", translation: "Today I have plans to watch a movie with a friend." },
        ],
      },
    ],
  },
  "mnn-23": {
    unitId: "mnn-23",
    grammarPoints: [
      {
        pattern: "Clause + とき (when)",
        summary: "Dictionary form + とき = before/at the start of the action. た-form + とき = after completing the action. Connect な-adj + なとき and N + のとき.",
        examples: [
          { text: "日本へ行くとき、お土産を買いました。", translation: "When going to Japan (before leaving), I bought souvenirs." },
          { text: "日本へ行ったとき、お土産を買いました。", translation: "When I went to Japan (after arriving), I bought souvenirs." },
        ],
        relatedLessons: [{ label: "Plain form", unitId: "mnn-20", unitCode: "MNN L20" }],
      },
      {
        pattern: "V-辞書形 / V-ない + と (automatic result) and Place を V (movement through)",
        summary: "〜と describes inevitable or mechanical results and street directions (never followed by requests or volition). Use を with movement verbs like 歩く, 渡る, 曲がる.",
        examples: [
          { text: "このボタンを押すと、お釣りが出ます。", translation: "When you press this button, change comes out." },
          { text: "二つ目の角を右へ曲がると、駅があります。", translation: "Turn right at the second corner and you'll find the station." },
        ],
      },
    ],
  },
  "mnn-24": {
    unitId: "mnn-24",
    grammarPoints: [
      {
        pattern: "V-てあげます · V-てくれます · V-てもらいます (favors)",
        summary: "Express doing or receiving a favor with clear directionality: あげます (I/someone does for another), くれます (someone kindly does for me), もらいます (I have someone do for me).",
        examples: [
          { text: "友達が駅まで送ってくれました。", translation: "My friend kindly drove me to the station." },
          { text: "先生に作文を直してもらいました。", translation: "I had my teacher correct my essay." },
        ],
        formation: {
          rule: "Match the giver/receiver particles carefully with each auxiliary:",
          rows: [
            { label: "V-てあげます", value: "[Giver は] [Receiver に] V-てあげます (do for someone else)" },
            { label: "V-てくれます", value: "[Giver が] [私に] V-てくれます (someone does for me)" },
            { label: "V-てもらいます", value: "[私 は] [Giver に] V-てもらいます (receive a favor from someone)" },
          ],
          irregulars: "Never use V-てあげます directly to superiors. Offer with V-ましょうか instead!",
        },
        relatedLessons: [
          { label: "あげます・もらいます", unitId: "mnn-7", unitCode: "MNN L7" },
          { label: "て-form", unitId: "mnn-14", unitCode: "MNN L14" },
        ],
      },
      {
        pattern: "くれます (give to me / my in-group)",
        summary: "When someone gives an item TO YOU (or your family), use くれます instead of あげます.",
        examples: [
          { text: "佐藤さんがクリスマスカードをくれました。", translation: "Ms. Sato gave me a Christmas card." },
        ],
      },
    ],
  },
  "mnn-25": {
    unitId: "mnn-25",
    grammarPoints: [
      {
        pattern: "Plain past + ら (〜たら: if / when)",
        summary: "The most versatile conditional in Japanese. Works for “if”, “when (after X happens)”, and can be followed by requests, wishes, or plans.",
        examples: [
          { text: "雨が降ったら、家にいます。駅に着いたら、電話してください。", translation: "If it rains, I'll stay home. When you arrive at the station, please call." },
        ],
        relatedLessons: [{ label: "た-form", unitId: "mnn-19", unitCode: "MNN L19" }],
      },
      {
        pattern: "V-ても / い-adj ても / な-adj・N でも (even if)",
        summary: "Expresses that the result stays the same regardless of the condition.",
        examples: [
          { text: "高くても、この靴を買いたいです。", translation: "Even if they're expensive, I want to buy these shoes." },
        ],
        relatedLessons: [{ label: "て-form", unitId: "mnn-14", unitCode: "MNN L14" }],
      },
    ],
  },
  "mnn-26": {
    unitId: "mnn-26",
    grammarPoints: [
      {
        pattern: "Plain form + んです (explanatory tone)",
        summary: "Adds warm context, asks for an explanation (“what happened?”), or gives a reason gently. Nouns/な-adjectives add な before んです.",
        examples: [
          { text: "どうしたんですか。 / ちょっと頭が痛いんです。", translation: "What's wrong? / My head hurts a little." },
        ],
        relatedLessons: [{ label: "Plain form", unitId: "mnn-20", unitCode: "MNN L20" }],
      },
      {
        pattern: "V-ていただけませんか and 〜たらいいですか",
        summary: "Make an extra-polite request (“could you kindly...?”) and ask for advice (“what should I do?”).",
        examples: [
          { text: "この漢字の読み方を教えていただけませんか。", translation: "Could you kindly tell me how to read this kanji?" },
          { text: "どこで切符を買ったらいいですか。", translation: "Where should I buy a ticket?" },
        ],
      },
    ],
  },
  "mnn-27": {
    unitId: "mnn-27",
    grammarPoints: [
      {
        pattern: "Potential form (可能形: can do)",
        summary: "Shorter, more natural way to say “can do” than 〜ことができます. The object usually takes が instead of を.",
        examples: [
          { text: "漢字が少しずつ読めるようになりました。", translation: "I've become able to read kanji little by little." },
        ],
        formation: {
          rule: "How to build the Potential form (all potential verbs conjugate like Group 2!):",
          rows: [
            { label: "Group 1 (u-sound → e-sound + る)", value: "書く → 書ける · 飲む → 飲める · 話す → 話せる" },
            { label: "Group 2 (drop る + られる)", value: "食べる → 食べられる · 見る → 見られる" },
            { label: "Group 3 (irregular)", value: "来る → 来られる (こられる) · する → できる" },
          ],
        },
        relatedLessons: [{ label: "Dictionary form", unitId: "mnn-18", unitCode: "MNN L18" }],
      },
      {
        pattern: "見えます・聞こえます and 〜しか + negative",
        summary: "見えます/聞こえます mean something naturally comes into sight/hearing. 〜しか + negative means “only (and not enough).”",
        examples: [
          { text: "窓から山が見えます。時間が10分しかありません。", translation: "You can see the mountain from the window. I only have 10 minutes." },
        ],
      },
    ],
  },
  "mnn-28": {
    unitId: "mnn-28",
    grammarPoints: [
      {
        pattern: "V1-ます stem + ながら、V2 (while doing)",
        summary: "Two actions done simultaneously by the same person. V2 is the main action.",
        examples: [
          { text: "音楽を聴きながら、料理を作ります。", translation: "I cook while listening to music." },
        ],
      },
      {
        pattern: "Plain form + し、Plain form + し (listing reasons)",
        summary: "Stack multiple reasons or qualities cleanly (“and what's more...”). Particles like が/を often shift to も.",
        examples: [
          { text: "このカフェは静かだし、コーヒーもおいしいし、よく来ます。", translation: "This café is quiet and the coffee is great too, so I come often." },
        ],
        relatedLessons: [{ label: "Plain form", unitId: "mnn-20", unitCode: "MNN L20" }],
      },
    ],
  },
  "mnn-29": {
    unitId: "mnn-29",
    grammarPoints: [
      {
        pattern: "Intransitive V-ています (visible state)",
        summary: "Describe a current state you observe (窓が閉まっています, コップが割れています) without naming who caused it.",
        examples: [
          { text: "あ、電気はついていますよ。ドアが開いています。", translation: "Oh, the light is on. The door is open." },
        ],
      },
      {
        pattern: "V-てしまいます / しまいました",
        summary: "Expresses (1) finishing something completely, or (2) regret / an unintended mishap.",
        examples: [
          { text: "電車に傘を忘れてしまいました。", translation: "I accidentally left my umbrella on the train." },
          { text: "この本はもう全部読んでしまいました。", translation: "I've already finished reading this whole book." },
        ],
        relatedLessons: [{ label: "て-form", unitId: "mnn-14", unitCode: "MNN L14" }],
      },
    ],
  },
  "mnn-30": {
    unitId: "mnn-30",
    grammarPoints: [
      {
        pattern: "Transitive V-てあります (done on purpose and left in state)",
        summary: "Unlike intransitive 〜ています, 〜てあります implies someone intentionally did it for a purpose (object takes が).",
        examples: [
          { text: "テーブルの上に花が飾ってあります。", translation: "Flowers have been arranged on the table." },
        ],
        relatedLessons: [{ label: "Intransitive 〜ています", unitId: "mnn-29", unitCode: "MNN L29" }],
      },
      {
        pattern: "V-ておきます (do in advance / leave as is)",
        summary: "Prepare something ahead of time, put things away afterward, or intentionally leave something in its current state.",
        examples: [
          { text: "旅行の前に、ホテルを予約しておきます。", translation: "I'll book the hotel in advance before the trip." },
        ],
        relatedLessons: [{ label: "て-form", unitId: "mnn-14", unitCode: "MNN L14" }],
      },
    ],
  },
  "mnn-31": {
    unitId: "mnn-31",
    grammarPoints: [
      {
        pattern: "Volitional form (意向形) + と思っています",
        summary: "Express an ongoing personal intention (“I'm thinking of doing...”). Casual volitional alone means “Let's...!”.",
        examples: [
          { text: "週末はゆっくり休もうと思っています。", translation: "I'm thinking of taking it easy this weekend." },
        ],
        formation: {
          rule: "How to build the Volitional form (意向形):",
          rows: [
            { label: "Group 1 (u-sound → o-sound + う)", value: "行く → 行こう · 飲む → 飲もう · 話す → 話そう" },
            { label: "Group 2 (drop る + よう)", value: "食べる → 食べよう · 見る → 見よう" },
            { label: "Group 3 (irregular)", value: "来る → 来よう (こよう) · する → しよう" },
          ],
        },
      },
      {
        pattern: "V-辞書形 / V-ない + つもりです and 予定です",
        summary: "つもりです expresses a firm personal plan/intention. 予定です expresses an official schedule or planned event.",
        examples: [
          { text: "来年、JLPTを受けるつもりです。会議は3時に終わる予定です。", translation: "I intend to take the JLPT next year. The meeting is scheduled to end at 3." },
        ],
      },
    ],
  },
  "mnn-32": {
    unitId: "mnn-32",
    grammarPoints: [
      {
        pattern: "V-た / V-ない + ほうがいいです",
        summary: "Give clear advice or a recommendation (“you'd better do / better not do”). Soften with よ or と思います.",
        examples: [
          { text: "毎日少し運動したほうがいいですよ。", translation: "You'd better exercise a little every day." },
          { text: "無理をしないほうがいいと思います。", translation: "I think it's better not to overdo it." },
        ],
        relatedLessons: [
          { label: "た-form", unitId: "mnn-19", unitCode: "MNN L19" },
          { label: "ない-form", unitId: "mnn-17", unitCode: "MNN L17" },
        ],
      },
      {
        pattern: "Plain form (no だ) + でしょう (probably) / かもしれません (might)",
        summary: "Express probability: でしょう = fairly likely (often with たぶん) · かもしれません = uncertain possibility (“might”).",
        examples: [
          { text: "明日は雨が降るかもしれません。", translation: "It might rain tomorrow." },
        ],
      },
    ],
  },
  "mnn-33": {
    unitId: "mnn-33",
    grammarPoints: [
      {
        pattern: "Imperative form (命令形)",
        summary: "Direct commands, mostly encountered on traffic signs, cheering at sports, emergencies, or quoted speech.",
        examples: [
          { text: "急げ！もう時間がないよ。", translation: "Hurry up! We're out of time." },
          { text: "がんばれ！あと少しだよ。", translation: "Keep going! Just a little more." },
        ],
        formation: {
          rule: "How to build the Imperative form (命令形):",
          rows: [
            { label: "Group 1 (u → e)", value: "急ぐ → 急げ · 行く → 行け · 飲む → 飲め · 待つ → 待て" },
            { label: "Group 2 (る → ろ)", value: "食べる → 食べろ · 止める → 止めろ · 見る → 見ろ" },
            { label: "Group 3 (irregular)", value: "来る → 来い (こい) · する → しろ" },
          ],
        },
      },
      {
        pattern: "Prohibitive form (禁止形 · V-辞書形 + な)",
        summary: "Direct prohibitions (“Don’t do X!”). Built cleanly from the dictionary form + な for every verb group.",
        examples: [
          { text: "ここに車を止めるな。", translation: "Do not park here." },
          { text: "危ないから、触るな！", translation: "It's dangerous, don't touch it!" },
        ],
        formation: {
          rule: "How to build the Prohibitive form (禁止形):",
          rows: [
            { label: "Group 1 (Dictionary + な)", value: "入る → 入るな · 触る → 触るな · 行く → 行くな" },
            { label: "Group 2 (Dictionary + な)", value: "止める → 止めるな · 食べる → 食べるな · 開ける → 開けるな" },
            { label: "Group 3 (Dictionary + な)", value: "する → するな · 来る → 来るな (くるな, never こな)" },
          ],
        },
        relatedLessons: [{ label: "Dictionary form", unitId: "mnn-18", unitCode: "MNN L18" }],
      },
      {
        pattern: "〜と書いてあります · 〜という意味です · 〜と伝えていただけませんか",
        summary: "Quote written signs (〜と書いてあります), explain meanings (〜という意味です), or politely ask someone to relay a message.",
        examples: [
          { text: "あそこに「立入禁止」と書いてあります。", translation: "It says “Keep Out” over there." },
          { text: "田中さんに「明日は2時からだ」と伝えていただけませんか。", translation: "Could you please tell Tanaka that tomorrow starts at 2?" },
        ],
      },
    ],
  },
  "mnn-34": {
    unitId: "mnn-34",
    grammarPoints: [
      {
        pattern: "V-た / N の + とおりに (just as)",
        summary: "Do something in the exact way shown, said, or written.",
        examples: [
          { text: "わたしがしたとおりに、やってください。", translation: "Please do it just as I did." },
        ],
      },
      {
        pattern: "V-た / N の + あとで (after) and V-ないで (without doing)",
        summary: "あとで marks sequential order clearly. 〜ないで means doing B without doing A (or doing B instead of A).",
        examples: [
          { text: "仕事が終わったあとで、お茶を飲みに行きませんか。", translation: "After work ends, shall we go for tea?" },
          { text: "辞書を見ないで、新聞を読みました。", translation: "I read the newspaper without looking at a dictionary." },
        ],
        relatedLessons: [{ label: "ない-form", unitId: "mnn-17", unitCode: "MNN L17" }],
      },
    ],
  },
  "mnn-35": {
    unitId: "mnn-35",
    grammarPoints: [
      {
        pattern: "Conditional form (〜ば)",
        summary: "States a general or hypothetical condition (“if X happens, Y follows”). Also used to ask advice (Interrogative + V-ばいいですか) and in proverbs.",
        examples: [
          { text: "春になれば、桜が咲きます。どこで買えばいいですか。", translation: "When spring comes, cherry blossoms bloom. Where should I buy it?" },
        ],
        formation: {
          rule: "How to build the ば-conditional:",
          rows: [
            { label: "Group 1 (u → e + ば)", value: "行く → 行けば · 読む → 読めば · 買う → 買えば" },
            { label: "Group 2 (る → れば)", value: "食べる → 食べれば · 見る → 見れば" },
            { label: "Group 3 / い-adj / Negative", value: "来る → 来れば · する → すれば · 安い → 安ければ · 行かない → 行かなければ" },
          ],
        },
        relatedLessons: [{ label: "〜たら conditional", unitId: "mnn-25", unitCode: "MNN L25" }],
      },
      {
        pattern: "N なら (topic conditional) and 〜ば〜ほど (the more..., the more...)",
        summary: "なら picks up a topic the listener just mentioned (“if it’s X you want...”). Repeat a verb/adj as [ば-form] + [plain form] + ほど for “the more X, the more Y”.",
        examples: [
          { text: "京都へ行くなら、秋がいいですよ。", translation: "If you're going to Kyoto, autumn is lovely." },
          { text: "この曲は聴けば聴くほど好きになります。", translation: "The more I listen to this song, the more I like it." },
        ],
      },
    ],
  },
  "mnn-36": {
    unitId: "mnn-36",
    grammarPoints: [
      {
        pattern: "V-辞書形 / V-ない + ように (so that) and 〜ようになります / 〜ようにしています",
        summary: "Use ように for a goal with non-volitional verbs (potential, わかる, 忘れない). 〜ようになります describes a gradual change in ability/habit. 〜ようにしています describes an intentional ongoing habit.",
        examples: [
          { text: "忘れないように、メモを書いておきます。", translation: "I'll jot down a note so I don't forget." },
          { text: "毎日少しずつ漢字を書くようにしています。", translation: "I make a point of writing a little kanji every day." },
        ],
        formation: {
          rule: "Pair the verb form carefully with each ように pattern:",
          rows: [
            { label: "Goal (so that)", value: "V-potential / わかる / V-ない + ように、V2" },
            { label: "Change of ability", value: "V-potential ようになります · V-なくなります (stopped doing)" },
            { label: "Conscious habit", value: "V-辞書形 / V-ない + ようにしています (make an effort to)" },
          ],
        },
        relatedLessons: [{ label: "Potential form", unitId: "mnn-27", unitCode: "MNN L27" }],
      },
      {
        pattern: "N1 とか、N2 とか (giving examples casually)",
        summary: "Spoken equivalent of や〜など to list representative items or activities (“things like A and B”).",
        examples: [
          { text: "健康のために水泳とか、ジョギングとかをしています。", translation: "For my health I do things like swimming and jogging." },
        ],
      },
    ],
  },
  "mnn-37": {
    unitId: "mnn-37",
    grammarPoints: [
      {
        pattern: "Passive form (受け身形: direct and indirect/adversative passive)",
        summary: "Focus on the person affected by an action (Person に V-passive). Indirect passive also expresses inconvenience (“I got my foot stepped on / I got caught in the rain”).",
        examples: [
          { text: "先生に褒められました。電車の中で足を踏まれました。", translation: "I was praised by my teacher. My foot got stepped on in the train." },
        ],
        formation: {
          rule: "How to build the Passive form (all passive verbs conjugate like Group 2!):",
          rows: [
            { label: "Group 1 (u → a + れる)", value: "書く → 書かれる · 踏む → 踏まれる · 言う → 言われる (う → わ!)" },
            { label: "Group 2 (る → られる)", value: "食べる → 食べられる · 褒める → 褒められる" },
            { label: "Group 3 (irregular)", value: "来る → 来られる (こられる) · する → される" },
          ],
        },
      },
      {
        pattern: "〜によって (created/invented by) and N から / N で つくります",
        summary: "Use 〜によって (never に) for historical creators, authors, and inventors. Use で for raw materials still visible (木で造る) and から for transformed ingredients (米から造る).",
        examples: [
          { text: "『源氏物語』は紫式部によって書かれました。", translation: "The Tale of Genji was written by Murasaki Shikibu." },
          { text: "お酒は米から造られます。昔の家は木で造られました。", translation: "Sake is made from rice. Old houses were built of wood." },
        ],
      },
    ],
  },
  "mnn-38": {
    unitId: "mnn-38",
    grammarPoints: [
      {
        pattern: "Nominalizer の (V-plain のは・のが・のを)",
        summary: "Turns a verb clause into a noun smoothly: のは + Adj (evaluation), のが + 好き・上手・速い, のを + 忘れました・知っています, and 〜のは N です (cleft emphasis).",
        examples: [
          { text: "花を育てるのは楽しいです。牛乳を買うのを忘れました。", translation: "Growing flowers is fun. I forgot to buy milk." },
          { text: "私が住んでいるのは静かな町です。", translation: "Where I live is a quiet town." },
        ],
        formation: {
          rule: "Attach の to the plain form (replace だ with な for な-adj and nouns before のは):",
          rows: [
            { label: "Evaluation / Cleft", value: "V-辞書形 + のは + おもしろい / 大変です · Plain + のは N です" },
            { label: "Likes / Skills", value: "V-辞書形 + のが + 好き / 上手 / 速いです" },
            { label: "Forgetting / Knowing", value: "V-辞書形 + のを忘れました · V-plain + のを知っています" },
          ],
        },
        relatedLessons: [{ label: "Plain form", unitId: "mnn-20", unitCode: "MNN L20" }],
      },
      {
        pattern: "〜ときも / 〜ときや / 〜ときの (particles after とき)",
        summary: "Attach particles like も, に, や, の after とき clauses to connect time phrases naturally.",
        examples: [
          { text: "うれしいときも悲しいときも、いつも一緒です。", translation: "Both in happy times and in sad times, we're always together." },
        ],
        relatedLessons: [{ label: "〜とき", unitId: "mnn-23", unitCode: "MNN L23" }],
      },
    ],
  },
  "mnn-39": {
    unitId: "mnn-39",
    grammarPoints: [
      {
        pattern: "Cause and emotion (V-て / V-なくて / Adj-くて / N で) and 〜ので",
        summary: "て-form links a trigger directly to a feeling or uncontrollable outcome (聞いて安心しました, 遅れてすみません). 〜ので gives a softer, objective reason than から.",
        examples: [
          { text: "ニュースを聞いてびっくりしました。地震でビルが倒れました。", translation: "I was surprised to hear the news. A building collapsed from the earthquake." },
          { text: "雨が降っているので、タクシーで帰ります。", translation: "Since it is raining, I will take a taxi home." },
        ],
        formation: {
          rule: "How to connect causes with て-form vs ので:",
          rows: [
            { label: "て-form cause", value: "V-て / V-なくて · い-adj → くて · な-adj / N → で" },
            { label: "ので (soft reason)", value: "V / い-adj plain + ので · な-adj / N + なので" },
          ],
          irregulars: "Never follow cause て-form with commands, requests, or personal volition. Use ので or から instead!",
        },
        relatedLessons: [{ label: "て-form", unitId: "mnn-14", unitCode: "MNN L14" }],
      },
      {
        pattern: "途中で (on the way / in the middle of)",
        summary: "Attach 途中で to V-辞書形 or N の to say something happened partway through.",
        examples: [
          { text: "会社へ行く途中で、駅前の事故を見ました。", translation: "On the way to work, I saw an accident in front of the station." },
        ],
      },
    ],
  },
  "mnn-40": {
    unitId: "mnn-40",
    grammarPoints: [
      {
        pattern: "Embedded questions (Question word ... か / 〜かどうか) and い-adj さ",
        summary: "Embed a question inside another sentence using plain form (drop だ!) + か (wh-questions) or かどうか (yes/no “whether or not”). Drop final い + さ to turn い-adjectives into measurement nouns (長さ, 重さ, 高さ).",
        examples: [
          { text: "いつ届くか調べてみます。サイズが合うかどうかわかりません。", translation: "I'll check when it arrives. I don't know whether the size fits." },
          { text: "荷物の重さを量ってください。", translation: "Please weigh the luggage." },
        ],
        formation: {
          rule: "Drop だ before か / かどうか, and swap final い → さ for measurement nouns:",
          rows: [
            { label: "Wh-question + か", value: "何時に出発するか教えてください (no だ for nouns/な-adj!)" },
            { label: "Yes/No + かどうか", value: "本当かどうか確かめます · 必要かどうか分かりません" },
            { label: "Adj → Noun (さ)", value: "長い → 長さ · 重い → 重さ · 高い → 高さ · 大きい → 大きさ" },
          ],
        },
        relatedLessons: [{ label: "Plain form", unitId: "mnn-20", unitCode: "MNN L20" }],
      },
      {
        pattern: "V-てみます (try doing)",
        summary: "Try something out to see what happens or how it feels.",
        examples: [
          { text: "このズボンをはいてみてもいいですか。", translation: "May I try on these trousers?" },
        ],
        relatedLessons: [{ label: "て-form", unitId: "mnn-14", unitCode: "MNN L14" }],
      },
    ],
  },
  "mnn-41": {
    unitId: "mnn-41",
    grammarPoints: [
      {
        pattern: "Polite giving and receiving (いただきます · くださいます · やります)",
        summary: "Upgrade もらいます → いただきます (humble) and くれます → くださいます (respectful) with superiors, teachers, and elders. Use やります for younger siblings, pets, or plants.",
        examples: [
          { text: "先生に辞書をいただきました。部長が手伝ってくださいました。", translation: "I received a dictionary from my teacher. The manager kindly helped me." },
          { text: "毎朝、庭の花に水をやります。", translation: "I water the garden flowers every morning." },
        ],
        formation: {
          rule: "Match recipient/giver status cleanly across items AND V-て favors:",
          rows: [
            { label: "From superior (I receive)", value: "N に いただきます · V-ていただきます" },
            { label: "From superior (they give to me)", value: "N が くださいます · V-てくださいます" },
            { label: "To junior / pet / plant", value: "N に やります · V-てやります" },
            { label: "Polite request", value: "V-てくださいませんか (softer than てください)" },
          ],
        },
        relatedLessons: [{ label: "てあげます・くれます・もらいます", unitId: "mnn-24", unitCode: "MNN L24" }],
      },
      {
        pattern: "N1 に N2 を 贈る・あげる (for the occasion of)",
        summary: "Use に to mark the occasion for a gift (お祝いに, お見舞いに, お土産に).",
        examples: [
          { text: "結婚のお祝いに花を贈りました。", translation: "I gave flowers as a wedding gift." },
        ],
      },
    ],
  },
  "mnn-42": {
    unitId: "mnn-42",
    grammarPoints: [
      {
        pattern: "Purpose (V-辞書形 / N の + ために) vs Usage (V-辞書形 + のに)",
        summary: "ために states an intentional goal (“in order to / for the sake of”). のに pairs with 使う, 便利だ, いい, 時間がかかる, 必要だ to describe a tool’s use or requirement.",
        examples: [
          { text: "健康のために毎日歩いています。弁護士になるために法律を勉強しています。", translation: "I walk every day for my health. I study law in order to become a lawyer." },
          { text: "このアプリは漢字を覚えるのに便利です。", translation: "This app is convenient for memorizing kanji." },
        ],
        formation: {
          rule: "Connect ために vs のに accurately:",
          rows: [
            { label: "ために (deliberate goal)", value: "V-辞書形 (volitional) + ために · N + の + ために" },
            { label: "のに (tool / cost / time)", value: "V-辞書形 + のに + 使う / 便利です / かかります · N + に" },
          ],
          irregulars: "Contrast with L36 ように: ために uses volitional verbs with the SAME subject. ように uses non-volitional verbs (potential, 忘れない).",
        },
        relatedLessons: [{ label: "〜ように (non-volitional goal)", unitId: "mnn-36", unitCode: "MNN L36" }],
      },
      {
        pattern: "Quantifier + は (at least) and Quantifier + も (as much as)",
        summary: "Add は after a quantity to express a minimum (“at least 10,000 yen”). Add も to emphasize a surprisingly large amount (“as much as 2 hours”).",
        examples: [
          { text: "駅まで歩いて30分はかかります。修理に5万円もかかりました。", translation: "It takes at least 30 minutes on foot to the station. Repairs cost as much as 50,000 yen!" },
        ],
      },
    ],
  },
  "mnn-43": {
    unitId: "mnn-43",
    grammarPoints: [
      {
        pattern: "Visual appearance (V-ます stem / Adj stem + そうです)",
        summary: "Expresses what looks about to happen (雨が降りそう) or looks a certain quality from appearance alone (おいしそう). Watch irregulars: いい → よさそう, ない → なさそう.",
        examples: [
          { text: "今にも雨が降りそうです。このケーキはおいしそうですね。", translation: "It looks like it's about to rain any second. This cake looks delicious." },
          { text: "このかばんは丈夫そうです。", translation: "This bag looks sturdy." },
        ],
        formation: {
          rule: "Attach そうです to the stem, never to the full dictionary form (that’s L47 hearsay!):",
          rows: [
            { label: "Verbs (ます-stem + そうです)", value: "降ります → 降りそうです · 落ちます → 落ちそうです" },
            { label: "い-adj (drop い + そうです)", value: "おいしい → おいしそうです · いい → よさそうです · ない → なさそうです" },
            { label: "な-adj (stem + そうです)", value: "丈夫 → 丈夫そうです · 幸せ → 幸せそうです" },
          ],
        },
        relatedLessons: [{ label: "Hearsay 〜そうです", unitId: "mnn-47", unitCode: "MNN L47" }],
      },
      {
        pattern: "V-てきます (go do X and come back)",
        summary: "Step out briefly to perform an action and return to your starting point.",
        examples: [
          { text: "ちょっとガソリンを入れてきます。コーヒーを買ってきます。", translation: "I'll go put gas in the car and be right back. I'll go grab coffee." },
        ],
        relatedLessons: [{ label: "て-form", unitId: "mnn-14", unitCode: "MNN L14" }],
      },
    ],
  },
  "mnn-44": {
    unitId: "mnn-44",
    grammarPoints: [
      {
        pattern: "〜すぎます (too much) · 〜やすい / 〜にくい (easy/hard to)",
        summary: "Attach すぎます to V-ます stem or adjective stem for excess (“ate too much / too small”). Attach やすい/にくい to V-ます stem for ease or difficulty.",
        examples: [
          { text: "昨夜はお酒を飲みすぎました。この字は細かすぎます。", translation: "I drank too much last night. This print is too fine." },
          { text: "このペンは書きやすいです。雪の日は道が滑りやすいです。", translation: "This pen is easy to write with. Snowy roads are slippery." },
        ],
        formation: {
          rule: "Attach directly to the verb ます-stem or adjective stem:",
          rows: [
            { label: "〜すぎます (Group 2 verb)", value: "食べます → 食べすぎます · 高い → 高すぎます · 静か → 静かすぎます" },
            { label: "〜やすい / 〜にくい (い-adj)", value: "書きます → 書きやすい / 書きにくい · 分かります → 分かりやすい" },
          ],
          irregulars: "With いい → よすぎます (not いすぎます)!",
        },
      },
      {
        pattern: "い-adj (く) / な-adj・N (に) + します (make / choose)",
        summary: "Deliberately change a state (音を小さくします, 部屋をきれいにします) or make a selection/order (シングルにします, 和食にします).",
        examples: [
          { text: "テレビの音を小さくしてください。昼ごはんは和食にします。", translation: "Please turn the TV volume down. I'll have Japanese food for lunch." },
        ],
        relatedLessons: [{ label: "〜くなります / に なります", unitId: "mnn-19", unitCode: "MNN L19" }],
      },
    ],
  },
  "mnn-45": {
    unitId: "mnn-45",
    grammarPoints: [
      {
        pattern: "〜場合は (in the event that / in case of) and 〜のに (even though)",
        summary: "場合は states formal contingencies or emergency procedures (“in case X happens, do Y”). のに expresses surprise or disappointment when reality contradicts expectation.",
        examples: [
          { text: "会議に遅れる場合は、必ず連絡してください。", translation: "In case you will be late for the meeting, please be sure to contact us." },
          { text: "一生懸命練習したのに、試合に負けてしまいました。", translation: "Even though I practiced with all my effort, I lost the match." },
        ],
        formation: {
          rule: "Connect 場合は like a noun modifier, and のに like んです (な for な-adj and nouns):",
          rows: [
            { label: "〜場合は", value: "V-辞書形 / V-た / V-ない / い-adj / な-adjな / Nの + 場合は" },
            { label: "〜のに (unexpected)", value: "V plain / い-adj + のに · な-adj / N + なのに" },
          ],
          irregulars: "Never follow 〜のに with commands, requests, or intentions. Use 〜ても instead!",
        },
        relatedLessons: [{ label: "〜ても (even if)", unitId: "mnn-25", unitCode: "MNN L25" }],
      },
    ],
  },
  "mnn-46": {
    unitId: "mnn-46",
    grammarPoints: [
      {
        pattern: "〜ところです (exact timing) · 〜たばかりです (just did) · 〜はずです (ought to)",
        summary: "ところです captures a precise moment (about to / right in the middle of / just finished). 〜たばかり expresses subjective recency (“feels like I just...”). 〜はずです states a logical expectation backed by evidence.",
        examples: [
          { text: "ちょうど今から出かけるところです。たった今、バスが出たところです。", translation: "I am just about to head out right now. The bus just left a second ago." },
          { text: "先月日本に来たばかりです。もうすぐ荷物が届くはずです。", translation: "I just came to Japan last month. The parcel ought to arrive very soon." },
        ],
        formation: {
          rule: "Match aspect with ところです, and noun-modifier form with はずです:",
          rows: [
            { label: "About to / Doing / Just finished", value: "V-辞書形 / V-ている / V-た + ところです" },
            { label: "Feels just recently", value: "V-た + ばかりです (can modify a noun: 買ったばかりの靴)" },
            { label: "Logical expectation", value: "V plain / い-adj / な-adjな / Nの + はずです (neg: はずがありません)" },
          ],
        },
      },
    ],
  },
  "mnn-47": {
    unitId: "mnn-47",
    grammarPoints: [
      {
        pattern: "Hearsay (Plain + そうです) vs Sensory inference (〜ようです)",
        summary: "Plain form + そうです reports information heard from another source (often paired with 〜によると). 〜ようです states a deduction based on clues you directly see, hear, or smell (often with どうも).",
        examples: [
          { text: "天気予報によると、明日は晴れるそうです。", translation: "According to the weather forecast, it will be sunny tomorrow." },
          { text: "傘をさしている人が多いので、外は雨が降っているようです。", translation: "Many people have umbrellas up, so it seems to be raining outside." },
        ],
        formation: {
          rule: "Keep だ before hearsay そうです, and swap だ → な/の before sensory ようです:",
          rows: [
            { label: "Hearsay (I heard that...)", value: "V plain / い-adj / な-adjだ / Nだ + そうです" },
            { label: "Sensory inference (It seems...)", value: "V plain / い-adj / な-adjな / Nの + ようです" },
          ],
          irregulars: "Compare L43 おいしそうです (looks delicious to my eyes) vs L47 おいしいそうです (I heard it is delicious)!",
        },
        relatedLessons: [{ label: "Visual 〜そうです", unitId: "mnn-43", unitCode: "MNN L43" }],
      },
      {
        pattern: "声・音・におい・味 + が します",
        summary: "Describe noticing a sound, voice, scent, or taste with がします.",
        examples: [
          { text: "台所からいいにおいがします。外で救急車の音がします。", translation: "There's a nice smell from the kitchen. I hear an ambulance outside." },
        ],
      },
    ],
  },
  "mnn-48": {
    unitId: "mnn-48",
    grammarPoints: [
      {
        pattern: "Causative form (使役形: make / let someone do)",
        summary: "Express making or allowing someone to do something. With intransitive verbs, the doer takes を (子どもを留学させる). With transitive verbs, the doer takes に (子どもに野菜を食べさせる).",
        examples: [
          { text: "先生は生徒に自由に意見を発表させました。", translation: "The teacher let the students freely share their opinions." },
          { text: "娘を好きな大学へ行かせたいです。", translation: "I want to let my daughter go to the university she likes." },
        ],
        formation: {
          rule: "How to build the Causative form (all causative verbs conjugate like Group 2):",
          rows: [
            { label: "Group 1 (u → a + せる)", value: "行く → 行かせる · 休む → 休ませる · 買う → 買わせる (う → わ!)" },
            { label: "Group 2 (る → させる)", value: "食べる → 食べさせる · 見る → 見させる" },
            { label: "Group 3 (irregular)", value: "来る → 来させる (こさせる) · する → させる" },
          ],
        },
      },
      {
        pattern: "V-causative て-form + いただけませんか (politely asking permission)",
        summary: "Soft, polite workplace way to request permission to do something (“Could you kindly let me...?”).",
        examples: [
          { text: "気分が悪いので、今日は早退させていただけませんか。", translation: "I don't feel well, so could you kindly let me leave work early today?" },
        ],
        relatedLessons: [{ label: "〜ていただけませんか", unitId: "mnn-26", unitCode: "MNN L26" }],
      },
    ],
  },
  "mnn-49": {
    unitId: "mnn-49",
    grammarPoints: [
      {
        pattern: "Respectful expressions (尊敬語: elevating the other person's actions)",
        summary: "Elevate actions of teachers, superiors, clients, or guests using (1) passive-style respectful verbs, (2) お + V-ます stem + になります, or (3) special respectful verbs.",
        examples: [
          { text: "先生はもうお帰りになりました。何をお飲みになりますか。", translation: "The teacher has already gone home. What would you like to drink?" },
          { text: "社長は会議室にいらっしゃいます。", translation: "The president is in the meeting room." },
        ],
        formation: {
          rule: "Three pillars of Respectful Japanese (尊敬語):",
          rows: [
            { label: "お + V-ます stem + になります", value: "帰ります → お帰りになります · 読みます → お読みになります" },
            { label: "Polite command (お〜ください)", value: "座ります → お掛けください · 待ちます → お待ちください" },
            { label: "Special respectful verbs", value: "いる/行く/来る → いらっしゃる · 食べる/飲む → 召し上がる · 言う → おっしゃる · する → なさる · 見る → ご覧になる · 知っている → ご存じです" },
          ],
          irregulars: "Never use お〜になります with 1-mora stems (見る, いる, 寝る) or する-verbs. Use special forms or ご〜になります!",
        },
        relatedLessons: [{ label: "Humble (謙譲語)", unitId: "mnn-50", unitCode: "MNN L50" }],
      },
    ],
  },
  "mnn-50": {
    unitId: "mnn-50",
    grammarPoints: [
      {
        pattern: "Humble expressions (謙譲語: lowering your own actions) and 丁寧語",
        summary: "Show respect by humbly describing YOUR OWN actions toward a superior/client using お + V-ます stem + します, ご + する-noun + します, or special humble verbs. Pair with polite ございます / でございます.",
        examples: [
          { text: "私がご案内します。明日またご連絡いたします。", translation: "I will show you around. I will contact you again tomorrow." },
          { text: "昨日いただいた資料を拝見しました。", translation: "I humbly looked over the documents you gave me yesterday." },
        ],
        formation: {
          rule: "Core Humble (謙譲語) and Polite (丁寧語) transformations:",
          rows: [
            { label: "お + V-ます stem + します", value: "持ちます → お持ちします · 送ります → お送りします" },
            { label: "ご + する-noun + します", value: "案内します → ご案内します · 説明します → ご説明します" },
            { label: "Special humble verbs", value: "行く/来る → 参る · いる → おる · 食べる/飲む/もらう → いただく · 言う → 申す · する → いたす · 見る → 拝見する · 聞く/訪問 → 伺う · 会う → お目にかかる · 知る → 存じる" },
          ],
          irregulars: "Never apply 謙譲語 to the OTHER person's actions. 謙譲語 is strictly for yourself or your in-group!",
        },
        relatedLessons: [{ label: "Respectful (尊敬語)", unitId: "mnn-49", unitCode: "MNN L49" }],
      },
    ],
  },
};
