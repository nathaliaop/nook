import type { LessonRecap } from "./lesson-recaps";

export const MNN_LESSON_RECAPS: Record<string, LessonRecap> = {
  "mnn-1": {
    unitId: "mnn-1",
    grammarPoints: [
      {
        pattern: "N1 は N2 です / じゃありません",
        summary: "State identity or affiliation (“N1 is N2”). Add か at the end to turn any sentence into a yes/no question.",
        examples: [
          { text: "わたしは学生です。会社員じゃありません。", translation: "I am a student. I am not a company employee." },
        ],
      },
      {
        pattern: "N も (also) & N1 の N2 (belonging)",
        summary: "も replaces は when the same statement applies to another person or thing; の links an institution or group to a noun.",
        examples: [
          { text: "ミラーさんもIMCの社員です。", translation: "Mr. Miller is also an employee of IMC." },
        ],
      },
    ],
  },
  "mnn-2": {
    unitId: "mnn-2",
    grammarPoints: [
      {
        pattern: "これ・それ・あれ / この・その・あの + N",
        summary: "Point to objects by distance: こ (near speaker), そ (near listener), あ (far from both). これ/それ/あれ stand alone; この/その/あの attach before a noun.",
        examples: [
          { text: "これは辞書です。この本はわたしのです。", translation: "This is a dictionary. This book is mine." },
        ],
      },
      {
        pattern: "N1 の N2 (possession & topic)",
        summary: "Shows ownership (わたしの傘) or what a book/magazine is about (日本語の本).",
        examples: [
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
        summary: "Refer to places by distance. こちら/そちら/あちら are polite equivalents for places, directions, or countries.",
        examples: [
          { text: "お手洗いはあそこです。エレベーターはこちらです。", translation: "The restroom is over there. The elevator is this way." },
        ],
      },
      {
        pattern: "N は いくらですか",
        summary: "Ask the price of an item, or ask where it was made using どこの N.",
        examples: [
          { text: "このワインはどこのですか。いくらですか。", translation: "Where is this wine from? How much is it?" },
        ],
      },
    ],
  },
  "mnn-4": {
    unitId: "mnn-4",
    grammarPoints: [
      {
        pattern: "今 〜時〜分です / Time に V",
        summary: "Use に after specific clock times or days of the week (never after 今, 今日, 毎日).",
        examples: [
          { text: "毎朝7時に起きます。昼休みは12時から1時までです。", translation: "I wake up at 7 every morning. Lunch break is from 12 to 1." },
        ],
      },
      {
        pattern: "V-ます / V-ません / V-ました / V-ませんでした",
        summary: "The 4 polite verb tenses: present/future affirmative & negative, and past affirmative & negative.",
        examples: [
          { text: "きのう勉強しました。おとといは勉強しませんでした。", translation: "I studied yesterday. I didn't study the day before yesterday." },
        ],
      },
    ],
  },
  "mnn-5": {
    unitId: "mnn-5",
    grammarPoints: [
      {
        pattern: "Place へ 行きます・来ます・帰ります",
        summary: "Mark the destination of movement with へ (pronounced e).",
        examples: [
          { text: "日曜日、京都へ行きます。", translation: "I'm going to Kyoto on Sunday." },
        ],
      },
      {
        pattern: "Vehicle で (by means of) & Person と (with)",
        summary: "Use で for transport (歩いて needs no で) and と for companions (一人で needs no と).",
        examples: [
          { text: "友達と新幹線で東京へ行きました。", translation: "I went to Tokyo with a friend by Shinkansen." },
        ],
      },
    ],
  },
  "mnn-6": {
    unitId: "mnn-6",
    grammarPoints: [
      {
        pattern: "Object を V & Place で V",
        summary: "を marks the direct object of an action; で marks the location where an action takes place.",
        examples: [
          { text: "駅のカフェでコーヒーを飲みます。", translation: "I drink coffee at the station café." },
        ],
      },
      {
        pattern: "V-ませんか (invitation) & V-ましょう (let's)",
        summary: "Use V-ませんか to gently invite someone, and V-ましょう to accept or suggest doing something together.",
        examples: [
          { text: "いっしょに昼ごはんを食べませんか。— ええ、食べましょう。", translation: "Won't you have lunch together? — Sure, let's eat." },
        ],
      },
    ],
  },
  "mnn-7": {
    unitId: "mnn-7",
    grammarPoints: [
      {
        pattern: "Tool / Language で V",
        summary: "Marks the tool, utensil, or language used to do something.",
        examples: [
          { text: "はしでごはんを食べます。日本語で手紙を書きます。", translation: "I eat with chopsticks. I write a letter in Japanese." },
        ],
      },
      {
        pattern: "あげます (give) / もらいます (receive)",
        summary: "Person に marks who receives (with あげます) or who gave it to you (with もらいます; から also works for institutions).",
        examples: [
          { text: "母に花をあげました。友達に本をもらいました。", translation: "I gave flowers to my mom. I received a book from a friend." },
        ],
      },
    ],
  },
  "mnn-8": {
    unitId: "mnn-8",
    grammarPoints: [
      {
        pattern: "い-adjectives & な-adjectives",
        summary: "い-adjectives keep い before nouns (高い山) and negate as 〜くないです. な-adjectives take な before nouns (静かな町) and negate as 〜じゃありません.",
        examples: [
          { text: "この町はとても静かです。ここはあまりにぎやかじゃありません。", translation: "This town is very quiet. It isn't very lively here." },
        ],
        formation: {
          rule: "Watch いい (good) — its negative uses よ-:",
          rows: [
            { label: "い-adj negative", value: "高い → 高くないです · いい → よくないです" },
            { label: "な-adj negative", value: "きれい → きれいじゃありません (looks like い, acts like な!)" },
          ],
        },
      },
    ],
  },
  "mnn-9": {
    unitId: "mnn-9",
    grammarPoints: [
      {
        pattern: "N が あります・わかります・好きです・上手です",
        summary: "Possession, understanding, likes, and skills use が (not を) for the object.",
        examples: [
          { text: "わたしは料理が好きです。ひらがながわかります。", translation: "I like cooking. I understand hiragana." },
        ],
      },
      {
        pattern: "Reason から、Result",
        summary: "Connects a reason (“because”) to a result or conclusion.",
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
        pattern: "Place に N が あります (things) / います (people & animals)",
        summary: "State what exists at a location. Use N は Place に あります/います when emphasizing where a known item is.",
        examples: [
          { text: "机の上に本があります。公園に子供がいます。", translation: "There is a book on the desk. There are children in the park." },
        ],
      },
    ],
  },
  "mnn-11": {
    unitId: "mnn-11",
    grammarPoints: [
      {
        pattern: "Counters & Frequency (Period に 〜回)",
        summary: "Place counters directly before the verb (no particle after the counter). Express frequency with Period に Number + 回.",
        examples: [
          { text: "りんごを3つ買いました。1週間に2回ジムへ行きます。", translation: "I bought three apples. I go to the gym twice a week." },
        ],
      },
    ],
  },
  "mnn-12": {
    unitId: "mnn-12",
    grammarPoints: [
      {
        pattern: "Past adjectives (〜かったです / 〜でした)",
        summary: "い-adjectives change final い to かったです (neg: 〜くなかったです). な-adjectives and nouns use でした / じゃありませんでした.",
        examples: [
          { text: "きのうの映画はおもしろかったです。雨で静かでした。", translation: "Yesterday's movie was interesting. It was quiet with the rain." },
        ],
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
        pattern: "N が ほしいです & V-ます stem + たいです",
        summary: "Express what you want to own (ほしい) or want to do (〜たい). 〜たい conjugates just like an い-adjective!",
        examples: [
          { text: "新しいカメラがほしいです。日本へ旅行に行きたいです。", translation: "I want a new camera. I want to go on a trip to Japan." },
        ],
      },
      {
        pattern: "Place へ V-ます stem / N に 行きます",
        summary: "State the purpose of going or coming somewhere.",
        examples: [
          { text: "京都へお寺を見に行きます。", translation: "I'm going to Kyoto to see temples." },
        ],
      },
    ],
  },
  "mnn-14": {
    unitId: "mnn-14",
    grammarPoints: [
      {
        pattern: "V-てください (polite request) & V-ています (ongoing action)",
        summary: "The て-form unlocks polite requests (〜てください), ongoing actions (〜ています), and offers (〜ましょうか).",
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
    ],
  },
  "mnn-15": {
    unitId: "mnn-15",
    grammarPoints: [
      {
        pattern: "V-てもいいです (permission) & V-てはいけません (prohibition)",
        summary: "Ask or grant permission (“may I...?”) and state rules (“must not...”).",
        examples: [
          { text: "ここで写真を撮ってもいいですか。— すみません、撮ってはいけません。", translation: "May I take photos here? — Sorry, you may not." },
        ],
        relatedLessons: [{ label: "て-form", unitId: "mnn-14", unitCode: "MNN L14" }],
      },
      {
        pattern: "V-ています (current state / occupation)",
        summary: "Also describes lasting states or habits: 結婚しています (married), 住んでいます (live), 知っています (know; neg: 知りません).",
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
        pattern: "Chaining actions (V1-て、V2-て、V3) & V1-てから、V2",
        summary: "List sequential actions in time order. 〜てから stresses “after finishing V1, then V2.”",
        examples: [
          { text: "朝起きて、コーヒーを飲んで、会社へ行きます。", translation: "I wake up, drink coffee, and go to work." },
          { text: "仕事が終わってから、映画を見に行きます。", translation: "After work finishes, I'll go see a movie." },
        ],
        relatedLessons: [{ label: "て-form", unitId: "mnn-14", unitCode: "MNN L14" }],
      },
      {
        pattern: "Chaining adjectives (い → くて / な・N → で)",
        summary: "Join two adjectives cleanly in one sentence.",
        examples: [
          { text: "この部屋は広くて明るいです。京都は静かできれいな町です。", translation: "This room is spacious and bright. Kyoto is a quiet, pretty town." },
        ],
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
    ],
  },
  "mnn-18": {
    unitId: "mnn-18",
    grammarPoints: [
      {
        pattern: "V-辞書形 ことができます (can do) & 趣味は V-辞書形 ことです",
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
        pattern: "V-辞書形 / N の + まえに (before doing)",
        summary: "Always uses the dictionary form before まえに — even when the whole sentence is in the past!",
        examples: [
          { text: "寝るまえに、本を読みました。", translation: "Before going to sleep, I read a book." },
        ],
      },
    ],
  },
  "mnn-19": {
    unitId: "mnn-19",
    grammarPoints: [
      {
        pattern: "V-たことがあります (have experienced) & V-たり、V-たりします",
        summary: "Talk about life experiences (〜たことがあります) and list representative activities (“doing things like A and B”).",
        examples: [
          { text: "富士山に登ったことがあります。", translation: "I have climbed Mt. Fuji." },
          { text: "日曜日は本を読んだり、散歩したりします。", translation: "On Sundays I do things like read and take walks." },
        ],
        formation: {
          rule: "The た-form follows the exact same rules as the て-form — just swap て → た and で → だ:",
          rows: [
            { label: "て → た", value: "書いて → 書いた · 食べて → 食べた · 行って → 行った" },
            { label: "で → だ", value: "飲んで → 飲んだ · 急いで → 急いだ" },
          ],
        },
        relatedLessons: [{ label: "て-form", unitId: "mnn-14", unitCode: "MNN L14" }],
      },
      {
        pattern: "い-adj (く) / な-adj・N (に) + なります",
        summary: "Express a natural change of state (“become warmer / become quiet / become a teacher”).",
        examples: [
          { text: "だんだん暖かくなりましたね。", translation: "It's gradually gotten warmer, hasn't it?" },
        ],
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
          { text: "あした東京へ行く？ — うん、行くよ。", translation: "Going to Tokyo tomorrow? — Yeah, I am." },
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
        pattern: "Plain form (no だ) + でしょう？",
        summary: "Seek agreement with a rising intonation (“...right? / isn't it?”).",
        examples: [
          { text: "このパン、おいしいでしょう？", translation: "This bread is delicious, right?" },
        ],
      },
    ],
  },
  "mnn-22": {
    unitId: "mnn-22",
    grammarPoints: [
      {
        pattern: "Plain clause + Noun (noun-modifying clauses)",
        summary: "Put an entire plain-form phrase right before the noun it describes (subject inside the clause uses が, never は; な-adj takes な, noun takes の).",
        examples: [
          { text: "これは母が作ってくれたケーキです。", translation: "This is the cake my mom made for me." },
          { text: "わたしは静かなところに住みたいです。", translation: "I want to live in a quiet place." },
        ],
        relatedLessons: [{ label: "Plain form", unitId: "mnn-20", unitCode: "MNN L20" }],
      },
    ],
  },
  "mnn-23": {
    unitId: "mnn-23",
    grammarPoints: [
      {
        pattern: "Clause + とき (when)",
        summary: "Dictionary form + とき = before/at the start of the action; た-form + とき = after completing the action.",
        examples: [
          { text: "日本へ行くとき、お土産を買いました。", translation: "When going to Japan (before leaving), I bought souvenirs." },
          { text: "日本へ行ったとき、お土産を買いました。", translation: "When I went to Japan (after arriving), I bought souvenirs." },
        ],
        relatedLessons: [{ label: "Plain form", unitId: "mnn-20", unitCode: "MNN L20" }],
      },
      {
        pattern: "V-辞書形 / V-ない + と (automatic result)",
        summary: "Describes inevitable or mechanical results (“whenever you press this, X happens”) and street directions. Never followed by requests or intentions.",
        examples: [
          { text: "このボタンを押すと、お釣りが出ます。", translation: "When you press this button, change comes out." },
        ],
      },
    ],
  },
  "mnn-24": {
    unitId: "mnn-24",
    grammarPoints: [
      {
        pattern: "V-てあげます · V-てくれます · V-てもらいます",
        summary: "Express doing or receiving a favor with clear directionality: あげます (I/someone does for another), くれます (someone kindly does for me), もらいます (I have someone do for me).",
        examples: [
          { text: "友達が駅まで送ってくれました。", translation: "My friend kindly drove me to the station." },
          { text: "先生に作文を直してもらいました。", translation: "I had my teacher correct my essay." },
        ],
        relatedLessons: [
          { label: "あげます・もらいます", unitId: "mnn-7", unitCode: "MNN L7" },
          { label: "て-form", unitId: "mnn-14", unitCode: "MNN L14" },
        ],
      },
    ],
  },
  "mnn-25": {
    unitId: "mnn-25",
    grammarPoints: [
      {
        pattern: "Plain past + ら (〜たら: if / when)",
        summary: "The most versatile conditional in Japanese — works for “if”, “when (after X happens)”, and can be followed by requests, wishes, or plans.",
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
          { text: "どうしたんですか。— ちょっと頭が痛いんです。", translation: "What's wrong? — My head hurts a little." },
        ],
        relatedLessons: [{ label: "Plain form", unitId: "mnn-20", unitCode: "MNN L20" }],
      },
      {
        pattern: "V-ていただけませんか & 〜たらいいですか",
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
        pattern: "見えます・聞こえます & 〜しか + negative",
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
        summary: "Two actions done simultaneously by the same person; V2 is the main action.",
        examples: [
          { text: "音楽を聴きながら、料理を作ります。", translation: "I cook while listening to music." },
        ],
      },
      {
        pattern: "Plain form + し、Plain form + し (listing reasons)",
        summary: "Stack multiple reasons or qualities cleanly (“and what's more...”); particles like が/を often shift to も.",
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
        pattern: "Transitive V-てあります (done on purpose & left in state)",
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
        pattern: "V-辞書形 / V-ない + つもりです & 予定です",
        summary: "つもりです expresses a firm personal plan/intention; 予定です expresses an official schedule or planned event.",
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
        summary: "Express probability: でしょう = fairly likely (often with たぶん); かもしれません = uncertain possibility (“might”).",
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
        summary: "Direct commands — mostly encountered on traffic signs, cheering at sports, emergencies, or quoted speech.",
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
        summary: "Direct prohibitions (“Don’t do X!”) — built cleanly from the dictionary form + な for every verb group.",
        examples: [
          { text: "ここに車を止めるな。", translation: "Do not park here." },
          { text: "危ないから、触るな！", translation: "It's dangerous, don't touch it!" },
        ],
        formation: {
          rule: "How to build the Prohibitive form (禁止形):",
          rows: [
            { label: "Group 1 (Dictionary + な)", value: "入る → 入るな · 触る → 触るな · 行く → 行くな" },
            { label: "Group 2 (Dictionary + な)", value: "止める → 止めるな · 食べる → 食べるな · 開ける → 開けるな" },
            { label: "Group 3 (Dictionary + な)", value: "する → するな · 来る → 来るな (くるな — never こな)" },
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
        pattern: "V-た / N の + あとで (after) & V-ないで (without doing)",
        summary: "あとで marks sequential order clearly; 〜ないで means doing B without doing A (or doing B instead of A).",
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
        pattern: "Conditional form (〜ば) & Topic conditional (〜なら)",
        summary: "〜ば states a general or hypothetical condition (“if X, then Y”); 〜なら picks up on a topic the listener just mentioned (“if it's X you're talking about...”).",
        examples: [
          { text: "春になれば、桜が咲きます。京都へ行くなら、秋がいいですよ。", translation: "When spring comes, cherry blossoms bloom. If you're going to Kyoto, autumn is lovely." },
        ],
        formation: {
          rule: "How to build the ば-conditional:",
          rows: [
            { label: "Group 1 (u → e + ば)", value: "行く → 行けば · 読む → 読めば" },
            { label: "Group 2 (る → れば)", value: "食べる → 食べれば · 見る → 見れば" },
            { label: "Group 3 / い-adj / Negative", value: "来る → 来れば · する → すれば · 安い → 安ければ · 行かない → 行かなければ" },
          ],
        },
        relatedLessons: [{ label: "〜たら conditional", unitId: "mnn-25", unitCode: "MNN L25" }],
      },
    ],
  },
  "mnn-36": {
    unitId: "mnn-36",
    grammarPoints: [
      {
        pattern: "V-辞書形 / V-ない + ように (so that)",
        summary: "Express a goal using non-volitional verbs (potential, わかる, 忘れない).",
        examples: [
          { text: "忘れないように、メモを書いておきます。", translation: "I'll jot down a note so I don't forget." },
        ],
      },
      {
        pattern: "〜ようになります (become able / start to) & 〜ようにしています (make a habit of)",
        summary: "ようになります describes gradual change in ability or habit; ようにしています describes an intentional daily effort.",
        examples: [
          { text: "毎日少しずつ漢字を書くようにしています。", translation: "I make a point of writing a little kanji every day." },
        ],
      },
    ],
  },
  "mnn-37": {
    unitId: "mnn-37",
    grammarPoints: [
      {
        pattern: "Passive form (受け身形)",
        summary: "Focus on the person/thing affected by an action (Person に V-passive). Also used for historical facts or discoveries (〜によって).",
        examples: [
          { text: "先生にほめられました。電車の中で足を踏まれました。", translation: "I was praised by my teacher. My foot got stepped on in the train." },
        ],
        formation: {
          rule: "How to build the Passive form (all passive verbs conjugate like Group 2!):",
          rows: [
            { label: "Group 1 (u → a + れる)", value: "書く → 書かれる · 踏む → 踏まれる · 言う → 言われる (う → わ!)" },
            { label: "Group 2 (る → られる)", value: "食べる → 食べられる · ほめる → ほめられる" },
            { label: "Group 3 (irregular)", value: "来る → 来られる (こられる) · する → される" },
          ],
        },
      },
    ],
  },
  "mnn-38": {
    unitId: "mnn-38",
    grammarPoints: [
      {
        pattern: "Nominalizer の (V-plain のは・のが・のを)",
        summary: "Turns a verb clause into a noun smoothly, especially before adjectives (おもしろい, 好き, 上手) or verbs like 忘れました / 知っています.",
        examples: [
          { text: "花を育てるのは楽しいです。牛乳を買うのを忘れました。", translation: "Growing flowers is fun. I forgot to buy milk." },
        ],
        relatedLessons: [{ label: "Plain form", unitId: "mnn-20", unitCode: "MNN L20" }],
      },
    ],
  },
  "mnn-39": {
    unitId: "mnn-39",
    grammarPoints: [
      {
        pattern: "Cause & emotion (V-て / Adj-くて / N で) & 〜ので",
        summary: "て-form links a trigger directly to a feeling or uncontrollable result (聞いて安心しました). 〜ので gives a softer, more polite reason than から.",
        examples: [
          { text: "ニュースを聞いてびっくりしました。雨なので、タクシーで帰ります。", translation: "I was surprised to hear the news. Since it's raining, I'll take a taxi home." },
        ],
        relatedLessons: [{ label: "て-form", unitId: "mnn-14", unitCode: "MNN L14" }],
      },
    ],
  },
  "mnn-40": {
    unitId: "mnn-40",
    grammarPoints: [
      {
        pattern: "Embedded questions (Question word ... か / 〜かどうか)",
        summary: "Embed a question inside another sentence using plain form (no だ) + か (for wh-questions) or かどうか (for yes/no “whether or not”).",
        examples: [
          { text: "いつ届くか調べてみます。時間があるかどうかわかりません。", translation: "I'll check when it arrives. I don't know whether I have time." },
        ],
      },
      {
        pattern: "V-てみます (try doing)",
        summary: "Try something out to see what it's like.",
        examples: [
          { text: "新しいレシピを作ってみました。", translation: "I tried making a new recipe." },
        ],
        relatedLessons: [{ label: "て-form", unitId: "mnn-14", unitCode: "MNN L14" }],
      },
    ],
  },
  "mnn-41": {
    unitId: "mnn-41",
    grammarPoints: [
      {
        pattern: "Polite giving & receiving (いただきます · くださいます · やります)",
        summary: "Humble/respectful upgrades to もらいます (→ いただきます) and くれます (→ くださいます) when speaking with teachers, elders, or colleagues.",
        examples: [
          { text: "先生に本をいただきました。部長が手伝ってくださいました。", translation: "I received a book from my teacher. The manager kindly helped me." },
        ],
        relatedLessons: [{ label: "てあげます・くれます・もらいます", unitId: "mnn-24", unitCode: "MNN L24" }],
      },
    ],
  },
  "mnn-42": {
    unitId: "mnn-42",
    grammarPoints: [
      {
        pattern: "Purpose (V-辞書形 / N の + ために) & Usage (V-辞書形 + のに)",
        summary: "ために expresses deliberate purpose (“in order to / for the sake of”); のに pairs with useful/convenient/takes-time adjectives and verbs.",
        examples: [
          { text: "健康のために毎日歩いています。このアプリは漢字を覚えるのに便利です。", translation: "I walk every day for my health. This app is convenient for memorizing kanji." },
        ],
      },
    ],
  },
  "mnn-43": {
    unitId: "mnn-43",
    grammarPoints: [
      {
        pattern: "Visual appearance (V-ます stem / Adj stem + そうです)",
        summary: "Looks like something is about to happen (雨が降りそう) or looks a certain quality (おいしそう). Exceptions: いい → よさそう, ない → なさそう.",
        examples: [
          { text: "今にも雨が降りそうです。このケーキはおいしそうですね。", translation: "It looks like it's about to rain any second. This cake looks delicious." },
        ],
      },
      {
        pattern: "V-てきます (go do X and come back)",
        summary: "Step out briefly to do something and return.",
        examples: [
          { text: "ちょっとコーヒーを買ってきます。", translation: "I'll just go grab a coffee and be right back." },
        ],
      },
    ],
  },
  "mnn-44": {
    unitId: "mnn-44",
    grammarPoints: [
      {
        pattern: "〜すぎます (too much) · 〜やすい / にくい (easy/hard to) · 〜にします (decide on)",
        summary: "Attach すぎます and やすい/にくい directly to the V-ます stem (or adjective stem for すぎます).",
        examples: [
          { text: "このペンは書きやすいです。今日は温かいお茶にします。", translation: "This pen is easy to write with. I'll have hot tea today." },
        ],
      },
    ],
  },
  "mnn-45": {
    unitId: "mnn-45",
    grammarPoints: [
      {
        pattern: "〜ばあいは (in the event that) & 〜のに (even though — unexpected)",
        summary: "ばあいは handles formal contingencies (“in case of...”); のに carries surprise or mild frustration when the outcome contradicts expectations.",
        examples: [
          { text: "遅れるばあいは、連絡してください。約束したのに、来ませんでした。", translation: "In case you're late, please let me know. Even though he promised, he didn't come." },
        ],
      },
    ],
  },
  "mnn-46": {
    unitId: "mnn-46",
    grammarPoints: [
      {
        pattern: "〜ところです (about to / in the middle of / just finished) · 〜ばかり · 〜はずです",
        summary: "ところです pinpoints exact timing (辞書形 / ている / た); 〜たばかり = feels like just recently; 〜はずです = logical expectation (“ought to be”).",
        examples: [
          { text: "今、出かけたところです。もうすぐ届くはずです。", translation: "I've just stepped out. It ought to arrive very soon." },
        ],
      },
    ],
  },
  "mnn-47": {
    unitId: "mnn-47",
    grammarPoints: [
      {
        pattern: "Hearsay (Plain + そうです) vs Sensory impression (〜ようです)",
        summary: "Plain form + そうです reports what you heard (“I heard that...”); ようです states an inference from clues you see/hear/smell.",
        examples: [
          { text: "天気予報によると、明日は晴れるそうです。誰か来たようです。", translation: "According to the forecast, it'll be sunny tomorrow. It seems someone came." },
        ],
        relatedLessons: [{ label: "Visual 〜そうです", unitId: "mnn-43", unitCode: "MNN L43" }],
      },
    ],
  },
  "mnn-48": {
    unitId: "mnn-48",
    grammarPoints: [
      {
        pattern: "Causative form (使役形: make / let someone do)",
        summary: "Express making or allowing someone to do something. Pair with 〜ていただけませんか to politely ask permission (“could you let me...?”).",
        examples: [
          { text: "少し休ませていただけませんか。", translation: "Could you please let me rest for a bit?" },
        ],
        formation: {
          rule: "How to build the Causative form (conjugates like Group 2):",
          rows: [
            { label: "Group 1 (u → a + せる)", value: "行く → 行かせる · 休む → 休ませる · 買う → 買わせる" },
            { label: "Group 2 (る → させる)", value: "食べる → 食べさせる · 見る → 見させる" },
            { label: "Group 3 (irregular)", value: "来る → 来させる (こさせる) · する → させる" },
          ],
        },
      },
    ],
  },
  "mnn-49": {
    unitId: "mnn-49",
    grammarPoints: [
      {
        pattern: "Respectful expressions (尊敬語: elevating the other person's actions)",
        summary: "Use お + V-ます stem + になります, special respectful verbs (いらっしゃる, おっしゃる, 召し上がる), or passive-style respectful forms when talking about teachers, clients, or elders.",
        examples: [
          { text: "先生はもうお帰りになりました。何をお飲みになりますか。", translation: "The teacher has already gone home. What would you like to drink?" },
        ],
      },
    ],
  },
  "mnn-50": {
    unitId: "mnn-50",
    grammarPoints: [
      {
        pattern: "Humble expressions (謙譲語: lowering your own actions)",
        summary: "Use お + V-ます stem + します (or ご + する-noun + します) and special humble verbs (参る, 申す, いたす, 拝見する) for your own actions toward someone you respect.",
        examples: [
          { text: "私がご案内します。明日またご連絡いたします。", translation: "I will show you around. I will contact you again tomorrow." },
        ],
        relatedLessons: [{ label: "Respectful (尊敬語)", unitId: "mnn-49", unitCode: "MNN L49" }],
      },
    ],
  },
};
