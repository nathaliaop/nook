import type { ExerciseVariantsRegistry } from "@/lib/exercise-variants";

/**
 * Curated rotating grammar variants for Japanese batch jp-4 (55 cards):
 * MNN Lessons 24-32 and 35-42.
 *
 * Each entry supplies 2 additional variants (3 total prompts per card including
 * the original primary payload). Rotation advances strictly on Right answers.
 */
export const JP_VARIANTS_4: ExerciseVariantsRegistry = {
  // ── MNN Lesson 24 ──────────────────────────────────────────────────────────
  "mnn24-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite to express gratitude from your perspective using 〜てくれました",
        sourceSentence: "山田さんは私に自転車を直しました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "山田さんが自転車を直してくれました。",
        requiredKeywords: ["直してくれました", "なおしてくれました"],
        explanation:
          "Change 直しました → 直してくれました and drop 私に, since くれます already shows the favor was for you.",
      },
      {
        cue: "Rewrite to express gratitude from your perspective using 〜てくれました",
        sourceSentence: "友達は私を空港まで送りました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "友達が空港まで送ってくれました。",
        requiredKeywords: ["送ってくれました", "おくってくれました"],
        explanation:
          "Use 送ってくれました (送る → 送って + くれました) to show appreciation for a friend driving you to the airport.",
      },
    ],
  },

  "mnn24-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "My older sister taught me how to cook curry.",
        patternHint: "Pattern: [Person] が V-てくれました / [Person] に V-てもらいました",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "姉がカレーの作り方を教えてくれました。",
        requiredKeywords: [
          "てくれました",
          "てもらいました",
          "てあげました",
          "でくれました",
          "でもらいました",
          "であげました",
        ],
        explanation:
          "Use が + てくれました when the giver is the subject, or に + てもらいました when you are the subject.",
      },
      {
        cue: "I had my friend take a photo for me in front of the temple.",
        patternHint: "Pattern: [Person] に V-てもらいました / [Person] が V-てくれました",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "お寺の前で友達に写真を撮ってもらいました。",
        requiredKeywords: [
          "てもらいました",
          "てくれました",
          "てあげました",
          "でもらいました",
          "でくれました",
          "であげました",
        ],
        explanation:
          "V-てもらいました highlights that you received the favor (often after asking), with the doer marked by に.",
      },
    ],
  },

  // ── MNN Lesson 25 ──────────────────────────────────────────────────────────
  "mnn25-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Form the 〜たら conditional (“When you arrive at the station, please call me”)",
        before: "駅に",
        baseVerb: "着く",
        after: "、電話をしてください。",
        acceptedAnswers: ["着いたら", "ついたら"],
        answerDisplay: "着いたら (ついたら)",
        explanation:
          "Build 〜たら from the た-form: 着く → 着いた → 着いたら. It pairs naturally with requests like 〜てください.",
      },
      {
        cue: "Form the 〜たら conditional (“If it rains tomorrow, let’s stay home”)",
        before: "あした雨が",
        baseVerb: "降る",
        after: "、家にいましょう。",
        acceptedAnswers: ["降ったら", "ふったら"],
        answerDisplay: "降ったら (ふったら)",
        explanation:
          "Take the た-form (降った) and add ら → 降ったら to set a condition before a suggestion (〜ましょう).",
      },
    ],
  },

  "mnn25-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Even if it is raining, I will go jogging in the park.",
        patternHint: "Pattern: [V-て / い-adj くて / な-adj or N で] も、〜",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "雨が降っても、公園でジョギングをします。",
        requiredKeywords: ["ても", "でも", "たら", "だら"],
        explanation:
          "〜ても / 〜でも expresses “even if / even though” when the main action happens regardless of the condition.",
      },
      {
        cue: "If I save enough money, I want to buy a new laptop.",
        patternHint: "Pattern: [V-た / Adj-かった] ら、〜",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "お金がたまったら、新しいパソコンを買いたいです。",
        requiredKeywords: ["たら", "だら", "ても", "でも"],
        explanation:
          "〜たら smoothly introduces a future condition or milestone followed by a wish (〜たいです).",
      },
    ],
  },

  // ── MNN Lesson 26 ──────────────────────────────────────────────────────────
  "mnn26-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Ask for advice using 〜たらいいですか (“Where should I buy a ticket?”)",
        before: "コンサートに行きたいんですが、どこで切符を",
        baseVerb: "買う",
        after: "いいですか。",
        acceptedAnswers: ["買ったら", "かったら"],
        answerDisplay: "買ったら (かったら)",
        explanation:
          "Question word + V-たらいいですか asks for guidance: 買う → 買った + ら = 買ったらいいですか.",
      },
      {
        cue: "Ask for advice using 〜たらいいですか (“What should I bring to the party?”)",
        before: "パーティーに何を",
        baseVerb: "持っていく",
        after: "いいですか。",
        acceptedAnswers: [
          "持っていったら",
          "もっていったら",
          "持って行ったら",
        ],
        answerDisplay: "持っていったら (もっていったら)",
        explanation:
          "Remember the irregular た-form of 行く: 行った → 持っていったらいいですか.",
      },
    ],
  },

  "mnn26-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Make the request much more polite using 〜ていただけませんか",
        sourceSentence: "ここに名前を書いてください。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "ここに名前を書いていただけませんか。",
        requiredKeywords: ["書いていただけませんか", "かいていただけませんか"],
        explanation:
          "Swap ください → いただけませんか after the て-form (書いて) to make the request courteous and soft.",
      },
      {
        cue: "Make the request much more polite using 〜ていただけませんか",
        sourceSentence: "この書類をチェックしてください。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "この書類をチェックしていただけませんか。",
        requiredKeywords: ["チェックしていただけませんか", "していただけませんか"],
        explanation:
          "Attach いただけませんか to the て-form (チェックして) when politely asking a coworker or superior for help.",
      },
    ],
  },

  "mnn26-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I lost my wallet, so I am going to the police box (explaining why).",
        patternHint: "Pattern: [Plain form] + んです (な-adj/N + なんです)",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "財布をなくしたので、交番へ行くんです。",
        requiredKeywords: ["んです", "たらいいですか", "だらいいですか"],
        explanation:
          "Use plain form + んです (行くんです) to share background context or explain the reason for your action.",
      },
      {
        cue: "I want to learn Japanese cooking. Which class should I take?",
        patternHint: "Pattern: 〜たいんですが、[QW] + V-たらいいですか",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "日本料理を習いたいんですが、どのクラスを受けたらいいですか。",
        requiredKeywords: ["んです", "んですが", "たらいいですか", "だらいいですか"],
        explanation:
          "Pairing 〜んですが (context) with 〜たらいいですか (asking advice) is a natural everyday conversation pattern.",
      },
    ],
  },

  // ── MNN Lesson 27 ──────────────────────────────────────────────────────────
  "mnn27-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate into polite potential form (“can read kanji”)",
        before: "マリアさんは漢字が",
        baseVerb: "読む",
        after: "。",
        acceptedAnswers: ["読めます", "よめます"],
        answerDisplay: "読めます (よめます)",
        explanation:
          "Group 1 verbs change the u-ending to the e-row + ます: 読む → 読める → 読めます.",
      },
      {
        cue: "Conjugate into polite potential form (“can eat natto”)",
        before: "わたしは納豆が",
        baseVerb: "食べる",
        after: "。",
        acceptedAnswers: ["食べられます", "たべられます"],
        answerDisplay: "食べられます (たべられます)",
        explanation:
          "Group 2 verbs drop る and add られます: 食べる → 食べられる → 食べられます.",
      },
    ],
  },

  "mnn27-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using the shorter potential form",
        sourceSentence: "私は自転車に乗ることができます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "私は自転車に乗れます。",
        requiredKeywords: ["乗れます", "のれます"],
        explanation:
          "Group 1 乗る becomes 乗れます. Note that particle に stays に (only を shifts to が).",
      },
      {
        cue: "Rewrite using the shorter potential form",
        sourceSentence: "弟は車を運転することができます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "弟は車が運転できます。",
        requiredKeywords: ["が運転できます", "がうんてんできます", "運転できます", "うんてんできます"],
        explanation:
          "する becomes できます in the potential form, and the direct object particle を shifts to が.",
      },
    ],
  },

  "mnn27-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I can swim, but I can only swim about 25 meters.",
        patternHint: "Pattern: [Potential V] が、[Amount] しか + negative",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "泳げますが、25メートルしか泳げません。",
        requiredKeywords: ["げます", "けます", "めます", "せます", "れます", "られます", "しか"],
        explanation:
          "〜しか always pairs with a negative verb (泳げません) to emphasize “only (this small amount).”",
      },
      {
        cue: "You can see Mount Fuji from this window on clear days.",
        patternHint: "Pattern: [Location] から [N] が見えます / 聞こえます",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "晴れた日には、この窓から富士山が見えます。",
        requiredKeywords: ["見えます", "みえます", "聞こえます", "きこえます", "けます", "めます", "れます", "られます"],
        explanation:
          "Use 見えます (comes into view) with が when something is naturally visible without deliberate effort.",
      },
    ],
  },

  // ── MNN Lesson 28 ──────────────────────────────────────────────────────────
  "mnn28-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “I study Japanese while listening to music,” with studying as the main activity. Which sentence is correct?",
        options: [
          {
            text: "音楽を聞きながら、日本語を勉強します。",
            correct: true,
            explanation:
              "In V1-ながら V2, V2 is the main action (勉強します) and V1 uses the ます-stem (聞き).",
          },
          {
            text: "日本語を勉強しながら、音楽を聞きます。",
            correct: false,
            explanation:
              "This makes listening to music the main focus and studying the background action.",
          },
          {
            text: "音楽を聞いてながら、日本語を勉強します。",
            correct: false,
            explanation:
              "ながら attaches to the ます-stem (聞き), never to the て-form (聞いて).",
          },
        ],
      },
      {
        prompt:
          "You want to say “Let’s talk while drinking tea,” where talking is the main purpose. Which option is natural?",
        options: [
          {
            text: "話しながら、お茶を飲みましょう。",
            correct: false,
            explanation:
              "Putting 飲みましょう second makes drinking tea the main goal instead of talking.",
          },
          {
            text: "お茶を飲んでながら、話しましょう。",
            correct: false,
            explanation:
              "ながら must attach to the ます-stem (飲み), not the て-form (飲んで).",
          },
          {
            text: "お茶を飲みながら、話しましょう。",
            correct: true,
            explanation:
              "飲み (ます-stem) + ながら + 話しましょう puts talking as the main activity.",
          },
        ],
      },
    ],
  },

  "mnn28-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Stack reasons using plain form + し (“This shop is cheap, delicious, and I often go there”)",
        before: "この店は",
        baseVerb: "安い",
        after: "、おいしいし、よく行きます。",
        acceptedAnswers: ["安いし", "やすいし"],
        answerDisplay: "安いし (やすいし)",
        explanation:
          "い-adjectives keep their plain form directly before し: 安い → 安いし.",
      },
      {
        cue: "Stack reasons using plain form + し (“Mr. Sato is kind, good at cooking, and popular”)",
        before: "佐藤さんは",
        baseVerb: "親切だ",
        after: "、料理も上手だし、人気があります。",
        acceptedAnswers: ["親切だし", "しんせつだし"],
        answerDisplay: "親切だし (しんせつだし)",
        explanation:
          "な-adjectives keep だ before し: 親切だ → 親切だし.",
      },
    ],
  },

  // ── MNN Lesson 29 ──────────────────────────────────────────────────────────
  "mnn29-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Describe a visible resulting state with intransitive 〜ています (“the window is open”)",
        before: "あ、教室の窓が",
        baseVerb: "開く",
        after: "よ。",
        acceptedAnswers: ["開いています", "あいています"],
        answerDisplay: "開いています (あいています)",
        explanation:
          "Intransitive 開く + ています describes the current visible state (“is open”) with subject marker が.",
      },
      {
        cue: "Describe a visible resulting state with intransitive 〜ています (“the pocket is torn”)",
        before: "コートのポケットが",
        baseVerb: "破れる",
        after: "。",
        acceptedAnswers: ["破れています", "やぶれています"],
        answerDisplay: "破れています (やぶれています)",
        explanation:
          "Intransitive Group 2 破れる → 破れています describes the observable damaged state.",
      },
    ],
  },

  "mnn29-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using 〜てしまいました to show accidental regret",
        sourceSentence: "電車に傘を忘れました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "電車に傘を忘れてしまいました。",
        requiredKeywords: ["忘れてしまいました", "わすれてしまいました"],
        explanation:
          "Adding 〜てしまいました expresses regret over an unintended mistake (“I accidentally left it behind”).",
      },
      {
        cue: "Rewrite using 〜てしまいました to show complete finishing",
        sourceSentence: "その小説を全部読みました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "その小説を全部読んでしまいました。",
        requiredKeywords: ["読んでしまいました", "よんでしまいました"],
        explanation:
          "With 読む (voiced で-form: 読んで), 読んでしまいました highlights finishing the whole novel completely.",
      },
    ],
  },

  "mnn29-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I accidentally dropped and broke my favorite mug.",
        patternHint: "Pattern: 〜を V-てしまいました (or V-でしまいました)",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "お気に入りのマグカップを落として割ってしまいました。",
        requiredKeywords: ["てしまいま", "でしまいま", "てしまっ", "でしまっ"],
        explanation:
          "V-てしまいました adds the feeling of “oops, I ended up breaking it” to an accidental event.",
      },
      {
        cue: "I finished all of my homework before dinner.",
        patternHint: "Pattern: 〜までに、〜を V-てしまいました",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "晩ごはんの前に宿題を全部やってしまいました。",
        requiredKeywords: ["てしまいま", "でしまいま", "てしまっ", "でしまっ"],
        explanation:
          "Besides regret, 〜てしまいました also expresses satisfying total completion (“got it all done”).",
      },
    ],
  },

  // ── MNN Lesson 30 ──────────────────────────────────────────────────────────
  "mnn30-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use transitive 〜てあります to describe an intentional state (“a map has been hung on the wall”)",
        before: "壁に大きい地図が",
        baseVerb: "掛ける",
        after: "。",
        acceptedAnswers: ["掛けてあります", "かけてあります"],
        answerDisplay: "掛けてあります (かけてあります)",
        explanation:
          "Transitive V-てあります shows someone hung the map on purpose and it remains there, taking が.",
      },
      {
        cue: "Use transitive 〜てあります to describe an intentional state (“the room is already reserved”)",
        before: "ホテルの部屋はもう",
        baseVerb: "予約する",
        after: "から、安心してください。",
        acceptedAnswers: ["予約してあります", "よやくしてあります"],
        answerDisplay: "予約してあります (よやくしてあります)",
        explanation:
          "Transitive 予約する + てあります conveys that the reservation has been made in advance and is all set.",
      },
    ],
  },

  "mnn30-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I will buy the Shinkansen tickets in advance before the trip.",
        patternHint: "Pattern: 〜まえに、〜を V-ておきます。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "旅行の前に新幹線の切符を買っておきます。",
        requiredKeywords: ["ておき", "でおき", "ておい", "でおい"],
        explanation:
          "V-ておきます expresses doing something ahead of time as preparation for a future event.",
      },
      {
        cue: "After using the scissors, please put them back in the drawer.",
        patternHint: "Pattern: 〜たら、〜を V-ておいてください。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "はさみを使ったら、引き出しにしまっておいてください。",
        requiredKeywords: ["ておき", "でおき", "ておい", "でおい"],
        explanation:
          "〜ておきます is also used for tidying up afterward so things are ready for the next time.",
      },
    ],
  },

  // ── MNN Lesson 31 ──────────────────────────────────────────────────────────
  "mnn31-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to tell a friend “I am thinking of studying abroad next year” as an ongoing personal plan. Which sentence fits best?",
        options: [
          {
            text: "来年、留学する予定です。",
            correct: false,
            explanation:
              "予定です implies a fixed, official schedule rather than a personal thought you are still considering.",
          },
          {
            text: "来年、留学しようと思っています。",
            correct: true,
            explanation:
              "Volitional + と思っています expresses a personal intention you have been thinking about for a while.",
          },
          {
            text: "来年、留学しよう予定です。",
            correct: false,
            explanation:
              "予定です attaches to the dictionary form (留学する予定), never to the volitional form.",
          },
        ],
      },
      {
        prompt:
          "You want to state an official travel timetable: “The train is scheduled to depart at 8:15.” Which sentence is natural?",
        options: [
          {
            text: "電車は8時15分に出発するつもりです。",
            correct: false,
            explanation:
              "つもりです only applies to a person’s own intention, never to an inanimate train.",
          },
          {
            text: "電車は8時15分に出発しようと思っています。",
            correct: false,
            explanation:
              "Volitional + と思っています expresses human personal thought, not a train timetable.",
          },
          {
            text: "電車は8時15分に出発する予定です。",
            correct: true,
            explanation:
              "V-dict + 予定です is the exact pattern for official schedules and timetables.",
          },
        ],
      },
    ],
  },

  "mnn31-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn this into an ongoing personal intention using Volitional form + と思っています",
        sourceSentence: "週末に図書館で勉強します。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "週末に図書館で勉強しようと思っています。",
        requiredKeywords: [
          "勉強しよう",
          "べんきょうしよう",
          "と思っています",
          "とおもっています",
        ],
        explanation:
          "Group 3 する becomes しよう in the volitional form: 勉強する → 勉強しようと思っています.",
      },
      {
        cue: "Turn this into an ongoing personal intention using Volitional form + と思っています",
        sourceSentence: "夏休みに沖縄へ行きます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "夏休みに沖縄へ行こうと思っています。",
        requiredKeywords: [
          "行こう",
          "いこう",
          "と思っています",
          "とおもっています",
        ],
        explanation:
          "Group 1 verbs change the u-ending to o + う: 行く → 行こう + と思っています.",
      },
    ],
  },

  "mnn31-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I do not intend to buy a car this year.",
        patternHint: "Pattern: [V-ない] つもりです",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "今年は車を買わないつもりです。",
        requiredKeywords: ["つもりです", "と思っています", "とおもっています"],
        explanation:
          "Attach つもりです to the ない-form (買わないつもりです) to state a firm decision not to do something.",
      },
      {
        cue: "I am thinking of starting yoga next month.",
        patternHint: "Pattern: [Volitional] と思っています",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "来月からヨガを始めようと思っています。",
        requiredKeywords: ["と思っています", "とおもっています", "つもりです"],
        explanation:
          "Volitional (始めよう) + と思っています naturally expresses an ongoing personal intention.",
      },
    ],
  },

  // ── MNN Lesson 32 ──────────────────────────────────────────────────────────
  "mnn32-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Give advice using ほうがいいです (“It looks like rain, so you had better take an umbrella”)",
        before: "雨が降りそうですから、傘を",
        baseVerb: "持っていく",
        after: "ほうがいいですよ。",
        acceptedAnswers: ["持っていった", "もっていった", "持って行った"],
        answerDisplay: "持っていった (もっていった)",
        explanation:
          "Affirmative advice uses the た-form before ほうがいいです: 持っていく → 持っていったほうがいいですよ.",
      },
      {
        cue: "Give negative advice using ほうがいいです (“You had better not drink too much coffee at night”)",
        before: "夜はコーヒーをあまり",
        baseVerb: "飲む",
        after: "ほうがいいですよ。",
        acceptedAnswers: ["飲まない", "のまない"],
        answerDisplay: "飲まない (のまない)",
        explanation:
          "Negative advice uses the ない-form before ほうがいいです: 飲む → 飲まないほうがいいですよ.",
      },
    ],
  },

  "mnn32-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Soften the prediction into an uncertain possibility (“The train might be delayed”) using 〜かもしれません",
        sourceSentence: "電車が遅れます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "電車が遅れるかもしれません。",
        requiredKeywords: ["遅れるかもしれません", "おくれるかもしれません"],
        explanation:
          "Convert the verb to plain form (遅れる) and add かもしれません to express “might.”",
      },
      {
        cue: "Soften the statement into an uncertain possibility (“Tomorrow might be a holiday”) using 〜かもしれません",
        sourceSentence: "あしたは休みです。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "あしたは休みかもしれません。",
        requiredKeywords: ["休みかもしれません", "やすみかもしれません"],
        explanation:
          "Nouns and な-adjectives drop だ directly before かもしれません: 休み → 休みかもしれません.",
      },
    ],
  },

  "mnn32-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Since the exam is tomorrow, you had better not stay up late tonight.",
        patternHint: "Pattern: [V-ない] + ほうがいいですよ。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "あしたは試験ですから、今夜は遅くまで起きないほうがいいですよ。",
        requiredKeywords: ["ほうがいい", "方がいい"],
        explanation:
          "Use V-ない + ほうがいいですよ to give gentle advice against doing something.",
      },
      {
        cue: "If you are tired, it is better to rest for a little while.",
        patternHint: "Pattern: [V-た] + ほうがいいですよ。",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "疲れたら、少し休んだほうがいいですよ。",
        requiredKeywords: ["ほうがいい", "方がいい"],
        explanation:
          "Pair V-た (休んだ) + ほうがいいですよ to offer warm, practical advice.",
      },
    ],
  },

  // ── MNN Lesson 35 ──────────────────────────────────────────────────────────
  "mnn35-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "A friend says “I want to eat good ramen tonight.” You want to recommend a place near the station. Which sentence is most natural?",
        options: [
          {
            text: "ラーメンを食べると、駅の近くの店がおいしいですよ。",
            correct: false,
            explanation:
              "〜と describes automatic cause-and-effect results and cannot pair with recommendations.",
          },
          {
            text: "ラーメンを食べるなら、駅の近くの店がおいしいですよ。",
            correct: true,
            explanation:
              "〜なら picks up the listener’s topic (“if it’s eating ramen you want”) to give tailored advice.",
          },
          {
            text: "ラーメンを食べれば、駅の近くの店がおいしいですよ。",
            correct: false,
            explanation:
              "〜ば states a general condition rather than responding to the listener’s stated plan.",
          },
        ],
      },
      {
        prompt:
          "A coworker mentions “I’m planning to visit Kyoto next month.” Which reply naturally uses 〜なら to recommend a season or spot?",
        options: [
          {
            text: "京都へ行くなら、朝早くお寺へ行ったほうがいいですよ。",
            correct: true,
            explanation:
              "〜なら directly responds to the listener’s stated plan and introduces helpful advice.",
          },
          {
            text: "京都へ行けば、朝早くお寺へ行ったほうがいいですよ。",
            correct: false,
            explanation:
              "〜ば sounds unnatural here because the main clause is advice reacting to the listener’s topic.",
          },
          {
            text: "京都へ行くと、朝早くお寺へ行ったほうがいいですよ。",
            correct: false,
            explanation:
              "〜と cannot be followed by advice or suggestions like 〜ほうがいいですよ.",
          },
        ],
      },
    ],
  },

  "mnn35-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate into the ば-conditional (“if you press this button”)",
        before: "このボタンを",
        baseVerb: "押す",
        after: "、おつりが出ます。",
        acceptedAnswers: ["押せば", "おせば"],
        answerDisplay: "押せば (おせば)",
        explanation:
          "Group 1 verbs shift the final u-sound to the e-row + ば: 押す → 押せば.",
      },
      {
        cue: "Conjugate into the ば-conditional (“if it is cheap”)",
        before: "値段が",
        baseVerb: "安い",
        after: "、買いたいと思います。",
        acceptedAnswers: ["安ければ", "やすければ"],
        answerDisplay: "安ければ (やすければ)",
        explanation:
          "い-adjectives drop い and add ければ: 安い → 安ければ.",
      },
    ],
  },

  "mnn35-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using 〜ば〜ほど (“The more I listen to this song, the more I like it”)",
        sourceSentence: "この歌をたくさん聞きます。もっと好きになります。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "この歌は聞けば聞くほど好きになります。",
        requiredKeywords: ["聞けば", "きけば", "ほど"],
        explanation:
          "Use V-ば + V-dict + ほど (聞けば聞くほど) to express proportional increase.",
      },
      {
        cue: "Rewrite using 〜ば〜ほど (“The closer to the station an apartment is, the more convenient it is”)",
        sourceSentence: "アパートは駅から近いです。もっと便利です。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "アパートは駅から近ければ近いほど便利です。",
        requiredKeywords: ["近ければ", "ちかければ", "ほど"],
        explanation:
          "With い-adjectives, repeat Adj-ければ + Adj-い + ほど (近ければ近いほど).",
      },
    ],
  },

  "mnn35-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "If I have time this Sunday, I will clean my room.",
        patternHint: "Pattern: [Condition]-ば、[result]",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "今度の日曜日に時間があれば、部屋を掃除します。",
        requiredKeywords: ["ば", "なら"],
        explanation:
          "ある becomes あれば in the ば-conditional, cleanly setting up a practical condition.",
      },
      {
        cue: "If you are looking for Japanese books, that bookstore in Shinjuku is great.",
        patternHint: "Pattern: [Topic] なら、[advice]",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "日本の本なら、新宿のあの本屋がいいですよ。",
        requiredKeywords: ["なら", "ば"],
        explanation:
          "Attach なら directly to a noun (日本の本なら) to pick up a topic and offer a recommendation.",
      },
    ],
  },

  // ── MNN Lesson 36 ──────────────────────────────────────────────────────────
  "mnn36-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “I left early so that I would not be late for the train.” Which sentence uses 〜ように correctly?",
        options: [
          {
            text: "電車に遅れないために、早く家を出ました。",
            correct: false,
            explanation:
              "〜ために pairs with volitional actions, not negative preventive states like 遅れない.",
          },
          {
            text: "電車に遅れないように、早く家を出ました。",
            correct: true,
            explanation:
              "V-ない + ように expresses preventive purpose (“so that I won’t be late”).",
          },
          {
            text: "電車に遅れないようになりましたから、早く家を出ました。",
            correct: false,
            explanation:
              "〜ようになりました describes a gradual change over time, not a one-time preventive goal.",
          },
        ],
      },
      {
        prompt:
          "You want to say “I speak loudly so that people in the back can hear.” Which option is grammatically natural?",
        options: [
          {
            text: "後ろの人に聞こえるために、大きい声で話します。",
            correct: false,
            explanation:
              "聞こえる is non-volitional, so it must take ように rather than ために.",
          },
          {
            text: "後ろの人に聞こえるようにしていますから、大きい声で話します。",
            correct: false,
            explanation:
              "ようにしています describes an ongoing personal habit, not the purpose of speaking loudly.",
          },
          {
            text: "後ろの人に聞こえるように、大きい声で話します。",
            correct: true,
            explanation:
              "Non-volitional 聞こえる + ように naturally expresses “so that (they) can hear.”",
          },
        ],
      },
    ],
  },

  "mnn36-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Express a newly gained ability using ようになりました (“became able to read Japanese newspapers”)",
        before: "一年勉強して、日本の新聞が",
        baseVerb: "読む",
        after: "ようになりました。",
        acceptedAnswers: ["読める", "よめる"],
        answerDisplay: "読める (よめる)",
        explanation:
          "Potential form of Group 1 読む is 読める. Pair with ようになりました to show a newly gained ability.",
      },
      {
        cue: "Express a newly gained ability using ようになりました (“became able to ride a bicycle”)",
        before: "妹は先週やっと自転車に",
        baseVerb: "乗る",
        after: "ようになりました。",
        acceptedAnswers: ["乗れる", "のれる"],
        answerDisplay: "乗れる (のれる)",
        explanation:
          "Group 1 乗る → potential 乗れる + ようになりました expresses acquiring a new skill.",
      },
    ],
  },

  "mnn36-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into one sentence using 〜ように (“Write in big letters so everyone can read it”)",
        sourceSentence: "みんなが読めます。大きい字で書いてください。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "みんなが読めるように、大きい字で書いてください。",
        requiredKeywords: ["読めるように", "よめるように"],
        explanation:
          "Change the potential verb to plain form (読めます → 読める) and attach ように to express the goal.",
      },
      {
        cue: "Combine into one sentence using 〜ように (“I will set an alarm so I do not oversleep”)",
        sourceSentence: "寝坊しません。目覚まし時計をかけます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "寝坊しないように、目覚まし時計をかけます。",
        requiredKeywords: ["寝坊しないように", "ねぼうしないように"],
        explanation:
          "Use V-ない (寝坊しない) + ように to express taking an action to prevent an unwanted outcome.",
      },
    ],
  },

  "mnn36-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I make an effort to eat vegetables every day.",
        patternHint: "Pattern: [V-dict / V-ない] + ようにしています",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "毎日野菜を食べるようにしています。",
        requiredKeywords: ["ようにしています"],
        explanation:
          "V-dict + ようにしています expresses a conscious positive habit you keep up regularly.",
      },
      {
        cue: "I try not to drink too much sweet juice.",
        patternHint: "Pattern: [V-ない] + ようにしています",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "甘いジュースを飲みすぎないようにしています。",
        requiredKeywords: ["ようにしています"],
        explanation:
          "V-ない + ようにしています describes something you consciously try to avoid in daily life.",
      },
    ],
  },

  // ── MNN Lesson 37 ──────────────────────────────────────────────────────────
  "mnn37-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “The telephone was invented by Bell.” Which particle properly marks the inventor?",
        options: [
          {
            text: "電話はベルによって発明されました。",
            correct: true,
            explanation:
              "〜によって + passive is the standard way to credit inventors, authors, and creators.",
          },
          {
            text: "電話はベルに発明されました。",
            correct: false,
            explanation:
              "に marks agents in personal passives, whereas historical inventions and creations take によって.",
          },
          {
            text: "電話はベルで作られました。",
            correct: false,
            explanation:
              "で marks visible materials (like 木で作られる), not the person who invented something.",
          },
        ],
      },
      {
        prompt:
          "You want to say “Sake is made from rice” (where the raw ingredient transforms). Which particle is accurate?",
        options: [
          {
            text: "日本酒は米によって作られます。",
            correct: false,
            explanation:
              "によって marks creators or causes, not raw ingredients.",
          },
          {
            text: "日本酒は米で作られます。",
            correct: false,
            explanation:
              "で is used when the original material remains visibly recognizable (like a wooden table).",
          },
          {
            text: "日本酒は米から作られます。",
            correct: true,
            explanation:
              "から is used for raw materials that undergo fermentation or chemical transformation.",
          },
        ],
      },
    ],
  },

  "mnn37-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Put the verb into past polite passive (“was praised by the teacher”)",
        before: "テストでいい点を取って、先生に",
        baseVerb: "褒める",
        after: "。",
        acceptedAnswers: ["褒められました", "ほめられました"],
        answerDisplay: "褒められました (ほめられました)",
        explanation:
          "Group 2 verbs drop る and add られる: 褒める → 褒められる → 褒められました.",
      },
      {
        cue: "Put the verb into past polite passive (“had my foot stepped on in the train”)",
        before: "混んでいる電車の中で、知らない人に足を",
        baseVerb: "踏む",
        after: "。",
        acceptedAnswers: ["踏まれました", "ふまれました"],
        answerDisplay: "踏まれました (ふまれました)",
        explanation:
          "Group 1 踏む shifts u → a + れる: 踏まれる → 踏まれました.",
      },
    ],
  },

  "mnn37-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite from your perspective using the passive form (“The neighbor’s dog bit my hand”)",
        sourceSentence: "隣の犬がわたしの手を噛みました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "わたしは隣の犬に手を噛まれました。",
        requiredKeywords: ["犬に", "いぬに", "噛まれました", "かまれました"],
        explanation:
          "Make わたしは the topic, mark the doer with に (犬に), keep 手を, and put 噛む into passive (噛まれました).",
      },
      {
        cue: "Rewrite from your perspective using the passive form (“Someone stole my bicycle”)",
        sourceSentence: "だれかがわたしの自転車を盗みました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "わたしはだれかに自転車を盗まれました。",
        requiredKeywords: ["盗まれました", "ぬすまれました"],
        explanation:
          "Group 1 盗む becomes 盗まれました, keeping 自転車を as the affected possession.",
      },
    ],
  },

  "mnn37-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "On my way home, I got caught in the rain.",
        patternHint: "Pattern: [Event] に V-られました (adversative passive)",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "帰り道で雨に降られました。",
        requiredKeywords: ["に", "られました", "されました"],
        explanation:
          "Even intransitive verbs like 降る can take the adversative passive (雨に降られました) to show inconvenience.",
      },
      {
        cue: "I was asked by my boss to attend the meeting.",
        patternHint: "Pattern: [Person] に 〜を V-られました",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "部長に会議への出席を頼まれました。",
        requiredKeywords: ["に", "られました", "されました"],
        explanation:
          "Mark the person who made the request with に and conjugate 頼む → 頼まれました.",
      },
    ],
  },

  // ── MNN Lesson 38 ──────────────────────────────────────────────────────────
  "mnn38-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “I forgot to lock the door.” Which particle belongs after the nominalizer の?",
        options: [
          {
            text: "ドアに鍵をかけるのを忘れました。",
            correct: true,
            explanation:
              "忘れる takes を for the forgotten action, so V-dict + のを忘れました is exact.",
          },
          {
            text: "ドアに鍵をかけるのが忘れました。",
            correct: false,
            explanation:
              "のが pairs with adjectives like 好き or 上手, not with transitive verbs like 忘れる.",
          },
          {
            text: "ドアに鍵をかけるのは忘れました。",
            correct: false,
            explanation:
              "While は can mark contrast, を is the standard direct object particle for 忘れる.",
          },
        ],
      },
      {
        prompt:
          "You want to say “Mr. Tanaka is good at drawing pictures.” Which sentence uses the nominalizer の correctly?",
        options: [
          {
            text: "田中さんは絵を描くのを上手です。",
            correct: false,
            explanation:
              "上手 takes が (not を) for the skill someone is good at.",
          },
          {
            text: "田中さんは絵を描くのが上手です。",
            correct: true,
            explanation:
              "V-dict + のが pairs naturally with 好き, 嫌い, 上手, 下手, 早い, and 遅い.",
          },
          {
            text: "田中さんは絵を描いたので上手です。",
            correct: false,
            explanation:
              "ので means “because,” not nominalizing the verb phrase.",
          },
        ],
      },
    ],
  },

  "mnn38-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Nominalize the verb to say “taking photos of nature is fun”",
        before: "自然の写真を",
        baseVerb: "撮る",
        after: "楽しいです。",
        acceptedAnswers: ["撮るのは", "とるのは"],
        answerDisplay: "撮るのは (とるのは)",
        explanation:
          "Attach のは to the dictionary form (撮るのは) to make the action the topic of 楽しいです.",
      },
      {
        cue: "Nominalize the verb to say “I forgot to bring my umbrella”",
        before: "今朝、傘を",
        baseVerb: "持ってくる",
        after: "忘れました。",
        acceptedAnswers: [
          "持ってくるのを",
          "もってくるのを",
          "持って来るのを",
        ],
        answerDisplay: "持ってくるのを (もってくるのを)",
        explanation:
          "Use dictionary form + のを before 忘れました to say you forgot to do an action.",
      },
    ],
  },

  "mnn38-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite as a cleft sentence emphasizing 去年 (“When I met her was last year”)",
        sourceSentence: "わたしは去年彼女に会いました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "わたしが彼女に会ったのは去年です。",
        requiredKeywords: ["会ったのは", "あったのは", "去年です", "きょねんです"],
        explanation:
          "Wrap the background clause in plain form + のは (switching は → が inside) and put 去年です at the end.",
      },
      {
        cue: "Rewrite as a cleft sentence emphasizing 新しい辞書 (“What I need most is a new dictionary”)",
        sourceSentence: "わたしは新しい辞書が一番必要です。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "わたしが一番必要なのは新しい辞書です。",
        requiredKeywords: [
          "必要なのは",
          "ひつようなのは",
          "新しい辞書です",
          "あたらしいじしょです",
        ],
        explanation:
          "な-adjectives keep な before のは: 必要なのは新しい辞書です.",
      },
    ],
  },

  "mnn38-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I forgot to reply to my friend’s email yesterday.",
        patternHint: "Pattern: [V-dict] のを忘れました",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "昨日、友達のメールに返事をするのを忘れました。",
        requiredKeywords: ["のを", "のが", "のは"],
        explanation:
          "Nominalize the verb with V-dict + のを right before 忘れました.",
      },
      {
        cue: "Learning a foreign language is interesting, isn’t it?",
        patternHint: "Pattern: [V-dict] のは [Adj] です",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "外国語を勉強するのは面白いですね。",
        requiredKeywords: ["のは", "のが", "のを"],
        explanation:
          "V-dict + のは turns an activity into a clean topic for an adjective comment.",
      },
    ],
  },

  // ── MNN Lesson 39 ──────────────────────────────────────────────────────────
  "mnn39-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “I couldn’t sleep because I was worried about the exam.” Which sentence uses て-form cause naturally?",
        options: [
          {
            text: "試験が心配で、眠れませんでした。",
            correct: true,
            explanation:
              "な-adjective + で (心配で) naturally links a cause to an uncontrollable result like 眠れませんでした.",
          },
          {
            text: "試験が心配て、眠れませんでした。",
            correct: false,
            explanation:
              "な-adjectives and nouns use で (not て) for the て-form cause.",
          },
          {
            text: "試験が心配なので、早く寝てください。",
            correct: false,
            explanation:
              "This changes the meaning to a request (“please go to bed early”) instead of stating you couldn’t sleep.",
          },
        ],
      },
      {
        prompt:
          "You want to politely ask to open the window because the room is hot. Which sentence is accurate?",
        options: [
          {
            text: "部屋が暑くて、窓を開けてもいいですか。",
            correct: false,
            explanation:
              "て-form cause cannot be followed by asking permission or making requests.",
          },
          {
            text: "部屋が暑いなので、窓を開けてもいいですか。",
            correct: false,
            explanation:
              "暑い is an い-adjective, so attach ので directly without な (暑いので).",
          },
          {
            text: "部屋が暑いので、窓を開けてもいいですか。",
            correct: true,
            explanation:
              "い-adjective + ので (暑いので) politely and grammatically introduces a permission question.",
          },
        ],
      },
    ],
  },

  "mnn39-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Link the な-adjective cause politely with 〜ので (“because this town is quiet”)",
        before: "この町は",
        baseVerb: "静か",
        after: "、とても住みやすいです。",
        acceptedAnswers: ["静かなので", "しずかなので"],
        answerDisplay: "静かなので (しずかなので)",
        explanation:
          "な-adjectives add な before ので: 静か + な + ので → 静かなので.",
      },
      {
        cue: "Link the negative verb cause with 〜なくて (“because I couldn’t meet my friend, I was sad”)",
        before: "友達に",
        baseVerb: "会えない",
        after: "、寂しかったです。",
        acceptedAnswers: ["会えなくて", "あえなくて"],
        answerDisplay: "会えなくて (あえなくて)",
        explanation:
          "V-ない drops い and adds くて to express cause before an emotion: 会えない → 会えなくて.",
      },
    ],
  },

  "mnn39-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine using て-form cause (“I was relieved to hear you passed”)",
        sourceSentence: "合格の知らせを聞きました。安心しました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "合格の知らせを聞いて、安心しました。",
        requiredKeywords: ["聞いて", "きいて", "安心しました", "あんしんしました"],
        explanation:
          "Connect the cause directly to the feeling (安心しました) using V-て (聞いて).",
      },
      {
        cue: "Combine using て-form cause (“Because the explanation was complicated, I did not understand it”)",
        sourceSentence: "説明が複雑でした。わかりませんでした。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "説明が複雑で、わかりませんでした。",
        requiredKeywords: ["複雑で", "ふくざつで", "わかりませんでした", "分かりませんでした"],
        explanation:
          "な-adjective + で (複雑で) links the reason smoothly to the uncontrollable result わかりませんでした.",
      },
    ],
  },

  "mnn39-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Because I have an important meeting tomorrow, I will prepare tonight.",
        patternHint: "Pattern: [Plain form / N な] + ので、[polite outcome]",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "あしたは大切な会議があるので、今夜準備します。",
        requiredKeywords: ["ので"],
        explanation:
          "〜ので attaches directly to plain-form verbs (あるので) and sounds calmer and more polite than から.",
      },
      {
        cue: "Because I am free this afternoon, shall we go for coffee?",
        patternHint: "Pattern: [な-adj / N] + なので、[invitation]",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "今日の午後は暇なので、コーヒーを飲みに行きませんか。",
        requiredKeywords: ["ので"],
        explanation:
          "Remember to add な after な-adjectives like 暇 before ので (暇なので).",
      },
    ],
  },

  // ── MNN Lesson 40 ──────────────────────────────────────────────────────────
  "mnn40-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “I don’t know when the store opens.” Which embedded question is grammatically correct?",
        options: [
          {
            text: "店がいつ開くかわかりません。",
            correct: true,
            explanation:
              "Use plain form (開く) + か with the inner subject marked by が.",
          },
          {
            text: "店がいつ開きますかわかりません。",
            correct: false,
            explanation:
              "Embedded questions must use plain form (開く), not polite ます-form.",
          },
          {
            text: "店がいつ開くかどうかわかりません。",
            correct: false,
            explanation:
              "どうか is only for yes/no questions and cannot be used together with a question word like いつ.",
          },
        ],
      },
      {
        prompt:
          "You want to ask “Do you know whether tomorrow is a holiday?” Which sentence is accurate?",
        options: [
          {
            text: "あしたは休みだかどうか知っていますか。",
            correct: false,
            explanation:
              "Nouns drop だ before かどうか (休みかどうか).",
          },
          {
            text: "あしたは休みですかどうか知っていますか。",
            correct: false,
            explanation:
              "Never use polite です inside an embedded かどうか clause.",
          },
          {
            text: "あした休みかどうか知っていますか。",
            correct: true,
            explanation:
              "Noun without だ + かどうか (休みかどうか) is the exact embedded yes/no form.",
          },
        ],
      },
    ],
  },

  "mnn40-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Complete with V-てみます (“I will try wearing this coat”)",
        before: "サイズが合うかどうか、このコートを",
        baseVerb: "着る",
        after: "。",
        acceptedAnswers: ["着てみます", "きてみます"],
        answerDisplay: "着てみます (きてみます)",
        explanation:
          "Group 2 着る → 着て + みます means “to try putting on (to see how it fits).”",
      },
      {
        cue: "Complete with V-てみます (“I want to try eating Okinawan food”)",
        before: "一度、沖縄料理を",
        baseVerb: "食べる",
        after: "たいです。",
        acceptedAnswers: ["食べてみ", "たべてみ"],
        answerDisplay: "食べてみ (たべてみ)",
        explanation:
          "Combine て-form + みる with 〜たいです → 食べてみたいです (“want to try eating”).",
      },
    ],
  },

  "mnn40-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Embed the question inside わかりません (“I don’t know where Ms. Sato lives”)",
        sourceSentence: "佐藤さんはどこに住んでいますか。わかりません。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "佐藤さんがどこに住んでいるかわかりません。",
        requiredKeywords: [
          "住んでいるか",
          "すんでいるか",
          "わかりません",
          "分かりません",
        ],
        explanation:
          "Switch 住んでいます → plain form 住んでいる before か, and change 佐藤さんは → 佐藤さんが inside the clause.",
      },
      {
        cue: "Embed the yes/no question inside 確かめます (“I will check whether the shop is open”)",
        sourceSentence: "その店は開いていますか。確かめます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "その店が開いているかどうか確かめます。",
        requiredKeywords: [
          "開いているかどうか",
          "あいているかどうか",
          "確かめます",
          "たしかめます",
        ],
        explanation:
          "Yes/no questions use plain form + かどうか (開いているかどうか) when embedded.",
      },
    ],
  },

  "mnn40-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I will call the restaurant to check whether a table is available.",
        patternHint: "Pattern: 〜かどうか [verb] / 〜てみます",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "席が空いているかどうか、レストランに電話して聞いてみます。",
        requiredKeywords: ["かどうか", "てみ"],
        explanation:
          "Combining 〜かどうか with 〜てみます is a natural way to say “try checking whether...”",
      },
      {
        cue: "I don’t know whether these shoes fit, so I want to try them on.",
        patternHint: "Pattern: 〜かどうかわかりませんから、〜てみたいです",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "この靴が合うかどうかわかりませんから、履いてみたいです。",
        requiredKeywords: ["かどうか", "てみ"],
        explanation:
          "Use plain form + かどうか for uncertainty and V-てみたいです for trying something out.",
      },
    ],
  },

  // ── MNN Lesson 41 ──────────────────────────────────────────────────────────
  "mnn41-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to politely say “I received this souvenir from my department manager.” Which sentence is correct?",
        options: [
          {
            text: "部長にこのお土産をいただきました。",
            correct: true,
            explanation:
              "いただきました is the humble equivalent of もらいました, with the giver marked by に.",
          },
          {
            text: "部長がこのお土産をいただきました。",
            correct: false,
            explanation:
              "With いただきました, the receiver (you) is the subject, not 部長.",
          },
          {
            text: "部長にこのお土産をくださいました。",
            correct: false,
            explanation:
              "くださいました takes the giver as subject (部長がくださいました), not に.",
          },
        ],
      },
      {
        prompt:
          "You want to politely say “The professor kindly lent me a reference book.” Which sentence is natural?",
        options: [
          {
            text: "先生がこの参考書を貸していただきました。",
            correct: false,
            explanation:
              "いただきました requires 先生に (not 先生が), since you are the receiver.",
          },
          {
            text: "先生がこの参考書を貸してさしあげました。",
            correct: false,
            explanation:
              "さしあげました means you gave to a superior, reversing who lent the book.",
          },
          {
            text: "先生がこの参考書を貸してくださいました。",
            correct: true,
            explanation:
              "先生 is the subject doing the kind favor for you, so 貸してくださいました is exact.",
          },
        ],
      },
    ],
  },

  "mnn41-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use the polite downward verb for feeding a pet (“I feed the dog every evening”)",
        before: "毎晩、犬にえさを",
        baseVerb: "やる",
        after: "。",
        acceptedAnswers: ["やります", "やっています"],
        answerDisplay: "やります",
        explanation:
          "やる is the standard verb for giving food or care downward to pets and animals.",
      },
      {
        cue: "Use the respectful giving verb (“My teacher kindly explained the grammar to me”)",
        before: "先生が文法をわかりやすく説明して",
        baseVerb: "くださる",
        after: "。",
        acceptedAnswers: ["くださいました"],
        answerDisplay: "くださいました",
        explanation:
          "くださる has an irregular polite stem: くださいます → past くださいました (not くださりました).",
      },
    ],
  },

  "mnn41-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Upgrade to respectful polite Japanese (replace くれました with くださいました)",
        sourceSentence: "部長が駅まで車で送ってくれました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "部長が駅まで車で送ってくださいました。",
        requiredKeywords: ["送ってくださいました", "おくってくださいました"],
        explanation:
          "Swap くれました → くださいました when a superior like 部長 does a kind favor for you.",
      },
      {
        cue: "Upgrade to humble polite Japanese (replace もらいました with いただきました)",
        sourceSentence: "先生に英語の論文を直してもらいました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "先生に英語の論文を直していただきました。",
        requiredKeywords: ["直していただきました", "なおしていただきました"],
        explanation:
          "Swap もらいました → いただきました when receiving a favor from a teacher or superior.",
      },
    ],
  },

  "mnn41-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "The company president kindly gave me a nice fountain pen.",
        patternHint: "Pattern: [Superior] が 〜をくださいました / [Superior] に 〜をいただきました",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "社長がすてきな万年筆をくださいました。",
        requiredKeywords: ["くださいました", "いただきました"],
        explanation:
          "Use が + くださいました when the superior is the subject, or に + いただきました when you are the subject.",
      },
      {
        cue: "I had the professor check my presentation slides (polite).",
        patternHint: "Pattern: [Superior] に 〜ていただきました",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "先生に発表のスライドを見ていただきました。",
        requiredKeywords: ["いただきました", "くださいました"],
        explanation:
          "先生に + V-ていただきました politely expresses gratitude for a superior’s help.",
      },
    ],
  },

  // ── MNN Lesson 42 ──────────────────────────────────────────────────────────
  "mnn42-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “This app is convenient for practicing kanji.” Which pattern fits 便利です?",
        options: [
          {
            text: "このアプリは漢字を練習するのに便利です。",
            correct: true,
            explanation:
              "V-dict + のに pairs naturally with evaluative adjectives like 便利です, いいです, and 役に立ちます.",
          },
          {
            text: "このアプリは漢字を練習するために便利です。",
            correct: false,
            explanation:
              "〜ために expresses a person’s deliberate goal, not evaluating what a tool is convenient for.",
          },
          {
            text: "このアプリは漢字を練習するように便利です。",
            correct: false,
            explanation:
              "〜ように expresses a desired state or outcome, not tool suitability.",
          },
        ],
      },
      {
        prompt:
          "You want to say “I am saving money in order to open my own cafe.” Which sentence is natural?",
        options: [
          {
            text: "自分のカフェを開くのに、お金をためています。",
            correct: false,
            explanation:
              "のに pairs with かかる, 使う, 必要, or 便利 rather than a personal volitional goal like お金をためています.",
          },
          {
            text: "自分のカフェを開くために、お金をためています。",
            correct: true,
            explanation:
              "V-dict + ために expresses a clear, deliberate personal goal with the same subject in both clauses.",
          },
          {
            text: "自分のカフェを開くのために、お金をためています。",
            correct: false,
            explanation:
              "Verbs attach directly to ために without の (開くために). の is only for nouns.",
          },
        ],
      },
    ],
  },

  "mnn42-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Add のために after the noun (“for my health”)",
        before: "",
        baseVerb: "健康",
        after: "、毎朝30分歩いています。",
        acceptedAnswers: ["健康のために", "けんこうのために"],
        answerDisplay: "健康のために (けんこうのために)",
        explanation:
          "Nouns connect to ために with の: 健康 + の + ために.",
      },
      {
        cue: "Add のために after the noun (“for my family”)",
        before: "",
        baseVerb: "家族",
        after: "、毎日一生懸命働いています。",
        acceptedAnswers: ["家族のために", "かぞくのために"],
        answerDisplay: "家族のために (かぞくのために)",
        explanation:
          "Use Noun + のために (家族のために) to express “for the sake of my family.”",
      },
    ],
  },

  "mnn42-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into a tool-usage sentence with 〜のに使います (“We use this knife to cut bread”)",
        sourceSentence: "パンを切ります。このナイフを使います。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "このナイフはパンを切るのに使います。",
        requiredKeywords: ["切るのに", "きるのに", "使います", "つかいます"],
        explanation:
          "Make the tool the topic (このナイフは) and link its purpose with V-dict + のに使います.",
      },
      {
        cue: "Combine into a tool-usage sentence with 〜のに使います (“I use this notebook to write down new words”)",
        sourceSentence: "新しい言葉をメモします。このノートを使います。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "このノートは新しい言葉をメモするのに使います。",
        requiredKeywords: ["メモするのに", "使います", "つかいます"],
        explanation:
          "Attach のに使います directly to the dictionary form (メモするのに使います).",
      },
    ],
  },

  "mnn42-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "This bag is very convenient for carrying a laptop.",
        patternHint: "Pattern: [Tool] は [V-dict] のに便利です",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "このかばんはパソコンを運ぶのにとても便利です。",
        requiredKeywords: ["のに", "ために"],
        explanation:
          "Use V-dict + のに便利です to describe what an item or tool is handy for.",
      },
      {
        cue: "I go to the gym twice a week for my health.",
        patternHint: "Pattern: [N の / V-dict] ために〜",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "健康のために、週に二回ジムへ通っています。",
        requiredKeywords: ["ために", "のに"],
        explanation:
          "Noun + のために (健康のために) cleanly states the purpose behind an ongoing habit.",
      },
    ],
  },
};
