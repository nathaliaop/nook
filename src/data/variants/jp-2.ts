import type { ExerciseVariantsRegistry } from "@/lib/exercise-variants";

/**
 * Curated rotating grammar variants for Japanese batch jp-2 (55 cards).
 * Covers MNN Lessons 1 to 24.
 *
 * Each entry supplies 2 additional variants (3 total prompts per card including
 * the original primary payload). Rotation advances strictly on Right answers.
 */
export const JP_VARIANTS_2: ExerciseVariantsRegistry = {
  // ── MNN 5: Particle で (transport) ─────────────────────────────────────────
  "mnn5-cloze-he-de": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Fill in the particle for transport (“by subway”)",
        before: "毎朝、地下鉄",
        baseVerb: "particle (means of transport)",
        after: "会社へ行きます。",
        acceptedAnswers: ["で"],
        answerDisplay: "で",
        explanation:
          "Use で after any vehicle or means of transportation (地下鉄で, 電車で, タクシーで).",
      },
      {
        cue: "Fill in the particle for transport (“by airplane”)",
        before: "夏休みに家族と飛行機",
        baseVerb: "particle (means of transport)",
        after: "北海道へ行きました。",
        acceptedAnswers: ["で"],
        answerDisplay: "で",
        explanation:
          "で marks the vehicle used to travel to a destination (飛行機で北海道へ行きました).",
      },
    ],
  },

  // ── MNN 7: Particle で (tool / language) ───────────────────────────────────
  "mnn7-cloze-tool-de": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Fill in the particle for tool/utensil (“eat ramen with chopsticks”)",
        before: "わたしははし",
        baseVerb: "particle (tool)",
        after: "ラーメンを食べます。",
        acceptedAnswers: ["で"],
        answerDisplay: "で",
        explanation:
          "で marks the tool or utensil used to carry out an action (はしで食べます, スプーンで食べます).",
      },
      {
        cue: "Fill in the particle for language (“write a report in English”)",
        before: "昨日、英語",
        baseVerb: "particle (language)",
        after: "レポートを書きました。",
        acceptedAnswers: ["で"],
        answerDisplay: "で",
        explanation:
          "Use で after a language name when speaking, writing, or reading in that language (英語で書きました).",
      },
    ],
  },

  // ── MNN 7: もう V-ましたか → いいえ、まだです ───────────────────────────────
  "mnn7-nuance-mou-mada": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Your friend asks 「もう宿題をしましたか。」 You have not finished it yet, but you plan to do it tonight. How do you reply?",
        options: [
          {
            text: "いいえ、しませんでした。",
            correct: false,
            explanation:
              "しませんでした sounds like you chose not to do it at all rather than “not yet”.",
          },
          {
            text: "いいえ、まだです。",
            correct: true,
            explanation:
              "いいえ、まだです is the natural answer to もう〜ましたか when you still intend to do it.",
          },
        ],
      },
      {
        prompt:
          "Someone asks 「もう新幹線の切符を買いましたか。」 You plan to buy it later today. Which answer fits best?",
        options: [
          {
            text: "いいえ、まだです。これから買います。",
            correct: true,
            explanation:
              "いいえ、まだです pairs naturally with これから買います (“Not yet, I will buy it soon”).",
          },
          {
            text: "いいえ、買いませんでした。これから買います。",
            correct: false,
            explanation:
              "買いませんでした closes the action in the past and clashes with saying “not yet”.",
          },
        ],
      },
    ],
  },

  // ── MNN 8: な-adjectives ending in い (きれい, 有名) ───────────────────────
  "mnn8-nuance-kirei-neg": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence correctly uses 有名 (ゆうめい, “famous”) before a noun and in the negative?",
        options: [
          {
            text: "有名なレストランですね。でも、あまり高くないです。",
            correct: true,
            explanation:
              "有名 is a な-adjective (有名なレストラン), while 高い is an い-adjective (高くないです).",
          },
          {
            text: "有名レストランですね。でも、あまり高じゃありません。",
            correct: false,
            explanation:
              "有名 needs な before a noun, and 高い is an い-adjective so its negative is 高くないです.",
          },
        ],
      },
      {
        prompt:
          "How do you say “That hotel is not very clean, and it is not a quiet place”?",
        options: [
          {
            text: "あのホテルはあまりきれくないです。そして、静か所じゃありません。",
            correct: false,
            explanation:
              "Both きれい and 静か are な-adjectives: negate with じゃありません and link to nouns with な.",
          },
          {
            text: "あのホテルはあまりきれいじゃありません。そして、静かな所じゃありません。",
            correct: true,
            explanation:
              "きれい negates as きれいじゃありません, and 静か takes な before the noun 所.",
          },
        ],
      },
    ],
  },

  // ── MNN 8: Irregular adjective いい (negative) ─────────────────────────────
  "mnn8-cloze-ii-neg": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Put irregular adjective いい into the polite negative (“This coffee isn’t very good”)",
        before: "このコーヒーはあまり味が",
        baseVerb: "いい (negative)",
        after: "。",
        acceptedAnswers: ["よくないです", "良くないです"],
        answerDisplay: "よくないです",
        explanation:
          "いい always conjugates from the stem よ- (よくないです, never いくないです).",
      },
      {
        cue: "Put irregular adjective いい into the polite negative (“My health isn’t very good today”)",
        before: "今日は体の調子があまり",
        baseVerb: "いい (negative)",
        after: "。",
        acceptedAnswers: ["よくないです", "良くないです"],
        answerDisplay: "よくないです",
        explanation:
          "Use the よ- stem for all conjugated forms of いい: よくないです (negative), よかったです (past).",
      },
    ],
  },

  // ── MNN 9: Particle が with わかります / 好きです / 上手です ────────────────
  "mnn9-nuance-ga-suki": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence correctly says “I like Japanese music very much”?",
        options: [
          {
            text: "わたしは日本の音楽をとても好きです。",
            correct: false,
            explanation:
              "好きです is a な-adjective predicate and marks its target with が, not を.",
          },
          {
            text: "わたしは日本の音楽がとても好きです。",
            correct: true,
            explanation:
              "好きです, きらいです, 上手です, and わかります all mark their object with が.",
          },
        ],
      },
      {
        prompt:
          "How do you say “Sato is good at tennis” with the right particle?",
        options: [
          {
            text: "佐藤さんはテニスが上手です。",
            correct: true,
            explanation:
              "Skill adjectives like 上手です and 下手です always mark the activity with が.",
          },
          {
            text: "佐藤さんはテニスを上手です。",
            correct: false,
            explanation:
              "Do not use を with 上手です. Mark the skill or activity with が.",
          },
        ],
      },
    ],
  },

  // ── MNN 9: Reason clause から ──────────────────────────────────────────────
  "mnn9-cloze-kara": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Connect the reason (“Because I am busy today, I cannot go to the party”)",
        before: "今日は忙しいです",
        baseVerb: "because",
        after: "、パーティーへ行きません。",
        acceptedAnswers: ["から"],
        answerDisplay: "から",
        explanation:
          "Place から directly after the reason clause ([Reason] から、[Result]).",
      },
      {
        cue: "Connect the reason (“Because I like coffee, I drink it every morning”)",
        before: "コーヒーが好きです",
        baseVerb: "because",
        after: "、毎朝飲みます。",
        acceptedAnswers: ["から"],
        answerDisplay: "から",
        explanation:
          "から links a stated cause (コーヒーが好きです) to the resulting action (毎朝飲みます).",
      },
    ],
  },

  // ── MNN 11: Counter word order ─────────────────────────────────────────────
  "mnn11-nuance-counter-order": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "How do you naturally say “I bought two stamps at the post office”?",
        options: [
          {
            text: "郵便局で切手を二枚を買いました。",
            correct: false,
            explanation:
              "Never place a second を after the counter 二枚.",
          },
          {
            text: "郵便局で切手を二枚買いました。",
            correct: true,
            explanation:
              "The counter (二枚) goes right before the verb with no particle attached.",
          },
        ],
      },
      {
        prompt:
          "Which sentence correctly says “There are four students in the classroom”?",
        options: [
          {
            text: "教室に学生が四人います。",
            correct: true,
            explanation:
              "Place the counter (四人) directly before います without adding another が.",
          },
          {
            text: "教室に学生が四人がいます。",
            correct: false,
            explanation:
              "Do not repeat が after the counter 四人. Keep it directly before the verb.",
          },
        ],
      },
    ],
  },

  // ── MNN 11: Frequency [Period] に [Number] 回 ──────────────────────────────
  "mnn11-cloze-frequency": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Fill in the particle for frequency (“once a month”)",
        before: "一か月",
        baseVerb: "particle (per period)",
        after: "一回、両親に電話をかけます。",
        acceptedAnswers: ["に"],
        answerDisplay: "に",
        explanation:
          "Use [Period] に [Number] 回 to express how often something happens.",
      },
      {
        cue: "Fill in the particle for frequency (“three times a day”)",
        before: "一日",
        baseVerb: "particle (per period)",
        after: "三回、薬を飲みます。",
        acceptedAnswers: ["に"],
        answerDisplay: "に",
        explanation:
          "に marks the time period in frequency expressions (一日に三回, 一年に二回).",
      },
    ],
  },

  // ── MNN 12: い-adjective polite past ───────────────────────────────────────
  "mnn12-cloze-past-adj": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Put 楽しい into the polite past (“Last week’s trip was very fun”)",
        before: "先週の旅行はとても",
        baseVerb: "楽しい (past)",
        after: "。",
        acceptedAnswers: ["楽しかったです", "たのしかったです"],
        answerDisplay: "楽しかったです (たのしかったです)",
        explanation:
          "Drop the final い of an い-adjective and add かったです for polite past (楽しい → 楽しかったです).",
      },
      {
        cue: "Put 寒い into the polite past (“Yesterday was very cold”)",
        before: "きのうはとても",
        baseVerb: "寒い (past)",
        after: "。",
        acceptedAnswers: ["寒かったです", "さむかったです"],
        answerDisplay: "寒かったです (さむかったです)",
        explanation:
          "For い-adjectives, replace final い with かったです (寒い → 寒かったです).",
      },
    ],
  },

  // ── MNN 13: V-ます stem + たいです ─────────────────────────────────────────
  "mnn13-cloze-tai": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Say “I want to eat sushi” using V-ます stem + たいです",
        before: "今晩、おすしを",
        baseVerb: "食べます + want to",
        after: "。",
        acceptedAnswers: ["食べたいです", "たべたいです"],
        answerDisplay: "食べたいです (たべたいです)",
        explanation:
          "Drop ます and attach たいです (食べます → 食べたいです).",
      },
      {
        cue: "Say “I want to buy a new camera” using V-ます stem + たいです",
        before: "ボーナスで新しいカメラを",
        baseVerb: "買います + want to",
        after: "。",
        acceptedAnswers: ["買いたいです", "かいたいです"],
        answerDisplay: "買いたいです (かいたいです)",
        explanation:
          "Attach たいです to the ます-stem (買います → 買いたいです).",
      },
    ],
  },

  // ── MNN 13: Purpose of movement V-ます stem + に 行きます ──────────────────
  "mnn13-nuance-purpose-ni": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence correctly says “I will go to the library to borrow a book”?",
        options: [
          {
            text: "図書館へ本を借りるに行きます。",
            correct: false,
            explanation:
              "Never attach に to the dictionary form (借りる). Use the ます-stem (借り).",
          },
          {
            text: "図書館へ本を借りに行きます。",
            correct: true,
            explanation:
              "Attach に to the V-ます stem (借ります → 借り) before 行きます to state the purpose.",
          },
        ],
      },
      {
        prompt:
          "How do you say “I came to Japan to study architecture”?",
        options: [
          {
            text: "日本へ建築を勉強しに来ました。",
            correct: true,
            explanation:
              "Use the ます-stem (勉強します → 勉強し) + に + 来ました (or 建築の勉強に来ました).",
          },
          {
            text: "日本へ建築を勉強するに来ました。",
            correct: false,
            explanation:
              "Do not use the dictionary form 勉強する before に 来ました. Use 勉強しに.",
          },
        ],
      },
    ],
  },

  // ── MNN 14: V-てください ───────────────────────────────────────────────────
  "mnn14-cloze-te-request": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Put 書く into the て-form for a polite request (“Please write your name here”)",
        before: "ここにお名前を",
        baseVerb: "書きます + てください",
        after: "。",
        acceptedAnswers: ["書いてください", "かいてください"],
        answerDisplay: "書いてください (かいてください)",
        explanation:
          "Group I verbs ending in き change to いて (書きます → 書いて) before ください.",
      },
      {
        cue: "Put 待つ into the て-form for a polite request (“Please wait a moment”)",
        before: "すみません、ちょっと",
        baseVerb: "待ちます + てください",
        after: "。",
        acceptedAnswers: ["待ってください", "まってください"],
        answerDisplay: "待ってください (まってください)",
        explanation:
          "Group I verbs ending in ち change to って (待ちます → 待って) before ください.",
      },
    ],
  },

  // ── MNN 15: 知っています → 知りません ──────────────────────────────────────
  "mnn15-nuance-shirimasen": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "A coworker asks 「新しいレストランの場所を知っていますか。」 You do not know. Which reply is correct?",
        options: [
          {
            text: "いいえ、知っていません。",
            correct: false,
            explanation:
              "知っていません is not used in Japanese. The negative of 知っています is always 知りません.",
          },
          {
            text: "いいえ、知りません。",
            correct: true,
            explanation:
              "知っています (“I know”) always negates to 知りません (“I don’t know”).",
          },
        ],
      },
      {
        prompt:
          "Someone asks 「木村さんのメールアドレスを知っていますか。」 How do you answer “No, I don’t know it”?",
        options: [
          {
            text: "すみません、知りません。",
            correct: true,
            explanation:
              "Always use 知りません to say you do not know a fact, person, or piece of information.",
          },
          {
            text: "すみません、知っていません。",
            correct: false,
            explanation:
              "Avoid 知っていません. Pair 知っています with its standard negative 知りません.",
          },
        ],
      },
    ],
  },

  // ── MNN 16: Adjective て-chaining ──────────────────────────────────────────
  "mnn16-cloze-adj-chain": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Chain い-adjective 安い (“This restaurant is cheap and delicious”)",
        before: "このレストランは",
        baseVerb: "安い (て-chain)",
        after: "おいしいです。",
        acceptedAnswers: ["安くて", "やすくて"],
        answerDisplay: "安くて (やすくて)",
        explanation:
          "い-adjectives drop final い and add くて to link two adjectives (安い → 安くて).",
      },
      {
        cue: "Chain い-adjective 軽い (“This laptop is light and convenient”)",
        before: "このパソコンは",
        baseVerb: "軽い (て-chain)",
        after: "便利です。",
        acceptedAnswers: ["軽くて", "かるくて"],
        answerDisplay: "軽くて (かるくて)",
        explanation:
          "Replace final い with くて to chain onto the next adjective (軽い → 軽くて).",
      },
    ],
  },

  // ── MNN 17: まで vs までに ─────────────────────────────────────────────────
  "mnn17-nuance-made-madeni": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence expresses a deadline (“Please return this book by next Monday”)?",
        options: [
          {
            text: "来週の月曜日までこの本を返してください。",
            correct: false,
            explanation:
              "まで means continuously until a time, not a deadline for a one-time action like returning a book.",
          },
          {
            text: "来週の月曜日までにこの本を返してください。",
            correct: true,
            explanation:
              "までに marks a deadline (“by Monday”) by which an action must be completed.",
          },
        ],
      },
      {
        prompt:
          "Which sentence says you will continuously stay at the office until 6:00 PM?",
        options: [
          {
            text: "今日は六時まで会社にいます。",
            correct: true,
            explanation:
              "まで marks the endpoint of a continuous state or action (“until 6:00”).",
          },
          {
            text: "今日は六時までに会社にいます。",
            correct: false,
            explanation:
              "までに marks a deadline for a point action (like arriving), not staying continuously until 6:00.",
          },
        ],
      },
    ],
  },

  // ── MNN 18: V-辞書形 + まえに ──────────────────────────────────────────────
  "mnn18-cloze-maeni": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use dictionary form before まえに (“Before eating dinner, I washed my hands”)",
        before: "晩ごはんを",
        baseVerb: "食べます + before",
        after: "、手を洗いました。",
        acceptedAnswers: ["食べるまえに", "食べる前に", "たべるまえに"],
        answerDisplay: "食べるまえに (たべるまえに)",
        explanation:
          "Always use the dictionary form before まえに (食べるまえに), even when the main clause is past tense.",
      },
      {
        cue: "Use dictionary form before まえに (“Before coming to Japan, I studied kanji”)",
        before: "日本へ",
        baseVerb: "来ます + before",
        after: "、少し漢字を勉強しました。",
        acceptedAnswers: ["来るまえに", "来る前に", "くるまえに"],
        answerDisplay: "来るまえに (くるまえに)",
        explanation:
          "The verb before まえに is always dictionary form (来るまえに), never past tense (来た).",
      },
    ],
  },

  // ── MNN 19: なります (い-adj → くなります, な-adj/N → になります) ───────────
  "mnn19-nuance-narimasu": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "How do you say “My room has become clean”?",
        options: [
          {
            text: "部屋がきれくなりました。",
            correct: false,
            explanation:
              "きれい is a な-adjective despite ending in い, so it takes になります (not くなります).",
          },
          {
            text: "部屋がきれいになりました。",
            correct: true,
            explanation:
              "な-adjectives and nouns attach になります (きれいになりました).",
          },
        ],
      },
      {
        prompt:
          "How do you say “The days have gotten shorter”?",
        options: [
          {
            text: "日が短くなりましたね。",
            correct: true,
            explanation:
              "い-adjectives drop い and take くなります before なります (短い → 短くなりました).",
          },
          {
            text: "日が短いになりましたね。",
            correct: false,
            explanation:
              "い-adjectives change い to く before なります, never using に.",
          },
        ],
      },
    ],
  },

  // ── MNN 20: Plain past negative (〜なかった) ───────────────────────────────
  "mnn20-cloze-plain-past-neg": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Convert 食べませんでした to plain casual form (“I didn’t eat breakfast today”)",
        before: "今朝、朝ごはんを",
        baseVerb: "食べませんでした (plain)",
        after: "んだ。",
        acceptedAnswers: ["食べなかった", "たべなかった"],
        answerDisplay: "食べなかった (たべなかった)",
        explanation:
          "Change ない to なかった for plain past negative (食べない → 食べなかった).",
      },
      {
        cue: "Convert 見ませんでした to plain casual form (“I didn’t watch the news yesterday”)",
        before: "きのう、ニュースを",
        baseVerb: "見ませんでした (plain)",
        after: "よ。",
        acceptedAnswers: ["見なかった", "みなかった"],
        answerDisplay: "見なかった (みなかった)",
        explanation:
          "Plain past negative replaces the final い of the ない-form with かった (見ない → 見なかった).",
      },
    ],
  },

  // ── MNN 21: Plain form + と思います ────────────────────────────────────────
  "mnn21-cloze-to-omou": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Quote a plain-form opinion (“I think this train is convenient”)",
        before: "この電車は",
        baseVerb: "便利です + I think",
        after: "。",
        acceptedAnswers: ["便利だと思います", "べんりだと思います", "べんりだとおもいます"],
        answerDisplay: "便利だと思います (べんりだとおもいます)",
        explanation:
          "な-adjectives and nouns keep だ before と思います (便利だと思います).",
      },
      {
        cue: "Quote a plain-form opinion (“I think Tanaka will come to the meeting”)",
        before: "田中さんは会議に",
        baseVerb: "来ます + I think",
        after: "。",
        acceptedAnswers: ["来ると思います", "くると思います", "くるとおもいます"],
        answerDisplay: "来ると思います (くるとおもいます)",
        explanation:
          "Use the plain form (来ます → 来る) right before と思います.",
      },
    ],
  },

  // ── MNN 21: Event location で あります vs static に あります ───────────────
  "mnn21-nuance-event-de": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "“There will be a concert at the park tomorrow.” Which location particle fits an event?",
        options: [
          {
            text: "あした、公園にコンサートがあります。",
            correct: false,
            explanation:
              "に marks where static objects exist. Events being held take で.",
          },
          {
            text: "あした、公園でコンサートがあります。",
            correct: true,
            explanation:
              "When あります means an event takes place, mark the venue with で.",
          },
        ],
      },
      {
        prompt:
          "“There is a big meeting in Tokyo next month.” Which sentence is correct?",
        options: [
          {
            text: "来月、東京で大きい会議があります。",
            correct: true,
            explanation:
              "A meeting (会議) is an event being held, so its venue takes で.",
          },
          {
            text: "来月、東京に大きい会議があります。",
            correct: false,
            explanation:
              "Use で rather than に when stating where a scheduled event is held.",
          },
        ],
      },
    ],
  },

  // ── MNN 22: Subject が inside noun-modifying clause ─────────────────────────
  "mnn22-nuance-modifier-ga": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence correctly says “This is the photo that my friend took”?",
        options: [
          {
            text: "これは友達は撮った写真です。",
            correct: false,
            explanation:
              "Do not use は for the subject inside a noun-modifying clause. Switch to が.",
          },
          {
            text: "これは友達が撮った写真です。",
            correct: true,
            explanation:
              "Inside a clause modifying a noun (友達が撮った写真), the subject must take が.",
          },
        ],
      },
      {
        prompt:
          "How do you say “The book that Yamada gave me was very interesting”?",
        options: [
          {
            text: "山田さんがくれた本はとてもおもしろかったです。",
            correct: true,
            explanation:
              "The subject inside the modifying clause takes が (山田さんがくれた本), while the main topic takes は.",
          },
          {
            text: "山田さんはくれた本はとてもおもしろかったです。",
            correct: false,
            explanation:
              "Replace は with が inside the modifying clause before 本.",
          },
        ],
      },
    ],
  },

  // ── MNN 23: V-辞書形 vs V-た + とき ────────────────────────────────────────
  "mnn23-cloze-toki-tense": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose dictionary form vs た-form: “When going out (before leaving the house), I always turn off the lights”",
        before: "うちを",
        baseVerb: "出る (before leaving)",
        after: "とき、いつも電気を消します。",
        acceptedAnswers: ["出る", "でる"],
        answerDisplay: "出る (でる)",
        explanation:
          "Dictionary form + とき indicates an action done right before completing the verb (出るとき = before leaving).",
      },
      {
        cue: "Choose dictionary form vs た-form: “When I arrived in Paris (after arriving), I called my parents”",
        before: "パリに",
        baseVerb: "着く (after arriving)",
        after: "とき、両親に電話をしました。",
        acceptedAnswers: ["着いた", "ついた"],
        answerDisplay: "着いた (ついた)",
        explanation:
          "た-form + とき means the action happened after the verb was completed (着いたとき = once I arrived).",
      },
    ],
  },

  // ── MNN 24: V-てくれました ─────────────────────────────────────────────────
  "mnn24-cloze-tekureru": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Express that your teacher kindly checked your essay (“直してくれました”)",
        before: "先生がわたしの作文を",
        baseVerb: "直す + kindly did for me",
        after: "。",
        acceptedAnswers: ["直してくれました", "なおしてくれました"],
        answerDisplay: "直してくれました (なおしてくれました)",
        explanation:
          "Use V-てくれました when someone kindly does something for you (or your in-group).",
      },
      {
        cue: "Express that your sister kindly cooked dinner for you (“作ってくれました”)",
        before: "姉がわたしのために晩ごはんを",
        baseVerb: "作る + kindly did for me",
        after: "。",
        acceptedAnswers: ["作ってくれました", "つくってくれました"],
        answerDisplay: "作ってくれました (つくってくれました)",
        explanation:
          "Attach くれました to the て-form (作ってくれました) to express gratitude for someone’s kind action.",
      },
    ],
  },

  // ── MNN 1: Particle も replaces は ─────────────────────────────────────────
  "mnn01-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Mr. Miller is an office worker, and you want to add that Ms. Sato is also an office worker. Which sentence is correct?",
        options: [
          {
            text: "佐藤さんはも会社員です。",
            correct: false,
            explanation:
              "Never combine は and も. も completely replaces は.",
          },
          {
            text: "佐藤さんも会社員です。",
            correct: true,
            explanation:
              "Use も in place of は when the same statement applies to another person.",
          },
          {
            text: "佐藤さんの会社員です。",
            correct: false,
            explanation:
              "の expresses possession or affiliation, not “also”.",
          },
        ],
      },
      {
        prompt:
          "You said you are Japanese, and now you want to say Yamada is also Japanese. Which option is natural?",
        options: [
          {
            text: "山田さんの日本人です。",
            correct: false,
            explanation:
              "の does not mean “also”. Use も to replace は.",
          },
          {
            text: "山田さんはも日本人です。",
            correct: false,
            explanation:
              "は and も cannot appear together. Drop は and use も alone.",
          },
          {
            text: "山田さんも日本人です。",
            correct: true,
            explanation:
              "も replaces は cleanly to express “Yamada is also Japanese”.",
          },
        ],
      },
    ],
  },

  // ── MNN 1: Polite negative copula じゃありません / ではありません ───────────
  "mnn01-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Complete the polite negative copula (“I am not a teacher”)",
        before: "わたしは先生",
        baseVerb: "です (negative)",
        after: "。",
        acceptedAnswers: ["じゃありません", "ではありません"],
        answerDisplay: "じゃありません / ではありません",
        explanation:
          "Negate です with じゃありません (everyday polite) or ではありません (formal polite).",
      },
      {
        cue: "Complete the polite negative copula (“Mr. Yamada is not a bank employee”)",
        before: "山田さんは銀行員",
        baseVerb: "です (negative)",
        after: "。",
        acceptedAnswers: ["じゃありません", "ではありません"],
        answerDisplay: "じゃありません / ではありません",
        explanation:
          "Replace です with じゃありません (or ではありません) to make a noun sentence negative.",
      },
    ],
  },

  // ── MNN 1: Statement → polite yes/no question (ですか) ────────────────────
  "mnn01-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn this statement into a polite yes/no question.",
        sourceSentence: "ミラーさんはアメリカ人です。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "ミラーさんはアメリカ人ですか。",
        requiredKeywords: ["ですか"],
        explanation:
          "Add か to the end of です without changing the word order.",
      },
      {
        cue: "Turn this statement into a polite yes/no question.",
        sourceSentence: "あの人は大学の先生です。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "あの人は大学の先生ですか。",
        requiredKeywords: ["ですか"],
        explanation:
          "Appending か turns any polite statement into a question.",
      },
    ],
  },

  // ── MNN 1: Produce N1 の N2 (affiliation) ──────────────────────────────────
  "mnn01-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Mr. Miller is an employee of IMC.",
        patternHint: "Pattern: [Name] は [Company/School] の [Role] です。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "ミラーさんはIMCの社員です。",
        requiredKeywords: ["は", "の", "です"],
        explanation:
          "Place the organization before の and the person’s role after の (IMCの社員).",
      },
      {
        cue: "Ms. Sato is a teacher at Fuji University.",
        patternHint: "Pattern: [Name] は [Company/School] の [Role] です。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "佐藤さんは富士大学の先生です。",
        requiredKeywords: ["は", "の", "です"],
        explanation:
          "Use N1 の N2 to connect an institution (富士大学) with a role (先生).",
      },
    ],
  },

  // ── MNN 2: この/その/あの + N vs これ/それ/あれ ────────────────────────────
  "mnn02-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You are pointing at an umbrella sitting across the room, far from both you and your friend. How do you say “Whose umbrella is that over there?”",
        options: [
          {
            text: "あの傘はだれのですか。",
            correct: true,
            explanation:
              "あの modifies a noun far from both speaker and listener (あの傘).",
          },
          {
            text: "あれ傘はだれのですか。",
            correct: false,
            explanation:
              "あれ is a standalone pronoun and cannot sit directly before a noun.",
          },
          {
            text: "この傘はだれのですか。",
            correct: false,
            explanation:
              "この refers to an object close to the speaker, not across the room.",
          },
        ],
      },
      {
        prompt:
          "Your friend is holding a dictionary. You want to ask “Is that dictionary yours?” Which sentence is correct?",
        options: [
          {
            text: "それ辞書はあなたのですか。",
            correct: false,
            explanation:
              "それ cannot directly modify a noun. Use その before 辞書.",
          },
          {
            text: "あの辞書はあなたのですか。",
            correct: false,
            explanation:
              "あの is for objects far from both people, not in the listener’s hands.",
          },
          {
            text: "その辞書はあなたのですか。",
            correct: true,
            explanation:
              "その modifies a noun near the listener (その辞書).",
          },
        ],
      },
    ],
  },

  // ── MNN 2: Demonstrative modifier この/その/あの ───────────────────────────
  "mnn02-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose the demonstrative for an object in your own hand (“this book”)",
        before: "",
        baseVerb: "this [near speaker] + N",
        after: "本はおもしろいです。",
        acceptedAnswers: ["この"],
        answerDisplay: "この",
        explanation:
          "Use この right before a noun when the object is close to the speaker.",
      },
      {
        cue: "Choose the demonstrative for an object far from both people (“that car over there”)",
        before: "",
        baseVerb: "that [far from both] + N",
        after: "車は先生のです。",
        acceptedAnswers: ["あの"],
        answerDisplay: "あの",
        explanation:
          "Use あの before a noun when the object is far from both speaker and listener.",
      },
    ],
  },

  // ── MNN 2: Either/or question Aですか、Bですか ─────────────────────────────
  "mnn02-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into a single either/or question (“Is this a pencil or a ballpoint pen?”).",
        sourceSentence: "これは鉛筆です。これはボールペンです。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "これは鉛筆ですか、ボールペンですか。",
        requiredKeywords: ["ですか"],
        explanation:
          "Place two 〜ですか questions side by side to form an A-or-B choice question.",
      },
      {
        cue: "Combine into a single either/or question (“Is that book Japanese or English?”).",
        sourceSentence: "その本は日本語の本です。その本は英語の本です。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "その本は日本語の本ですか、英語の本ですか。",
        requiredKeywords: ["ですか"],
        explanation:
          "State the topic once and follow with Aですか、Bですか.",
      },
    ],
  },

  // ── MNN 2: Produce N1 の N2 (topic / ownership) ────────────────────────────
  "mnn02-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "That is a book about computers.",
        patternHint: "Pattern: これは/それは [Topic] の [Noun] です。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "それはコンピューターの本です。",
        requiredKeywords: ["の", "です"],
        explanation:
          "Place the subject matter before の and the item after の (コンピューターの本).",
      },
      {
        cue: "This umbrella is mine.",
        patternHint: "Pattern: この [Noun] は [Owner] のです。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "この傘はわたしのです。",
        requiredKeywords: ["の", "です"],
        explanation:
          "Use この + Noun for “this [item]” and [Owner] のです to express “is [Owner]’s”.",
      },
    ],
  },

  // ── MNN 3: Polite どちら vs どこ / だれ ────────────────────────────────────
  "mnn03-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to politely ask a new colleague which country they are from. Which phrasing is best?",
        options: [
          {
            text: "お国はどちらですか。",
            correct: true,
            explanation:
              "どちら is the polite equivalent of どこ and is standard when asking someone’s country or affiliation.",
          },
          {
            text: "お国はだれですか。",
            correct: false,
            explanation:
              "だれ asks “who” (a person), not a country or place.",
          },
          {
            text: "お国はどこですか。",
            correct: false,
            explanation:
              "While understandable, どこ sounds less polite than どちら when paired with お国.",
          },
        ],
      },
      {
        prompt:
          "At a reception desk, you want to politely ask a visitor which university they are from. Which is most natural?",
        options: [
          {
            text: "大学はだれですか。",
            correct: false,
            explanation:
              "だれ is only for people, never for schools or organizations.",
          },
          {
            text: "大学はどちらですか。",
            correct: true,
            explanation:
              "どちら politely asks about a person’s school, company, or hometown.",
          },
          {
            text: "大学はいつですか。",
            correct: false,
            explanation:
              "いつ asks “when”, not “which school”.",
          },
        ],
      },
    ],
  },

  // ── MNN 3: どこの + Noun (country of origin / maker) ───────────────────────
  "mnn03-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Ask where a product was made (“Where is this wine from?”)",
        before: "これは",
        baseVerb: "where / which country’s",
        after: "ワインですか。 フランスのワインです。",
        acceptedAnswers: ["どこの"],
        answerDisplay: "どこの",
        explanation:
          "どこの + Noun asks for the country of origin or brand/manufacturer of a product.",
      },
      {
        cue: "Ask who made a product (“Which company’s watch is that?”)",
        before: "それは",
        baseVerb: "which company’s / where from",
        after: "時計ですか。 日本の時計です。",
        acceptedAnswers: ["どこの"],
        answerDisplay: "どこの",
        explanation:
          "Use どこの before a noun to ask where an item was made or which brand produced it.",
      },
    ],
  },

  // ── MNN 3: ここ/そこ/あそこ → こちら/そちら/あちら ─────────────────────────
  "mnn03-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Make this direction more polite for a guest using こちら, そちら, or あちら.",
        sourceSentence: "お手洗いはそこです。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "お手洗いはそちらです。",
        requiredKeywords: ["そちら"],
        explanation:
          "そちら is the polite counterpart of そこ when directing guests or customers.",
      },
      {
        cue: "Make this introduction more polite using こちら, そちら, or あちら.",
        sourceSentence: "会議室はここです。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "会議室はこちらです。",
        requiredKeywords: ["こちら"],
        explanation:
          "こちら is the polite equivalent of ここ when showing someone a room or place.",
      },
    ],
  },

  // ── MNN 3: Produce location / price question ───────────────────────────────
  "mnn03-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Excuse me, how much is this bag?",
        patternHint: "Pattern: この [Item] はいくらですか。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "すみません、このかばんはいくらですか。",
        requiredKeywords: ["いくら", "ですか"],
        explanation:
          "Use [Item] はいくらですか to ask the price of something in a store.",
      },
      {
        cue: "Excuse me, where is the shoe department?",
        patternHint: "Pattern: [Place] はどこ/どちらですか。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "すみません、靴売り場はどちらですか。",
        requiredKeywords: ["どこ", "どちら", "ですか"],
        explanation:
          "Ask for a location politely with すみません、[Place] はどちらですか (or どこですか).",
      },
    ],
  },

  // ── MNN 4: Time particles (specific time に vs relative time) ──────────────
  "mnn04-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “I wake up at 6:30 every morning.” Which sentence uses time particles accurately?",
        options: [
          {
            text: "毎朝に六時半に起きます。",
            correct: false,
            explanation:
              "Relative/frequency words like 毎朝 never take に.",
          },
          {
            text: "毎朝六時半に起きます。",
            correct: true,
            explanation:
              "Keep 毎朝 bare (no に) and mark the specific clock time with に (六時半に).",
          },
          {
            text: "毎朝六時半で起きます。",
            correct: false,
            explanation:
              "Clock times take に, never で.",
          },
        ],
      },
      {
        prompt:
          "How do you say “I went to bed at 11:00 last night”?",
        options: [
          {
            text: "きのうの晩に十一時に寝ました。",
            correct: false,
            explanation:
              "Do not add に after きのうの晩. Only the specific clock time (十一時) takes に.",
          },
          {
            text: "きのうの晩、十一時で寝ました。",
            correct: false,
            explanation:
              "Use に rather than で to mark a specific clock time.",
          },
          {
            text: "きのうの晩、十一時に寝ました。",
            correct: true,
            explanation:
              "No particle after きのうの晩, and に after the specific time 十一時.",
          },
        ],
      },
    ],
  },

  // ── MNN 4: Polite past negative 〜ませんでした ───────────────────────────────
  "mnn04-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Put the verb into polite past negative (“I did not work yesterday”)",
        before: "きのう、",
        baseVerb: "働きます (past negative)",
        after: "。",
        acceptedAnswers: ["働きませんでした", "はたらきませんでした"],
        answerDisplay: "働きませんでした (はたらきませんでした)",
        explanation:
          "Polite past negative attaches でした to 〜ません (働きます → 働きませんでした).",
      },
      {
        cue: "Put the verb into polite past negative (“I did not take a day off last week”)",
        before: "先週、一日も",
        baseVerb: "休みます (past negative)",
        after: "。",
        acceptedAnswers: ["休みませんでした", "やすみませんでした"],
        answerDisplay: "休みませんでした (やすみませんでした)",
        explanation:
          "Change 〜ます to 〜ませんでした for polite past negative (休みます → 休みませんでした).",
      },
    ],
  },

  // ── MNN 4: Transform to past negative ──────────────────────────────────────
  "mnn04-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite to say you did not study yesterday (past negative).",
        sourceSentence: "わたしは毎日勉強します。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "わたしはきのう勉強しませんでした。",
        requiredKeywords: ["勉強しませんでした", "べんきょうしませんでした"],
        explanation:
          "Replace 毎日 with きのう (no に) and change 勉強します to 勉強しませんでした.",
      },
      {
        cue: "Rewrite to say you did not rest on Sunday (past negative).",
        sourceSentence: "わたしは日曜日、休みます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "わたしは日曜日、休みませんでした。",
        requiredKeywords: ["休みませんでした", "やすみませんでした"],
        explanation:
          "Switch 休みます to polite past negative 休みませんでした.",
      },
    ],
  },

  // ── MNN 4: Produce time range から〜まで or clock time に ──────────────────
  "mnn04-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "The bank is open from 9:00 to 3:00.",
        patternHint: "Pattern: [Place] は [Time] から [Time] までです。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "銀行は九時から三時までです。",
        requiredKeywords: ["から", "まで"],
        explanation:
          "Use [Start] から [End] まで to express operating hours or a time span.",
      },
      {
        cue: "I wake up at 7:00 every morning.",
        patternHint: "Pattern: 毎朝 [Time] に [V-ます]。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "毎朝七時に起きます。",
        requiredKeywords: ["に", "起きます", "おきます"],
        explanation:
          "Mark the clock time with に (七時に) and leave 毎朝 without に.",
      },
    ],
  },

  // ── MNN 5: 一人で / 歩いて / Place へ ──────────────────────────────────────
  "mnn05-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “I went home on foot alone yesterday.” Which sentence handles the particles correctly?",
        options: [
          {
            text: "きのう一人で歩いてうちへ帰りました。",
            correct: true,
            explanation:
              "Use 一人で (never 一人と), 歩いて (never 歩いてで), and へ for the destination うち.",
          },
          {
            text: "きのう一人と歩いてでうちへ帰りました。",
            correct: false,
            explanation:
              "Do not use と with 一人 or で after 歩いて.",
          },
          {
            text: "きのう一人で歩いてうちで帰りました。",
            correct: false,
            explanation:
              "Mark the destination of 帰りました with へ (or に), not で.",
          },
        ],
      },
      {
        prompt:
          "How do you say “I go to the library on foot alone”?",
        options: [
          {
            text: "一人と歩いて図書館へ行きます。",
            correct: false,
            explanation:
              "“Alone” is always 一人で, never 一人と.",
          },
          {
            text: "一人で歩いてで図書館へ行きます。",
            correct: false,
            explanation:
              "歩いて already means “on foot” and never takes で.",
          },
          {
            text: "一人で歩いて図書館へ行きます。",
            correct: true,
            explanation:
              "一人で, 歩いて, and 図書館へ are all marked accurately.",
          },
        ],
      },
    ],
  },

  // ── MNN 5: Particle で (transport) ─────────────────────────────────────────
  "mnn05-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Insert the particle for means of transportation (“by bicycle”)",
        before: "毎日、自転車",
        baseVerb: "means of transport particle",
        after: "大学へ行きます。",
        acceptedAnswers: ["で"],
        answerDisplay: "で",
        explanation:
          "Use で after any vehicle (自転車で, 電車で, タクシーで).",
      },
      {
        cue: "Insert the particle for means of transportation (“by taxi”)",
        before: "きのう、タクシー",
        baseVerb: "means of transport particle",
        after: "うちへ帰りました。",
        acceptedAnswers: ["で"],
        answerDisplay: "で",
        explanation:
          "で marks the vehicle or transport method used to travel.",
      },
    ],
  },

  // ── MNN 5: Total negation どこへも + negative ──────────────────────────────
  "mnn05-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Change to total negation (“I didn’t go anywhere during the holiday”).",
        sourceSentence: "休みに京都へ行きました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "休みにどこへも行きませんでした。",
        requiredKeywords: ["どこへも", "どこにも", "行きませんでした", "いきませんでした"],
        explanation:
          "Replace the place with どこへも (or どこにも) and negate the verb (行きませんでした).",
      },
      {
        cue: "Change to total negation (“I didn’t go anywhere yesterday”).",
        sourceSentence: "きのう、デパートへ行きました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "きのう、どこへも行きませんでした。",
        requiredKeywords: ["どこへも", "どこにも", "行きませんでした", "いきませんでした"],
        explanation:
          "Question word + も + negative verb expresses “nowhere” (どこへも行きませんでした).",
      },
    ],
  },

  // ── MNN 5: Produce Person と Vehicle で Place へ ───────────────────────────
  "mnn05-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I went to Kyoto by Shinkansen with my family.",
        patternHint: "Pattern: [Person] と [Vehicle] で [Place] へ 行きます/行きました。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "家族と新幹線で京都へ行きました。",
        requiredKeywords: ["と", "で", "へ"],
        explanation:
          "Use と for companion, で for vehicle, and へ for destination before 行きました.",
      },
      {
        cue: "I go to school by train with a friend.",
        patternHint: "Pattern: [Person] と [Vehicle] で [Place] へ 行きます/行きました。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "友達と電車で学校へ行きます。",
        requiredKeywords: ["と", "で", "へ"],
        explanation:
          "Combine [Person] と + [Vehicle] で + [Place] へ before 行きます.",
      },
    ],
  },

  // ── MNN 6: Polite invitation 〜ませんか ────────────────────────────────────
  "mnn06-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Form a polite invitation (“Won’t you drink coffee together?”)",
        before: "いっしょにコーヒーを",
        baseVerb: "飲みます (invitation)",
        after: "。",
        acceptedAnswers: ["飲みませんか", "のみませんか"],
        answerDisplay: "飲みませんか (のみませんか)",
        explanation:
          "Change 〜ます to 〜ませんか to make a polite, considerate invitation.",
      },
      {
        cue: "Form a polite invitation (“Won’t you eat lunch together?”)",
        before: "いっしょに昼ごはんを",
        baseVerb: "食べます (invitation)",
        after: "。",
        acceptedAnswers: ["食べませんか", "たべませんか"],
        answerDisplay: "食べませんか (たべませんか)",
        explanation:
          "Use V-ませんか (食べませんか) when inviting someone to join you.",
      },
    ],
  },

  // ── MNN 6: Friendly suggestion 〜ましょう ──────────────────────────────────
  "mnn06-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn this statement into a friendly suggestion (“Let’s eat together”).",
        sourceSentence: "いっしょに食べます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "いっしょに食べましょう。",
        requiredKeywords: ["食べましょう", "たべましょう"],
        explanation:
          "Replace 〜ます with 〜ましょう to suggest doing an action together.",
      },
      {
        cue: "Turn this statement into a friendly suggestion (“Let’s go to the park”).",
        sourceSentence: "公園へ行きます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "公園へ行きましょう。",
        requiredKeywords: ["行きましょう", "いきましょう"],
        explanation:
          "V-ましょう (行きましょう) expresses “Let’s go!”",
      },
    ],
  },

  // ── MNN 6: Produce Place で Object を V ────────────────────────────────────
  "mnn06-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I bought a shirt at the department store.",
        patternHint: "Pattern: [Place] で [Object] を [V-ます/ました]。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "デパートでシャツを買いました。",
        requiredKeywords: ["で", "を"],
        explanation:
          "Use で for the location where an action happens and を for the direct object.",
      },
      {
        cue: "I read the newspaper in the library.",
        patternHint: "Pattern: [Place] で [Object] を [V-ます/ました]。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "図書館で新聞を読みます。",
        requiredKeywords: ["で", "を"],
        explanation:
          "Mark the venue with で (図書館で) and the object with を (新聞を).",
      },
    ],
  },

  // ── MNN 7: Giving vs receiving direction ───────────────────────────────────
  "mnn07-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “I gave chocolate to my friend on her birthday.” Which verb expresses the right direction?",
        options: [
          {
            text: "誕生日に友達にチョコレートをあげました。",
            correct: true,
            explanation:
              "あげました expresses giving outward from you to someone else.",
          },
          {
            text: "誕生日に友達にチョコレートをもらいました。",
            correct: false,
            explanation:
              "もらいました means “received from”, reversing who gave the gift.",
          },
          {
            text: "誕生日に友達にチョコレートを借りました。",
            correct: false,
            explanation:
              "借りました means “borrowed from”, not “gave”.",
          },
        ],
      },
      {
        prompt:
          "You want to say “I learned Japanese from Ms. Yamada.” Which sentence has the right verb?",
        options: [
          {
            text: "山田さんに日本語を教えました。",
            correct: false,
            explanation:
              "教えました means “taught to”, so this says you taught Ms. Yamada.",
          },
          {
            text: "山田さんに日本語を貸しました。",
            correct: false,
            explanation:
              "貸しました means “lent to”, which does not fit learning a language.",
          },
          {
            text: "山田さんに日本語を習いました。",
            correct: true,
            explanation:
              "習いました means “learned from”, with the teacher marked by に (or から).",
          },
        ],
      },
    ],
  },

  // ── MNN 7: Past tense of borrowing / receiving ─────────────────────────────
  "mnn07-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Fill in the past tense of “to borrow (from someone)”",
        before: "図書館で日本語の本を",
        baseVerb: "借ります (past)",
        after: "。",
        acceptedAnswers: ["借りました", "かりました"],
        answerDisplay: "借りました (かりました)",
        explanation:
          "借ります (past: 借りました) means to borrow an item from a person or place.",
      },
      {
        cue: "Fill in the past tense of “to lend (to someone)”",
        before: "きのう、弟に傘を",
        baseVerb: "貸します (past)",
        after: "。",
        acceptedAnswers: ["貸しました", "かしました"],
        answerDisplay: "貸しました (かしました)",
        explanation:
          "貸します (past: 貸しました) means to lend an item to someone (Person に Object を 貸します).",
      },
    ],
  },

  // ── MNN 7: Rewrite from receiver's perspective using もらいました ──────────
  "mnn07-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite from Sato’s perspective using もらいました (“Sato received a book from Yamada”).",
        sourceSentence: "山田さんは佐藤さんに本をあげました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "佐藤さんは山田さんに本をもらいました。",
        requiredKeywords: ["もらいました"],
        explanation:
          "Make the receiver the topic (佐藤さんは), mark the giver with に or から, and use もらいました.",
      },
      {
        cue: "Rewrite from Karina’s perspective using もらいました (“Karina received a gift from Mr. Kimura”).",
        sourceSentence: "木村さんはカリナさんにプレゼントをあげました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "カリナさんは木村さんにプレゼントをもらいました。",
        requiredKeywords: ["もらいました"],
        explanation:
          "Swap the topic to the receiver (カリナさんは) and switch あげました to もらいました.",
      },
    ],
  },

  // ── MNN 7: Produce tool/language で or giving/receiving ────────────────────
  "mnn07-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I wrote an email in Japanese.",
        patternHint: "Pattern: [Tool/Lang] で [Obj] を V。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "わたしは日本語でメールを書きました。",
        requiredKeywords: ["で", "を"],
        explanation:
          "Use で after the language or tool (日本語で) and を after the object (メールを).",
      },
      {
        cue: "I received a sweater from my mother on my birthday.",
        patternHint: "Pattern: [Person] に/から [Obj] を もらいました。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "誕生日に母にセーターをもらいました。",
        requiredKeywords: ["もらいました"],
        explanation:
          "Mark the giver with に (or から) and end with もらいました.",
      },
    ],
  },

  // ── MNN 8: な-adjective ending in い + あまり vs とても ───────────────────
  "mnn08-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “That town is not very famous.” Watch how 有名 (ゆうめい) conjugates and which adverb fits a negative!",
        options: [
          {
            text: "あの町はあまり有名じゃありません。",
            correct: true,
            explanation:
              "有名 is a な-adjective (negates as 有名じゃありません) and pairs with あまり in negatives.",
          },
          {
            text: "あの町はあまり有名くないです。",
            correct: false,
            explanation:
              "有名 ends in い in kana (ゆうめい) but is a な-adjective, so it cannot take 〜くないです.",
          },
          {
            text: "あの町はとても有名じゃありません。",
            correct: false,
            explanation:
              "とても pairs with affirmative predicates. Use あまり with negative statements.",
          },
        ],
      },
      {
        prompt:
          "How do you say “This park is not very clean”?",
        options: [
          {
            text: "この公園はあまりきれくないです。",
            correct: false,
            explanation:
              "きれい is a な-adjective and negates as きれいじゃありません.",
          },
          {
            text: "この公園はあまりきれいじゃありません。",
            correct: true,
            explanation:
              "Pair あまり with the な-adjective negative きれいじゃありません.",
          },
          {
            text: "この公園はとてもきれいじゃありません。",
            correct: false,
            explanation:
              "Use あまり rather than とても before a negative adjective.",
          },
        ],
      },
    ],
  },

  // ── MNN 8: Irregular adjective いい (negative) ─────────────────────────────
  "mnn08-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Give the negative form of the irregular adjective いい (“not very good”)",
        before: "このパソコンはあまり",
        baseVerb: "いい (negative)",
        after: "。",
        acceptedAnswers: ["よくないです", "良くないです"],
        answerDisplay: "よくないです",
        explanation:
          "いい always conjugates from よ- (よくないです, never いくないです).",
      },
      {
        cue: "Give the negative form of the irregular adjective いい (“not very good”)",
        before: "きのうのテストの結果はあまり",
        baseVerb: "いい (negative)",
        after: "。",
        acceptedAnswers: ["よくないです", "良くないです"],
        answerDisplay: "よくないです",
        explanation:
          "The polite negative of いい is よくないです.",
      },
    ],
  },

  // ── MNN 8: Join contrasting sentences with ですが ──────────────────────────
  "mnn08-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Join these two contrasting sentences with が (“but”).",
        sourceSentence: "日本の食べ物は美味しいです。ちょっと高いです。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "日本の食べ物は美味しいですが、ちょっと高いです。",
        requiredKeywords: ["ですが"],
        explanation:
          "Attach が directly after the first です to connect two contrasting statements.",
      },
      {
        cue: "Join these two contrasting sentences with が (“but”).",
        sourceSentence: "わたしの部屋は狭いです。とてもきれいです。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "わたしの部屋は狭いですが、とてもきれいです。",
        requiredKeywords: ["ですが"],
        explanation:
          "Use ですが to contrast a negative quality (狭い) with a positive one (きれい).",
      },
    ],
  },

  // ── MNN 8: Produce とても [Adj] です / あまり [Adj-neg] です ───────────────
  "mnn08-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "This restaurant is very delicious, and not very expensive.",
        patternHint: "Pattern: [Topic] はとても [Adj] ですが、あまり [Adj-neg] です。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "このレストランはとてもおいしいですが、あまり高くないです。",
        requiredKeywords: ["とても", "あまり"],
        explanation:
          "Pair とても with an affirmative adjective and あまり with a negative adjective (高くないです).",
      },
      {
        cue: "Japanese kanji are very interesting, and not very easy.",
        patternHint: "Pattern: [Topic] はとても [Adj] ですが、あまり [Adj-neg] です。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "日本語の漢字はとてもおもしろいですが、あまり簡単じゃありません。",
        requiredKeywords: ["とても", "あまり"],
        explanation:
          "Use とても + affirmative and あまり + negative (簡単じゃありません or やさしくないです).",
      },
    ],
  },
};
