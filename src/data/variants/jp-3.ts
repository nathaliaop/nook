import type { ExerciseVariantsRegistry } from "@/lib/exercise-variants";

/**
 * Curated rotating grammar variants for batch jp-3:
 * MNN Lessons 9 through 24 (55 grammar cards).
 *
 * Each entry supplies 2 additional variants (3 total prompts per card including
 * the original primary payload). Rotation advances strictly on Right answers.
 */
export const JP_VARIANTS_3: ExerciseVariantsRegistry = {
  // ── MNN Lesson 9 ───────────────────────────────────────────────────────────
  "mnn09-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “I don’t understand kanji very well.” Which sentence uses the particle and adverb accurately?",
        options: [
          {
            text: "わたしは漢字があまりわかりません。",
            correct: true,
            explanation:
              "わかります marks its object with が, and あまり pairs with a negative verb (わかりません) to mean “not very well.”",
          },
          {
            text: "わたしは漢字をあまりわかりません。",
            correct: false,
            explanation:
              "わかります takes the particle が (not を) for the thing understood.",
          },
          {
            text: "わたしは漢字があまりわかります。",
            correct: false,
            explanation:
              "あまり (“not very”) must always pair with a negative verb (わかりません).",
          },
        ],
      },
      {
        prompt:
          "You want to say “Yamada is good at cooking.” Which sentence is grammatically accurate?",
        options: [
          {
            text: "山田さんは料理を上手です。",
            correct: false,
            explanation:
              "上手 (じょうず) takes が (not を) to mark the skill someone is good at.",
          },
          {
            text: "山田さんは料理がぜんぜん上手です。",
            correct: false,
            explanation:
              "ぜんぜん must pair with a negative predicate (上手じゃありません).",
          },
          {
            text: "山田さんは料理が上手です。",
            correct: true,
            explanation:
              "Adjectives of skill and preference like 上手, 下手, 好き, and きらい take が.",
          },
        ],
      },
    ],
  },

  "mnn09-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Connect the reason to the result (“Because I don’t have time, I won’t watch TV”)",
        before: "時間がありません",
        baseVerb: "because (conjunction)",
        after: "、テレビを見ません。",
        acceptedAnswers: ["から"],
        answerDisplay: "から",
        explanation:
          "Place から directly after the reason clause (時間がありませんから) to mean “because.”",
      },
      {
        cue: "Connect the reason to the result (“Because today is my friend’s birthday, I will buy flowers”)",
        before: "きょうは友達の誕生日です",
        baseVerb: "because (conjunction)",
        after: "、花を買います。",
        acceptedAnswers: ["から"],
        answerDisplay: "から",
        explanation:
          "Attach から directly after です/ます in the reason clause before stating the result.",
      },
    ],
  },

  "mnn09-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into one cause-and-effect sentence using から.",
        sourceSentence: "用事があります。早く帰ります。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "用事がありますから、早く帰ります。",
        requiredKeywords: ["ありますから"],
        explanation:
          "Attach から directly after あります to connect the reason (“have an errand”) to the result (“go home early”).",
      },
      {
        cue: "Combine into one cause-and-effect sentence using から.",
        sourceSentence: "あしたは休みです。ゆっくり寝ます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "あしたは休みですから、ゆっくり寝ます。",
        requiredKeywords: ["ですから"],
        explanation:
          "Attach から directly after です to state the reason before the main clause.",
      },
    ],
  },

  "mnn09-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Because I like music, I listen to it every day.",
        patternHint: "Pattern: わたしは [N] が 好きです/わかります。 / [Reason] から、[Result]。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "わたしは音楽が好きですから、毎日聞きます。",
        requiredKeywords: ["が", "から"],
        explanation:
          "Mark the liked noun with が (音楽が好きです) and connect the reason clause with から.",
      },
      {
        cue: "Because I don’t have time today, I won’t go to the supermarket.",
        patternHint: "Pattern: [N] が ありませんから、[Result]。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "きょうは時間がありませんから、スーパーへ行きません。",
        requiredKeywords: ["が", "から"],
        explanation:
          "Use が with ありません (時間がありません) and link the reason to the result with から.",
      },
    ],
  },

  // ── MNN Lesson 10 ──────────────────────────────────────────────────────────
  "mnn10-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Insert the particle for a partial list of examples (“books, notebooks, and so on”)",
        before: "机の上に本",
        baseVerb: "non-exhaustive 'and'",
        after: "ノートなどがあります。",
        acceptedAnswers: ["や"],
        answerDisplay: "や",
        explanation:
          "Use や (often paired with など) when listing representative examples rather than every item.",
      },
      {
        cue: "Insert the particle for a partial list of examples (“milk, eggs, and so on”)",
        before: "冷蔵庫の中に牛乳",
        baseVerb: "non-exhaustive 'and'",
        after: "卵などがあります。",
        acceptedAnswers: ["や"],
        answerDisplay: "や",
        explanation:
          "や connects sample items in an open-ended list (A や B など).",
      },
    ],
  },

  "mnn10-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Shift the topic to the cat (“The cat is under the chair”).",
        sourceSentence: "いすの下に猫がいます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "猫はいすの下にいます。",
        requiredKeywords: ["猫は", "ねこは", "下にいます", "したにいます"],
        explanation:
          "Move 猫 to the front with は, followed by [Location] に います (for animate beings).",
      },
      {
        cue: "Shift the topic to the post office (“The post office is next to the bank”).",
        sourceSentence: "銀行の隣に郵便局があります。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "郵便局は銀行の隣にあります。",
        requiredKeywords: ["郵便局は", "ゆうびんきょくは", "隣にあります", "となりにあります"],
        explanation:
          "Place the known subject at the front with は, then state its location with に あります.",
      },
    ],
  },

  "mnn10-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "There is a dog under the table.",
        patternHint: "Pattern: [Ref] の [Position] に [Item/Person] が あります/います。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "テーブルの下に犬がいます。",
        requiredKeywords: ["に", "います"],
        explanation:
          "Link the reference noun and position with の (テーブルの下), mark the location with に, and use います for animals.",
      },
      {
        cue: "There is a convenience store in front of the station.",
        patternHint: "Pattern: [Ref] の [Position] に [Item/Person] が あります/います。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "駅の前にコンビニがあります。",
        requiredKeywords: ["に", "あります"],
        explanation:
          "Use 駅の前に to mark the location and あります for inanimate buildings or objects.",
      },
    ],
  },

  // ── MNN Lesson 11 ──────────────────────────────────────────────────────────
  "mnn11-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “I bought two shirts.” Which sentence uses the right counter and placement?",
        options: [
          {
            text: "シャツを二枚を買いました。",
            correct: false,
            explanation:
              "Do not add a second を after the counter.",
          },
          {
            text: "シャツを二枚買いました。",
            correct: true,
            explanation:
              "枚 (まい) counts flat, thin items like shirts, and sits right before the verb with no particle.",
          },
          {
            text: "シャツを二台買いました。",
            correct: false,
            explanation:
              "台 (だい) counts machines and vehicles, not clothing.",
          },
        ],
      },
      {
        prompt:
          "You want to say “There are five foreign students in our company.” Which sentence is natural?",
        options: [
          {
            text: "会社に外国人が五台います。",
            correct: false,
            explanation:
              "台 counts machines and vehicles, never people.",
          },
          {
            text: "会社に外国人が五人をいます。",
            correct: false,
            explanation:
              "Counters sit directly before the verb with no を or が after them.",
          },
          {
            text: "会社に外国人が五人います。",
            correct: true,
            explanation:
              "人 (にん) counts people, placed directly before います with no trailing particle.",
          },
        ],
      },
    ],
  },

  "mnn11-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Write the counter for “two people”",
        before: "わたしは兄弟が",
        baseVerb: "2 people",
        after: "います。",
        acceptedAnswers: ["二人", "ふたり", "2人"],
        answerDisplay: "二人 (ふたり)",
        explanation:
          "Two people has the irregular native reading ふたり (never ににん).",
      },
      {
        cue: "Write the counter for “one person”",
        before: "きのう、",
        baseVerb: "1 person",
        after: "で映画を見ました。",
        acceptedAnswers: ["一人", "ひとり", "1人"],
        answerDisplay: "一人 (ひとり)",
        explanation:
          "One person is read ひとり (irregular). 一人で means “alone / by oneself.”",
      },
    ],
  },

  "mnn11-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn this statement into a question asking how long it takes.",
        sourceSentence: "東京から大阪まで新幹線で二時間半ぐらいかかります。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "東京から大阪まで新幹線でどのくらいかかりますか。",
        requiredKeywords: ["どのくらい", "どれくらい", "かかりますか"],
        explanation:
          "Replace the duration (二時間半ぐらい) with どのくらい (or どれくらい) and add か at the end.",
      },
      {
        cue: "Turn this statement into a question asking how long it takes.",
        sourceSentence: "ここから空港までバスで一時間ぐらいかかります。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "ここから空港までバスでどのくらいかかりますか。",
        requiredKeywords: ["どのくらい", "どれくらい", "かかりますか"],
        explanation:
          "Swap 一時間ぐらい for どのくらい and turn かかります into a question (かかりますか).",
      },
    ],
  },

  "mnn11-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "It takes about twenty minutes from my house to the office by train.",
        patternHint: "Pattern: [A] から [B] まで [Transport] で [Duration] かかります。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "家から会社まで電車で二十分ぐらいかかります。",
        requiredKeywords: ["かかります"],
        explanation:
          "Use から〜まで for the route, で for the transport, and [Duration] ぐらいかかります for approximate time.",
      },
      {
        cue: "I watch a movie twice a month.",
        patternHint: "Pattern: [Period] に [N] 回 [V]。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "一か月に二回映画を見ます。",
        requiredKeywords: ["回", "かい"],
        explanation:
          "Mark the time period with に (一か月に) and place the frequency counter (二回) right before the verb.",
      },
    ],
  },

  // ── MNN Lesson 12 ──────────────────────────────────────────────────────────
  "mnn12-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “Tokyo is bigger than Kyoto.” Which sentence has the comparison in the right direction?",
        options: [
          {
            text: "京都より東京のほうが大きいです。",
            correct: true,
            explanation:
              "より marks the baseline (“than Kyoto”) and のほうが marks the bigger city (“Tokyo”).",
          },
          {
            text: "東京より京都のほうが大きいです。",
            correct: false,
            explanation:
              "This reverses the comparison and means “Kyoto is bigger than Tokyo.”",
          },
          {
            text: "京都より東京がいちばん大きいです。",
            correct: false,
            explanation:
              "いちばん is for superlatives among three or more items and does not pair with より.",
          },
        ],
      },
      {
        prompt:
          "You want to say “Summer is hotter than spring.” Which sentence is grammatically accurate?",
        options: [
          {
            text: "夏より春のほうが暑いです。",
            correct: false,
            explanation:
              "This reverses the meaning to “Spring is hotter than summer.”",
          },
          {
            text: "春より夏がいちばん暑いです。",
            correct: false,
            explanation:
              "Use のほうが (not いちばん) when comparing two items with より.",
          },
          {
            text: "春より夏のほうが暑いです。",
            correct: true,
            explanation:
              "春より (“than spring”) + 夏のほうが (“summer is the more...”) + 暑いです.",
          },
        ],
      },
    ],
  },

  "mnn12-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate the い-adjective into polite past (“Yesterday’s exam was difficult”)",
        before: "きのうの試験はちょっと",
        baseVerb: "難しい (past)",
        after: "。",
        acceptedAnswers: ["難しかったです", "むずかしかったです"],
        answerDisplay: "難しかったです (むずかしかったです)",
        explanation:
          "Drop the final い from 難しい and add かったです for the polite past tense.",
      },
      {
        cue: "Conjugate the irregular い-adjective いい into polite past (“The weather was good yesterday”)",
        before: "きのうは天気が",
        baseVerb: "いい (past)",
        after: "。",
        acceptedAnswers: ["よかったです", "良かったです"],
        answerDisplay: "よかったです (良かったです)",
        explanation:
          "いい conjugates from its よい stem: いい → よかったです (never いかったです).",
      },
    ],
  },

  "mnn12-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite this past い-adjective sentence into the past negative (“was not cold”).",
        sourceSentence: "きのうは寒かったです。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "きのうは寒くなかったです。",
        requiredKeywords: ["寒くなかったです", "さむくなかったです"],
        explanation:
          "Replace the final い of 寒い with くなかったです to form the polite past negative.",
      },
      {
        cue: "Rewrite this past い-adjective sentence into the past negative (“was not expensive”).",
        sourceSentence: "そのレストランは高かったです。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "そのレストランは高くなかったです。",
        requiredKeywords: ["高くなかったです", "たかくなかったです"],
        explanation:
          "Drop final い from 高い and attach くなかったです (高くなかったです).",
      },
    ],
  },

  "mnn12-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Coffee is hotter than tea.",
        patternHint: "Pattern: A より B のほうが [Adj] です。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "お茶よりコーヒーのほうが熱いです。",
        requiredKeywords: ["より", "ほうが"],
        explanation:
          "Put the baseline item before より and the item with the higher degree before のほうが.",
      },
      {
        cue: "Among the four seasons, I like autumn the best.",
        patternHint: "Pattern: [Group] の中で [X] がいちばん [Adj] です。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "一年の中で秋がいちばん好きです。",
        requiredKeywords: ["いちばん", "一番"],
        explanation:
          "Use [Group] の中で to set the category and [X] がいちばん for the superlative.",
      },
    ],
  },

  // ── MNN Lesson 13 ──────────────────────────────────────────────────────────
  "mnn13-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “I want a new camera.” Which sentence is grammatically accurate?",
        options: [
          {
            text: "新しいカメラがほしいです。",
            correct: true,
            explanation:
              "ほしいです expresses wanting a noun (thing) and marks that noun with が.",
          },
          {
            text: "新しいカメラをほしいです。",
            correct: false,
            explanation:
              "ほしい is an い-adjective and takes が (not を) for the desired object.",
          },
          {
            text: "新しいカメラが買いたいです。",
            correct: false,
            explanation:
              "This means “I want to buy a new camera” (an action), rather than simply “I want a new camera.”",
          },
        ],
      },
      {
        prompt:
          "You are tired and want to say “I want to sleep early tonight.” Which sentence uses 〜たい correctly?",
        options: [
          {
            text: "今晩は早く寝るたいです。",
            correct: false,
            explanation:
              "〜たい attaches to the ます-stem (寝), never to the dictionary form (寝る).",
          },
          {
            text: "今晩は早く寝たいです。",
            correct: true,
            explanation:
              "Drop ます from 寝ます and attach たいです → 寝たいです.",
          },
          {
            text: "今晩は早く寝ほしいです。",
            correct: false,
            explanation:
              "ほしいです is for nouns, not verbs. Use V-ます stem + たいです for actions.",
          },
        ],
      },
    ],
  },

  "mnn13-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "State the purpose of going to the department store (“to buy shoes”)",
        before: "デパートへ靴を",
        baseVerb: "買います (purpose: to buy)",
        after: "行きます。",
        acceptedAnswers: ["買いに", "かいに"],
        answerDisplay: "買いに (かいに)",
        explanation:
          "Drop ます from 買います and add に before 行きます to express the purpose of going.",
      },
      {
        cue: "State the purpose of coming to Japan (“to study economics”)",
        before: "日本へ経済を",
        baseVerb: "勉強します (purpose: to study)",
        after: "来ました。",
        acceptedAnswers: ["勉強しに", "べんきょうしに"],
        answerDisplay: "勉強しに (べんきょうしに)",
        explanation:
          "Use the ます-stem + に (勉強しに) before 来ました to state the purpose of coming.",
      },
    ],
  },

  "mnn13-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite to express desire (“I want to eat sushi”).",
        sourceSentence: "すしを食べます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "すしを食べたいです。",
        requiredKeywords: ["食べたいです", "たべたいです"],
        explanation:
          "Replace ます with たいです on the verb stem (食べます → 食べたいです). Either が or を is acceptable before it.",
      },
      {
        cue: "Rewrite to express desire (“I want to meet my friend”).",
        sourceSentence: "友達に会います。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "友達に会いたいです。",
        requiredKeywords: ["会いたいです", "あいたいです"],
        explanation:
          "Attach たいです to the ます-stem (会います → 会いたいです).",
      },
    ],
  },

  "mnn13-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I want a bicycle right now.",
        patternHint: "Pattern: いま [N] が ほしいです。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "いま自転車がほしいです。",
        requiredKeywords: ["ほしい", "欲しい"],
        explanation:
          "Use [Noun] が ほしいです to express wanting an object.",
      },
      {
        cue: "I am going to the library to borrow a book.",
        patternHint: "Pattern: [Place] へ [Object] を [V-ます stem] に 行きます。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "図書館へ本を借りに行きます。",
        requiredKeywords: ["に行きます", "にいきます"],
        explanation:
          "Combine the ます-stem (借り) + に + 行きます to express going somewhere for a purpose.",
      },
    ],
  },

  // ── MNN Lesson 14 ──────────────────────────────────────────────────────────
  "mnn14-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "It is getting dark in the room and you want to offer to turn on the light for your guest. Which should you say?",
        options: [
          {
            text: "電気をつけましょうか。",
            correct: true,
            explanation:
              "V-ましょうか (“Shall I turn on...?”) is the natural way to offer to do something for someone.",
          },
          {
            text: "電気をつけてください。",
            correct: false,
            explanation:
              "〜てください asks the guest to turn on the light themselves.",
          },
          {
            text: "電気をつけています。",
            correct: false,
            explanation:
              "〜ています describes an ongoing action rather than offering help.",
          },
        ],
      },
      {
        prompt:
          "You want to politely ask a staff member to speak a little more slowly. Which should you say?",
        options: [
          {
            text: "もう少しゆっくり話しましょうか。",
            correct: false,
            explanation:
              "〜ましょうか offers for YOU to speak more slowly, not a request to the listener.",
          },
          {
            text: "もう少しゆっくり話しています。",
            correct: false,
            explanation:
              "〜ています states an ongoing action (“am speaking”), not a request.",
          },
          {
            text: "もう少しゆっくり話してください。",
            correct: true,
            explanation:
              "Use V-てください (話してください) to make a polite request to the listener.",
          },
        ],
      },
    ],
  },

  "mnn14-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use the て-form of 待ちます to make a polite request (“Please wait a moment”)",
        before: "すみませんが、ちょっと",
        baseVerb: "待ちます (て-form)",
        after: "ください。",
        acceptedAnswers: ["待って", "まって"],
        answerDisplay: "待って (まって)",
        explanation:
          "Group 1 verbs ending in い, ち, り before ます change to って (待ちます → 待って).",
      },
      {
        cue: "Use the て-form of 呼びます to make a polite request (“Please call a taxi”)",
        before: "すみませんが、タクシーを",
        baseVerb: "呼びます (て-form)",
        after: "ください。",
        acceptedAnswers: ["呼んで", "よんで"],
        answerDisplay: "呼んで (よんで)",
        explanation:
          "Group 1 verbs ending in み, び, に before ます change to んで (呼びます → 呼んで).",
      },
    ],
  },

  "mnn14-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite as an action happening right now (“It is raining right now”).",
        sourceSentence: "雨が降ります。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "今雨が降っています。",
        requiredKeywords: ["降っています", "ふっています"],
        explanation:
          "Group 1 り changes to って (降ります → 降って), then add います for an ongoing action.",
      },
      {
        cue: "Rewrite as an action happening right now (“Miller is reading a newspaper right now”).",
        sourceSentence: "ミラーさんは新聞を読みます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "ミラーさんは今新聞を読んでいます。",
        requiredKeywords: ["読んでいます", "よんでいます"],
        explanation:
          "Group 1 み changes to んで (読みます → 読んで), then add います for ongoing action.",
      },
    ],
  },

  "mnn14-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Excuse me, please tell me your phone number.",
        patternHint: "Pattern: すみませんが、[V-て] ください。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "すみませんが、電話番号を教えてください。",
        requiredKeywords: ["ください"],
        explanation:
          "Group 2 教えます drops ます and adds て + ください (教えてください).",
      },
      {
        cue: "Shall I make some coffee?",
        patternHint: "Pattern: [Object] を [V-ます stem] ましょうか。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "コーヒーを入れましょうか。",
        requiredKeywords: ["ましょうか"],
        explanation:
          "Use ます-stem + ましょうか to offer to do something for someone.",
      },
    ],
  },

  // ── MNN Lesson 15 ──────────────────────────────────────────────────────────
  "mnn15-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Give the natural negative reply to 知っていますか (“No, I don’t know”)",
        before: "市役所の住所を知っていますか。 いいえ、",
        baseVerb: "知ります (negative)",
        after: "。",
        acceptedAnswers: ["知りません", "しりません"],
        answerDisplay: "知りません (しりません)",
        explanation:
          "The negative of 知っています is always 知りません (never 知っていません).",
      },
      {
        cue: "Give the natural affirmative reply to 知っていますか (“Yes, I know”)",
        before: "山田さんのメールアドレスを知っていますか。 はい、",
        baseVerb: "知ります (affirmative state)",
        after: "。",
        acceptedAnswers: ["知っています", "しっています"],
        answerDisplay: "知っています (しっています)",
        explanation:
          "In the affirmative, “to know” is a lasting state expressed with 知っています (never 知ります).",
      },
    ],
  },

  "mnn15-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn this into a rule prohibiting taking photos here (“You must not take photos here”).",
        sourceSentence: "ここで写真を撮ります。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "ここで写真を撮ってはいけません。",
        requiredKeywords: ["撮ってはいけません", "とってはいけません"],
        explanation:
          "Convert 撮ります to て-form (撮って) and add はいけません to express prohibition.",
      },
      {
        cue: "Turn this into a rule prohibiting entering here (“You must not enter here”).",
        sourceSentence: "ここに入ります。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "ここに入ってはいけません。",
        requiredKeywords: ["入ってはいけません", "はいってはいけません"],
        explanation:
          "入ります is a Group 1 verb (入って), followed by はいけません for a rule or prohibition.",
      },
    ],
  },

  "mnn15-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "May I sit here?",
        patternHint: "Pattern: ここに [V-て] もいいですか。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "ここに座ってもいいですか。",
        requiredKeywords: ["もいいですか"],
        explanation:
          "Use V-てもいいですか (座ってもいいですか) to ask for permission politely.",
      },
      {
        cue: "My older sister is married.",
        patternHint: "Pattern: [Person] は [V-て] います。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "姉は結婚しています。",
        requiredKeywords: ["ています", "でいます"],
        explanation:
          "Use 〜ています for lasting personal states such as 結婚しています or 住んでいます.",
      },
    ],
  },

  // ── MNN Lesson 16 ──────────────────────────────────────────────────────────
  "mnn16-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “This restaurant is cheap and delicious.” Watch how the い-adjective 安い chains into おいしい.",
        options: [
          {
            text: "このレストランは安くておいしいです。",
            correct: true,
            explanation:
              "い-adjectives drop final い and add くて (安い → 安くて) to connect to the next adjective.",
          },
          {
            text: "このレストランは安いで、おいしいです。",
            correct: false,
            explanation:
              "で chains nouns and な-adjectives, not い-adjectives.",
          },
          {
            text: "このレストランは安いおいしいです。",
            correct: false,
            explanation:
              "You cannot place two predicate adjectives back-to-back without conjugating the first to くて.",
          },
        ],
      },
      {
        prompt:
          "You want to say “Nara is a famous and beautiful town.” Watch how the な-adjective 有名 chains into きれい.",
        options: [
          {
            text: "奈良は有名くてきれいな町です。",
            correct: false,
            explanation:
              "〜くて is only for い-adjectives. 有名 is a な-adjective.",
          },
          {
            text: "奈良は有名なきれいな町です。",
            correct: false,
            explanation:
              "Use で (有名で) to chain a な-adjective before another adjective.",
          },
          {
            text: "奈良は有名できれいな町です。",
            correct: true,
            explanation:
              "な-adjectives chain with で (有名で) before connecting to the next adjective.",
          },
        ],
      },
    ],
  },

  "mnn16-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use V-てから to mean “after work finishes”",
        before: "仕事が",
        baseVerb: "終わります (after doing)",
        after: "、友達と飲みに行きます。",
        acceptedAnswers: ["終わってから", "おわってから"],
        answerDisplay: "終わってから (おわってから)",
        explanation:
          "Build the て-form (終わります → 終わって) and add から to emphasize sequence.",
      },
      {
        cue: "Use V-てから to mean “after eating breakfast”",
        before: "朝ごはんを",
        baseVerb: "食べます (after doing)",
        after: "、会社へ行きます。",
        acceptedAnswers: ["食べてから", "たべてから"],
        answerDisplay: "食べてから (たべてから)",
        explanation:
          "Group 2 食べます becomes 食べて, plus から → 食べてから (“after eating”).",
      },
    ],
  },

  "mnn16-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine these two sentences into one by chaining the first い-adjective.",
        sourceSentence: "この部屋は明るいです。広いです。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "この部屋は明るくて、広いです。",
        requiredKeywords: ["明るくて", "あかるくて"],
        explanation:
          "Drop the final い from 明るい and add くて to join smoothly into 広いです.",
      },
      {
        cue: "Combine these two sentences into one by chaining the first な-adjective.",
        sourceSentence: "ミラーさんは親切です。おもしろいです。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "ミラーさんは親切で、おもしろいです。",
        requiredKeywords: ["親切で", "しんせつで"],
        explanation:
          "な-adjectives drop です and add で (親切で) to chain into the next description.",
      },
    ],
  },

  "mnn16-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "After taking a shower, I go to bed.",
        patternHint: "Pattern: [V1-てから]、[V2]。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "シャワーを浴びてから、寝ます。",
        requiredKeywords: ["てから", "でから"],
        explanation:
          "Use V1-てから (浴びてから) to state that the first action finishes before the second begins.",
      },
      {
        cue: "This bag is light and easy to use (convenient).",
        patternHint: "Pattern: [い-adj くて / な-adj で]、[Adj2]。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "このかばんは軽くて、便利です。",
        requiredKeywords: ["くて", "で、"],
        explanation:
          "Chain compatible descriptions with くて for い-adjectives (軽くて) or で for な-adjectives.",
      },
    ],
  },

  // ── MNN Lesson 17 ──────────────────────────────────────────────────────────
  "mnn17-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to tell a colleague “You don’t have to come to the office tomorrow.” Which sentence is right?",
        options: [
          {
            text: "あした会社へ来なくてもいいです。",
            correct: true,
            explanation:
              "〜なくてもいいです expresses that something is not necessary (“you don’t have to come”).",
          },
          {
            text: "あした会社へ来てはいけません。",
            correct: false,
            explanation:
              "〜てはいけません means “you must not come” (prohibition), not “you don’t have to.”",
          },
          {
            text: "あした会社へ来なければなりません。",
            correct: false,
            explanation:
              "〜なければなりません means “you must come” (obligation).",
          },
        ],
      },
      {
        prompt:
          "You want to say “I must return this book by Friday.” Which sentence expresses obligation?",
        options: [
          {
            text: "金曜日までにこの本を返さなくてもいいです。",
            correct: false,
            explanation:
              "〜なくてもいいです means “I don’t have to return it.”",
          },
          {
            text: "金曜日までにこの本を返さなければなりません。",
            correct: true,
            explanation:
              "V-なければなりません (返さなければなりません) expresses obligation (“must return”).",
          },
          {
            text: "金曜日までにこの本を返さないでください。",
            correct: false,
            explanation:
              "〜ないでください is a polite request not to do something (“please don’t return it”).",
          },
        ],
      },
    ],
  },

  "mnn17-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn this into a polite negative request (“Please don’t take photos here”).",
        sourceSentence: "ここで写真を撮ります。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "ここで写真を撮らないでください。",
        requiredKeywords: ["撮らないでください", "とらないでください"],
        explanation:
          "撮ります is Group 1: change り to ら + ない (撮らない), then add でください.",
      },
      {
        cue: "Turn this into a polite negative request (“Please don’t worry”).",
        sourceSentence: "心配します。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "心配しないでください。",
        requiredKeywords: ["心配しないでください", "しんぱいしないでください"],
        explanation:
          "Group 3 します becomes しない, then add でください (心配しないでください).",
      },
    ],
  },

  "mnn17-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "You don’t have to take off your coat.",
        patternHint: "Pattern: [V-な] くてもいいです。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "コートを脱がなくてもいいです。",
        requiredKeywords: ["なくてもいいです"],
        explanation:
          "Build the ない-form (脱がない), drop い, and add くてもいいです.",
      },
      {
        cue: "Please don’t touch that machine.",
        patternHint: "Pattern: [V-ない] でください。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "その機械に触らないでください。",
        requiredKeywords: ["ないでください"],
        explanation:
          "Attach でください to the ない-form (触らないでください) for a polite negative request.",
      },
    ],
  },

  // ── MNN Lesson 18 ──────────────────────────────────────────────────────────
  "mnn18-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “Before going to bed last night, I read a book.” Which sentence uses 〜まえに correctly?",
        options: [
          {
            text: "きのうの夜、寝るまえに、本を読みました。",
            correct: true,
            explanation:
              "Always use the dictionary form (寝る) before まえに, even when the main clause is past tense.",
          },
          {
            text: "きのうの夜、寝たまえに、本を読みました。",
            correct: false,
            explanation:
              "Never use the た-form before まえに. Keep the verb in dictionary form.",
          },
          {
            text: "きのうの夜、寝ますまえに、本を読みました。",
            correct: false,
            explanation:
              "Polite ます-form cannot connect directly to まえに.",
          },
        ],
      },
      {
        prompt:
          "You want to say “Before coming to Japan, I worked at a bank.” Which sentence is grammatically accurate?",
        options: [
          {
            text: "日本へ来たまえに、銀行で働いていました。",
            correct: false,
            explanation:
              "Do not use た-form (来た) before まえに. Past tense is marked only on the final verb.",
          },
          {
            text: "日本へ来ますまえに、銀行で働いていました。",
            correct: false,
            explanation:
              "Convert 来ます to dictionary form (来る) before まえに.",
          },
          {
            text: "日本へ来るまえに、銀行で働いていました。",
            correct: true,
            explanation:
              "Use dictionary form (来る) + まえに regardless of the tense of the main clause.",
          },
        ],
      },
    ],
  },

  "mnn18-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Convert to dictionary form to express ability (“can play the piano”)",
        before: "カリナさんはピアノを",
        baseVerb: "弾きます",
        after: "ことができます。",
        acceptedAnswers: ["弾く", "ひく"],
        answerDisplay: "弾く (ひく)",
        explanation:
          "Group 1 verbs shift the i-sound before ます to the u-sound: 弾きます → 弾く.",
      },
      {
        cue: "Convert to dictionary form to express ability (“can drive a car”)",
        before: "わたしは車を",
        baseVerb: "運転します",
        after: "ことができます。",
        acceptedAnswers: ["運転する", "うんてんする"],
        answerDisplay: "運転する (うんてんする)",
        explanation:
          "Group 3 します becomes する in dictionary form: 運転する + ことができます.",
      },
    ],
  },

  "mnn18-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine the two sentences using 〜まえに (“Brush your teeth before going to bed”)",
        sourceSentence: "寝ます。歯を磨きます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "寝るまえに、歯を磨きます。",
        requiredKeywords: ["まえに", "前に"],
        explanation:
          "Convert 寝ます to dictionary form (寝る) and attach まえに before the main action.",
      },
      {
        cue: "Combine the two sentences using 〜まえに (“Call your friend before going out”)",
        sourceSentence: "出かけます。友達に電話をかけます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "出かけるまえに、友達に電話をかけます。",
        requiredKeywords: ["まえに", "前に"],
        explanation:
          "Group 2 出かけます becomes 出かける in dictionary form, followed by まえに.",
      },
    ],
  },

  "mnn18-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "My hobby is watching movies.",
        patternHint: "Pattern: 私の趣味は [V-辞書形] ことです。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "私の趣味は映画を見ることです。",
        requiredKeywords: ["趣味", "しゅみ", "ことです"],
        explanation:
          "Attach ことです to the dictionary form (見ることです) to turn the action into a noun phrase.",
      },
      {
        cue: "My hobby is cooking (making dishes).",
        patternHint: "Pattern: 私の趣味は [V-辞書形] ことです。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "私の趣味は料理を作ることです。",
        requiredKeywords: ["趣味", "しゅみ", "ことです"],
        explanation:
          "Use the dictionary form right before ことです (料理を作ることです).",
      },
    ],
  },

  // ── MNN Lesson 19 ──────────────────────────────────────────────────────────
  "mnn19-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to ask a friend if they have ever climbed Mount Fuji in their life. Which sentence is natural?",
        options: [
          {
            text: "富士山に登ったことがありますか。",
            correct: true,
            explanation:
              "V-たことがあります asks about general life experience (“have you ever...?”).",
          },
          {
            text: "富士山に登ることがありますか。",
            correct: false,
            explanation:
              "Dictionary form + ことがあります means “are there times when you climb...?” (habitual).",
          },
          {
            text: "きのう、富士山に登ったことがありますか。",
            correct: false,
            explanation:
              "Do not pair 〜たことがあります with a specific recent time word like きのう.",
          },
        ],
      },
      {
        prompt:
          "You want to tell a friend simply that you ate ramen yesterday. Which sentence is natural?",
        options: [
          {
            text: "きのう、ラーメンを食べたことがあります。",
            correct: false,
            explanation:
              "〜たことがあります is for general life experience, not a specific event yesterday.",
          },
          {
            text: "きのう、ラーメンを食べました。",
            correct: true,
            explanation:
              "Use simple past (食べました) when stating a specific event at a concrete time like きのう.",
          },
          {
            text: "きのう、ラーメンを食べることがあります。",
            correct: false,
            explanation:
              "Dictionary form + ことがあります means “sometimes I eat,” which clashes with きのう.",
          },
        ],
      },
    ],
  },

  "mnn19-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into representative weekend activities using 〜たり、〜たりします",
        sourceSentence: "休みの日は掃除をします。洗濯をします。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "休みの日は掃除をしたり、洗濯をしたりします。",
        requiredKeywords: ["したり", "します"],
        explanation:
          "Change します to したり for each representative action and finish the sentence with します.",
      },
      {
        cue: "Combine into representative travel activities using 〜たり、〜たりしました",
        sourceSentence: "京都でお寺を見ました。写真を撮りました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "京都でお寺を見たり、写真を撮ったりしました。",
        requiredKeywords: ["見たり", "みたり", "撮ったり", "とったり", "しました"],
        explanation:
          "Build 〜たり from the た-form (見た → 見たり, 撮った → 撮ったり) and put the past tense on final しました.",
      },
    ],
  },

  "mnn19-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "It became warm.",
        patternHint: "Pattern: い-adj(く) + なりました",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "暖かくなりました。",
        requiredKeywords: ["なりま", "くな"],
        explanation:
          "For い-adjectives, change the final い to く before なります/なりました (暖かい → 暖かくなりました).",
      },
      {
        cue: "My Japanese became good (improved).",
        patternHint: "Pattern: な-adj・N(に) + なりました",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "日本語が上手になりました。",
        requiredKeywords: ["なりま", "にな"],
        explanation:
          "For な-adjectives and nouns, attach に before なります/なりました (上手になりました).",
      },
    ],
  },

  // ── MNN Lesson 20 ──────────────────────────────────────────────────────────
  "mnn20-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You are chatting casually with a close friend and want to ask “Are you free tomorrow?” Which is natural plain form?",
        options: [
          {
            text: "あした、ひまだか。",
            correct: false,
            explanation:
              "In casual questions, drop だ and か and use rising intonation instead.",
          },
          {
            text: "あした、ひま？",
            correct: true,
            explanation:
              "Casual plain-form questions with な-adjectives or nouns drop だ and use rising intonation.",
          },
          {
            text: "あした、ひまですか。",
            correct: false,
            explanation:
              "This is polite (です/ます) style rather than casual plain form.",
          },
        ],
      },
      {
        prompt:
          "You are chatting casually with a friend and want to ask “Are you going to the party tonight?” Which is natural plain form?",
        options: [
          {
            text: "今晩、パーティーに行くですか。",
            correct: false,
            explanation:
              "Never attach ですか directly to a dictionary-form verb.",
          },
          {
            text: "今晩、パーティーに行きますか。",
            correct: false,
            explanation:
              "This is polite style rather than casual plain form.",
          },
          {
            text: "今晩、パーティーに行く？",
            correct: true,
            explanation:
              "In casual plain form, use the dictionary form (行く) with rising intonation.",
          },
        ],
      },
    ],
  },

  "mnn20-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Convert the polite past negative into casual plain form (“didn’t eat”)",
        before: "今朝は時間がなくて、朝ごはんを",
        baseVerb: "食べませんでした",
        after: "。",
        acceptedAnswers: ["食べなかった", "たべなかった"],
        answerDisplay: "食べなかった (たべなかった)",
        explanation:
          "Start from ない-form (食べない) and change final い to かった → 食べなかった.",
      },
      {
        cue: "Convert the polite past negative into casual plain form (“didn’t go”)",
        before: "きのうは疲れていたから、どこも",
        baseVerb: "行きませんでした",
        after: "。",
        acceptedAnswers: ["行かなかった", "いかなかった"],
        answerDisplay: "行かなかった (いかなかった)",
        explanation:
          "Plain past negative of 行きます is 行かない → 行かなかった.",
      },
    ],
  },

  "mnn20-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite the polite sentence into casual plain form (普通形)",
        sourceSentence: "きのうは寒かったですが、楽しかったです。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "きのうは寒かったけど、楽しかった。",
        requiredKeywords: ["寒かった", "さむかった", "楽しかった", "たのしかった"],
        explanation:
          "For い-adjectives in plain form, simply drop です (寒かった, 楽しかった) and relax ですが to けど/が.",
      },
      {
        cue: "Rewrite the polite sentence into casual plain form (普通形)",
        sourceSentence: "この辞書は便利ですから、毎日使います。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "この辞書は便利だから、毎日使う。",
        requiredKeywords: ["便利だ", "べんりだ", "使う", "つかう"],
        explanation:
          "Change な-adjective です to だ (便利だから) and shift 使います to dictionary form (使う).",
      },
    ],
  },

  "mnn20-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I went to Shibuya with a friend yesterday (casual, to a friend).",
        patternHint: "Pattern: きのう [V-た / V-なかった]。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "きのう友達と渋谷へ行ったよ。",
        requiredKeywords: ["きのう", "昨日", "た", "だ"],
        explanation:
          "Use plain past (行った) and avoid polite です/ます endings.",
      },
      {
        cue: "I didn’t study yesterday (casual, to a friend).",
        patternHint: "Pattern: きのう [V-なかった]。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "きのうは勉強しなかった。",
        requiredKeywords: ["きのう", "昨日", "なかった"],
        explanation:
          "Form the plain past negative by changing 〜ない to 〜なかった (勉強しなかった).",
      },
    ],
  },

  // ── MNN Lesson 21 ──────────────────────────────────────────────────────────
  "mnn21-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to seek agreement from a coworker: “It will rain tomorrow, won’t it?” Which sentence uses でしょう？ correctly?",
        options: [
          {
            text: "あしたは雨でしょう？",
            correct: true,
            explanation:
              "Nouns and な-adjectives drop だ directly before でしょう？ (雨でしょう？).",
          },
          {
            text: "あしたは雨だでしょう？",
            correct: false,
            explanation:
              "Never keep だ before でしょう. Attach でしょう directly to the noun.",
          },
          {
            text: "あしたは雨ですでしょう？",
            correct: false,
            explanation:
              "Never combine です and でしょう together.",
          },
        ],
      },
      {
        prompt:
          "You want to seek agreement from a friend: “That movie was interesting, wasn’t it?” Which sentence uses でしょう？ correctly?",
        options: [
          {
            text: "あの映画はおもしろかったですでしょう？",
            correct: false,
            explanation:
              "Drop です before でしょう. Use plain form (おもしろかった) + でしょう？.",
          },
          {
            text: "あの映画はおもしろかっただでしょう？",
            correct: false,
            explanation:
              "い-adjectives never take だ.",
          },
          {
            text: "あの映画はおもしろかったでしょう？",
            correct: true,
            explanation:
              "Attach でしょう？ directly to the plain past い-adjective (おもしろかったでしょう？).",
          },
        ],
      },
    ],
  },

  "mnn21-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Put the noun into plain form before と思います (“I think tomorrow will be rainy”)",
        before: "あしたは",
        baseVerb: "雨です",
        after: "と思います。",
        acceptedAnswers: ["雨だ", "あめだ"],
        answerDisplay: "雨だ (あめだ)",
        explanation:
          "Nouns require だ in plain affirmative right before と思います (雨だと思います).",
      },
      {
        cue: "Put the な-adjective into plain form before と思います (“I think this town is quiet”)",
        before: "この町はとても",
        baseVerb: "静かです",
        after: "と思います。",
        acceptedAnswers: ["静かだ", "しずかだ"],
        answerDisplay: "静かだ (しずかだ)",
        explanation:
          "な-adjectives must include だ in plain affirmative before と思います (静かだと思います).",
      },
    ],
  },

  "mnn21-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn the statement into your guess/opinion using 〜と思います",
        sourceSentence: "あしたは雪が降ります。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "あしたは雪が降ると思います。",
        requiredKeywords: ["降る", "ふる", "と思います", "とおもいます"],
        explanation:
          "Convert the verb to plain form (降ります → 降る) before adding と思います.",
      },
      {
        cue: "Turn the statement into your guess/opinion using 〜と思います",
        sourceSentence: "田中さんはまだ会社にいます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "田中さんはまだ会社にいると思います。",
        requiredKeywords: ["いる", "と思います", "とおもいます"],
        explanation:
          "Change います to plain form いる right before と思います.",
      },
    ],
  },

  "mnn21-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I think Japanese food is delicious.",
        patternHint: "Pattern: [Topic] は [Plain form] と思います。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "日本料理はおいしいと思います。",
        requiredKeywords: ["と思います", "とおもいます"],
        explanation:
          "い-adjectives stay in plain form without だ before と思います (おいしいと思います).",
      },
      {
        cue: "I think learning kanji is useful (convenient/important).",
        patternHint: "Pattern: [Topic] は [Plain form] と思います。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "漢字の勉強は大切だと思います。",
        requiredKeywords: ["と思います", "とおもいます"],
        explanation:
          "Remember to add だ for な-adjectives and nouns right before と思います (大切だと思います).",
      },
    ],
  },

  // ── MNN Lesson 22 ──────────────────────────────────────────────────────────
  "mnn22-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “This is the photo Yamada took.” Which noun-modifying clause is grammatically correct?",
        options: [
          {
            text: "これは山田さんが撮った写真です。",
            correct: true,
            explanation:
              "Inside a noun-modifying clause, the subject takes が (山田さんが) and the verb is in plain form (撮った).",
          },
          {
            text: "これは山田さんは撮った写真です。",
            correct: false,
            explanation:
              "は cannot mark the subject inside a noun-modifying clause. Use が instead.",
          },
          {
            text: "これは山田さんが撮りました写真です。",
            correct: false,
            explanation:
              "Polite ました cannot directly modify a noun. Use plain past (撮った).",
          },
        ],
      },
      {
        prompt:
          "You want to say “The person wearing glasses is Mr. Sato.” Which noun-modifying clause is correct?",
        options: [
          {
            text: "眼鏡をかけています人は佐藤さんです。",
            correct: false,
            explanation:
              "Use plain form (かけている), not polite います, directly before a noun.",
          },
          {
            text: "眼鏡をかけている人は佐藤さんです。",
            correct: true,
            explanation:
              "Plain progressive (かけている) directly modifies 人 without any particle in between.",
          },
          {
            text: "眼鏡をかけているの人は佐藤さんです。",
            correct: false,
            explanation:
              "Do not insert の between a verb clause and the noun it modifies.",
          },
        ],
      },
    ],
  },

  "mnn22-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use plain progressive form to modify 人 (“the person who is drinking coffee over there”)",
        before: "あそこでコーヒーを",
        baseVerb: "飲む",
        after: "人はミラーさんです。",
        acceptedAnswers: ["飲んでいる", "のんでいる"],
        answerDisplay: "飲んでいる (のんでいる)",
        explanation:
          "Use plain progressive V-ている (飲んでいる) directly before the noun 人.",
      },
      {
        cue: "Use plain progressive form to modify 人 (“the person who is talking on the phone over there”)",
        before: "あそこで電話を",
        baseVerb: "かける",
        after: "人は田中さんです。",
        acceptedAnswers: ["かけている"],
        answerDisplay: "かけている",
        explanation:
          "Change かけています to plain form かけている right before the noun 人.",
      },
    ],
  },

  "mnn22-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "The book I bought yesterday is very interesting.",
        patternHint: "Pattern: [Plain clause] + 本 / 映画 / 店 / 部屋 は ...",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "きのう買った本はとてもおもしろいです。",
        requiredKeywords: ["本", "ほん"],
        explanation:
          "Place the plain-form clause (きのう買った) directly before 本 to modify it.",
      },
      {
        cue: "I want a room that is bright and quiet.",
        patternHint: "Pattern: [Plain clause / Adj] + 部屋 / ところ が ほしいです。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "明るくて静かな部屋がほしいです。",
        requiredKeywords: ["部屋", "へや", "ところ"],
        explanation:
          "Modify the target noun directly with the describing clause or adjectives before ほしいです.",
      },
    ],
  },

  // ── MNN Lesson 23 ──────────────────────────────────────────────────────────
  "mnn23-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use the right tense before とき (“When I go to bed [right before sleeping], I say goodnight”)",
        before: "毎晩",
        baseVerb: "寝る",
        after: "とき、「おやすみなさい」と言います。",
        acceptedAnswers: ["寝る", "ねる"],
        answerDisplay: "寝る (ねる)",
        explanation:
          "Because you say goodnight BEFORE falling asleep, use dictionary form (寝るとき).",
      },
      {
        cue: "Use the right tense before とき (“When I went to Paris [after arriving], I visited a museum”)",
        before: "パリへ",
        baseVerb: "行く",
        after: "とき、美術館へ行きました。",
        acceptedAnswers: ["行った", "いった"],
        answerDisplay: "行った (いった)",
        explanation:
          "Visiting the museum happened AFTER arriving in Paris, so use た-form (行ったとき).",
      },
    ],
  },

  "mnn23-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into an automatic machine result using 〜と",
        sourceSentence: "これを右へ回します。音が大きくなります。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "これを右へ回すと、音が大きくなります。",
        requiredKeywords: ["回すと", "まわすと"],
        explanation:
          "Use dictionary form (回します → 回す) + と to link an action to its automatic mechanical result.",
      },
      {
        cue: "Combine into a fixed directional result using 〜と",
        sourceSentence: "あの角を左へ曲がります。駅があります。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "あの角を左へ曲がると、駅があります。",
        requiredKeywords: ["曲がると", "まがると"],
        explanation:
          "Dictionary form + と (曲がると) naturally expresses what automatically appears when giving directions.",
      },
    ],
  },

  "mnn23-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "When I am tired, I listen to music.",
        patternHint: "Pattern: [Clause] とき、〜ます。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "疲れたとき、音楽を聞きます。",
        requiredKeywords: ["とき", "時"],
        explanation:
          "Use 疲れたとき (state of being tired) before the main clause.",
      },
      {
        cue: "When I was a child, I often played in the park.",
        patternHint: "Pattern: [Noun] の とき、〜ました。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "子どものとき、よく公園で遊びました。",
        requiredKeywords: ["とき", "時"],
        explanation:
          "Connect a noun to とき with の (子どものとき).",
      },
    ],
  },

  // ── MNN Lesson 24 ──────────────────────────────────────────────────────────
  "mnn24-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Express receiving a favor using 〜てもらいました (“had my senior check my report”)",
        before: "先輩にレポートを",
        baseVerb: "直す",
        after: "。",
        acceptedAnswers: ["直してもらいました", "なおしてもらいました"],
        answerDisplay: "直してもらいました (なおしてもらいました)",
        explanation:
          "With Person に as the giver of the favor, pair V-て (直して) with もらいました.",
      },
      {
        cue: "Express receiving a favor using 〜てもらいました (“had Mr. Yamada teach me kanji”)",
        before: "山田さんに漢字を",
        baseVerb: "教える",
        after: "。",
        acceptedAnswers: ["教えてもらいました", "おしえてもらいました"],
        answerDisplay: "教えてもらいました (おしえてもらいました)",
        explanation:
          "Group 2 教える becomes 教えて, plus もらいました (教えてもらいました) when receiving a favor from someone.",
      },
    ],
  },
};
