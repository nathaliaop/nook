import type { ExerciseVariantsRegistry } from "@/lib/exercise-variants";

/**
 * Curated rotating grammar variants for batch jp-1:
 * MNN Lessons 35-50 and MNN Lessons 1-5 (55 cards).
 *
 * Each entry supplies 2 additional variants (3 total prompts per card including
 * the original primary payload). Rotation advances strictly on Right answers.
 */
export const JP_VARIANTS_1: ExerciseVariantsRegistry = {
  // ── MNN Lesson 35 ──────────────────────────────────────────────────────────
  "mnn35-cloze-ba-cond": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use the ば-conditional form (“If you read the manual”)",
        before: "説明書を",
        baseVerb: "読む",
        after: "、使い方がすぐ分かります。",
        acceptedAnswers: ["読めば", "よめば"],
        answerDisplay: "読めば (よめば)",
        explanation:
          "Group I verbs change the final u-sound to the e-sound + ば (読む → 読めば).",
      },
      {
        cue: "Use the ば-conditional form (“If you open the window”)",
        before: "窓を",
        baseVerb: "開ける",
        after: "、涼しい風が入ってきます。",
        acceptedAnswers: ["開ければ", "あければ"],
        answerDisplay: "開ければ (あければ)",
        explanation:
          "Group II verbs replace る with れば (開ける → 開ければ).",
      },
    ],
  },

  "mnn35-nuance-nara": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "A coworker says “I want to buy a good camera.” Which conditional naturally responds to their topic (“If it’s a camera you’re looking for, Shinjuku has great shops”)?",
        options: [
          {
            text: "カメラだと、新宿にいい店がありますよ。",
            correct: false,
            explanation:
              "〜と expresses automatic or habitual consequences, not advice based on a topic the listener just raised.",
          },
          {
            text: "カメラなら、新宿にいい店がありますよ。",
            correct: true,
            explanation:
              "N なら picks up the listener’s topic and gives a tailored recommendation or useful info.",
          },
        ],
      },
      {
        prompt:
          "Your friend says “I’d like to eat authentic ramen tonight.” Which phrasing naturally picks up their topic?",
        options: [
          {
            text: "おいしいラーメンなら、駅の南口に有名な店がありますよ。",
            correct: true,
            explanation:
              "なら responds directly to what the other person brought up and introduces a relevant suggestion.",
          },
          {
            text: "おいしいラーメンだと、駅の南口に有名な店がありますよ。",
            correct: false,
            explanation:
              "だと marks a mechanical or inevitable result and feels unnatural for recommending a restaurant.",
          },
        ],
      },
    ],
  },

  "mnn35-transform-bahodo": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Express “The more I practice Japanese, the more fun it becomes” using 〜ば〜ほど",
        sourceSentence: "日本語をたくさん練習します。もっと楽しくなります。",
        placeholder: "日本語は...",
        sampleAnswer: "日本語は練習すれば練習するほど楽しくなります。",
        requiredKeywords: [
          "練習すれば練習するほど",
          "れんしゅうすればれんしゅうするほど",
          "練習すればするほど",
          "れんしゅうすればするほど",
        ],
        explanation:
          "Use [V ば-form] + [V dictionary form] + ほど (練習すれば練習するほど or 練習すればするほど).",
      },
      {
        cue: "Express “The more I read this novel, the more interesting it gets” using 〜ば〜ほど",
        sourceSentence: "この小説をよく読みます。もっと面白くなります。",
        placeholder: "この小説は...",
        sampleAnswer: "この小説は読めば読むほど面白くなります。",
        requiredKeywords: ["読めば読むほど", "よめばよむほど"],
        explanation:
          "Repeat the verb in ば-form and dictionary form before ほど (読む → 読めば読むほど).",
      },
    ],
  },

  // ── MNN Lesson 36 ──────────────────────────────────────────────────────────
  "mnn36-cloze-youninaru": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Express a newly acquired ability (“became able to swim 500 meters”)",
        before: "毎朝プールで練習して、五百メートル",
        baseVerb: "泳げる",
        after: "なりました。",
        acceptedAnswers: ["泳げるように", "およげるように"],
        answerDisplay: "泳げるように (およげるように)",
        explanation:
          "Attach ようになりました to a potential verb (泳げるようになりました) to describe a new ability.",
      },
      {
        cue: "Express a newly acquired ability (“became able to ride a bicycle”)",
        before: "弟はやっと一人で自転車に",
        baseVerb: "乗れる",
        after: "なりました。",
        acceptedAnswers: ["乗れるように", "のれるように"],
        answerDisplay: "乗れるように (のれるように)",
        explanation:
          "Potential verb + ようになりました marks a transition from not being able to being able.",
      },
    ],
  },

  "mnn36-nuance-younishiteiru": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to tell a friend “I make a point of not drinking coffee late at night.” Which sentence expresses a deliberate personal rule?",
        options: [
          {
            text: "夜遅くはコーヒーを飲まないようになりました。",
            correct: false,
            explanation:
              "〜ようになりました describes a natural shift in habits over time rather than an ongoing conscious effort.",
          },
          {
            text: "夜遅くはコーヒーを飲まないようにしています。",
            correct: true,
            explanation:
              "V-ない + ようにしています expresses deliberately making an effort to avoid something.",
          },
        ],
      },
      {
        prompt:
          "You want to say “I try to sleep at least seven hours every night.” Which sentence expresses an intentional daily effort?",
        options: [
          {
            text: "毎晩七時間は寝るようにしています。",
            correct: true,
            explanation:
              "V-辞書形 + ようにしています shows a conscious routine you actively try to maintain.",
          },
          {
            text: "毎晩七時間は寝るようになりました。",
            correct: false,
            explanation:
              "〜ようになりました means you came to sleep seven hours as a change of state, not an active effort.",
          },
        ],
      },
    ],
  },

  "mnn36-produce-youni": {
    exerciseType: "produce",
    variants: [
      {
        cue: "So I don’t catch a cold, I try to wash my hands when I get home.",
        patternHint: "Pattern: [V-ない] ように、[V-辞書形] ようにしています。",
        placeholder: "風邪を引かないように...",
        sampleAnswer: "風邪を引かないように、家に帰ったら手を洗うようにしています。",
        requiredKeywords: ["ようにしています"],
        explanation:
          "Pair a goal clause (〜ないように) with V-辞書形 + ようにしています to state an intentional habit.",
      },
      {
        cue: "For my health, I try not to eat too many sweets.",
        patternHint: "Pattern: [N の] ために、[V-ない] ようにしています。",
        placeholder: "健康のために...",
        sampleAnswer: "健康のために、甘いものを食べすぎないようにしています。",
        requiredKeywords: ["ないようにしています"],
        explanation:
          "Use V-ない + ようにしています to describe a habit you deliberately avoid.",
      },
    ],
  },

  // ── MNN Lesson 37 ──────────────────────────────────────────────────────────
  "mnn37-cloze-passive": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Put 降る (fall, rain) into the past passive form (“got caught in the rain”)",
        before: "帰る途中で急に雨に",
        baseVerb: "降る",
        after: "。",
        acceptedAnswers: ["降られました", "ふられました"],
        answerDisplay: "降られました (ふられました)",
        explanation:
          "Adversative passive turns 降る (Group I) into 降られる → 降られました to express being inconvenienced by rain.",
      },
      {
        cue: "Put 叱る (scold) into the past passive form (“was scolded by my boss”)",
        before: "会議に遅れて、課長に",
        baseVerb: "叱る",
        after: "。",
        acceptedAnswers: ["叱られました", "しかられました"],
        answerDisplay: "叱られました (しかられました)",
        explanation:
          "Group I る → られる (叱られる), polite past → 叱られました.",
      },
    ],
  },

  "mnn37-nuance-niyotte": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence properly credits the inventor in “The telephone was invented by Bell”?",
        options: [
          {
            text: "電話はベルに発明されました。",
            correct: false,
            explanation:
              "Plain に is unnatural for formal historical creations and inventions.",
          },
          {
            text: "電話はベルによって発明されました。",
            correct: true,
            explanation:
              "〜によって marks the creator, inventor, or designer in formal passive statements.",
          },
        ],
      },
      {
        prompt:
          "Which sentence properly credits the architect in “This museum was designed by a famous architect”?",
        options: [
          {
            text: "この美術館は有名な建築家によって設計されました。",
            correct: true,
            explanation:
              "Buildings, artworks, and discoveries use 〜によって + passive verb to name their creator.",
          },
          {
            text: "この美術館は有名な建築家に設計されました。",
            correct: false,
            explanation:
              "With creative works like 設計される, 〜によって is the standard agent marker rather than plain に.",
          },
        ],
      },
    ],
  },

  "mnn37-transform-passive": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite from your perspective using the passive (“I was invited to a party by a friend”)",
        sourceSentence: "友達はわたしをパーティーに誘いました。",
        placeholder: "わたしは友達に...",
        sampleAnswer: "わたしは友達にパーティーに誘われました。",
        requiredKeywords: ["友達に", "ともだちに", "誘われました", "さそわれました"],
        explanation:
          "Make わたし the topic (わたしは), mark the agent with に (友達に), and change Group I 誘う → 誘われました.",
      },
      {
        cue: "Rewrite from your perspective using the passive (“My umbrella was taken by someone”)",
        sourceSentence: "だれかがわたしの傘を持っていきました。",
        placeholder: "わたしはだれかに...",
        sampleAnswer: "わたしはだれかに傘を持っていかれました。",
        requiredKeywords: [
          "だれかに",
          "誰かに",
          "持っていかれました",
          "もっていかれました",
        ],
        explanation:
          "Use the indirect passive with わたしは + だれかに + 傘を + 持っていかれました (行く → 行かれる).",
      },
    ],
  },

  // ── MNN Lesson 38 ──────────────────────────────────────────────────────────
  "mnn38-cloze-no-wo": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use the nominalizer の + particle (“I forgot to turn off the air conditioner”)",
        before: "家を出るとき、エアコンを消す",
        baseVerb: "の + particle",
        after: "忘れました。",
        acceptedAnswers: ["のを"],
        answerDisplay: "のを",
        explanation:
          "忘れる takes a direct object with を, so the nominalized verb takes のを (消すのを忘れました).",
      },
      {
        cue: "Use the nominalizer の + particle (“Did you know that Sato is moving next month?”)",
        before: "佐藤さんが来月引っ越す",
        baseVerb: "の + particle",
        after: "知っていますか。",
        acceptedAnswers: ["のを"],
        answerDisplay: "のを",
        explanation:
          "知っている takes を for the fact known → Plain form + のを知っていますか.",
      },
    ],
  },

  "mnn38-nuance-no-particles": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which particle pairs naturally with 好きです (“I love cooking”)?",
        options: [
          {
            text: "わたしは料理を作るのを大好きです。",
            correct: false,
            explanation:
              "大好き is a な-adjective that takes が, not を.",
          },
          {
            text: "わたしは料理を作るのが大好きです。",
            correct: true,
            explanation:
              "Adjectives of preference and skill (好き, 大好き, 嫌い, 上手, 下手) take のが.",
          },
        ],
      },
      {
        prompt:
          "Which particle pairs naturally with 速いです (“She types very fast”)?",
        options: [
          {
            text: "彼女はメールを打つのがとても速いです。",
            correct: true,
            explanation:
              "速い and 遅い take が to mark the action being evaluated → V-辞書形 + のが速いです.",
          },
          {
            text: "彼女はメールを打つのをとても速いです。",
            correct: false,
            explanation:
              "速いです is an い-adjective taking が, never を.",
          },
        ],
      },
    ],
  },

  "mnn38-transform-cleft": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Spotlight “last spring” using 〜のは N です",
        sourceSentence: "わたしは去年の春に日本へ来ました。",
        placeholder: "わたしが日本へ来たのは...",
        sampleAnswer: "わたしが日本へ来たのは去年の春です。",
        requiredKeywords: ["来たのは", "きたのは"],
        explanation:
          "Put the background event in plain form + のは, and move 去年の春 right before です.",
      },
      {
        cue: "Spotlight “a bicycle” using 〜のは N です",
        sourceSentence: "今、自転車がいちばん欲しいです。",
        placeholder: "今いちばん欲しいのは...",
        sampleAnswer: "今いちばん欲しいのは自転車です。",
        requiredKeywords: ["欲しいのは", "ほしいのは"],
        explanation:
          "Nominalize the predicate with のは (欲しいのは) and place the spotlighted noun before です.",
      },
    ],
  },

  // ── MNN Lesson 39 ──────────────────────────────────────────────────────────
  "mnn39-cloze-node": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Connect a noun reason politely using 〜ので (“Since today is a holiday”)",
        before: "今日は",
        baseVerb: "休み (N) + ので",
        after: "、銀行は閉まっています。",
        acceptedAnswers: ["休みなので", "やすみなので"],
        answerDisplay: "休みなので (やすみなので)",
        explanation:
          "Nouns require な before ので (休み → 休みなので).",
      },
      {
        cue: "Connect a な-adjective reason politely using 〜ので (“Since the train is convenient”)",
        before: "この駅は",
        baseVerb: "便利 (な-adj) + ので",
        after: "、毎日利用しています。",
        acceptedAnswers: ["便利なので", "べんりなので"],
        answerDisplay: "便利なので (べんりなので)",
        explanation:
          "な-adjectives keep な before ので (便利なので).",
      },
    ],
  },

  "mnn39-nuance-te-vs-node": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to politely say “Because it’s hot in here, could I open the window?” Which connector works before a request?",
        options: [
          {
            text: "部屋が暑くて、窓を開けてもいいですか。",
            correct: false,
            explanation:
              "Cause て-form (暑くて) cannot be followed by requests, permissions, or volitional actions.",
          },
          {
            text: "部屋が暑いので、窓を開けてもいいですか。",
            correct: true,
            explanation:
              "〜ので smoothly connects an objective reason to a polite request or permission question.",
          },
        ],
      },
      {
        prompt:
          "You want to excuse yourself politely: “Because I have a slight fever, I will go home early.” Which connector is grammatical?",
        options: [
          {
            text: "少し熱があるので、早く帰ります。",
            correct: true,
            explanation:
              "〜ので pairs naturally with volitional actions (早く帰ります) and softens excuses.",
          },
          {
            text: "少し熱があって、早く帰ります。",
            correct: false,
            explanation:
              "Cause て-form cannot express a reason for a deliberate decision like 早く帰ります.",
          },
        ],
      },
    ],
  },

  "mnn39-transform-te-cause": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Link trigger + emotion using the て-form (“I was surprised to see the test score”)",
        sourceSentence: "テストの点を見ました。びっくりしました。",
        placeholder: "テストの点を...",
        sampleAnswer: "テストの点を見てびっくりしました。",
        requiredKeywords: ["見て", "みて", "びっくり"],
        explanation:
          "Convert the trigger verb to て-form (見ました → 見て) directly before the emotion verb.",
      },
      {
        cue: "Link trigger + emotion using the て-form (“I was happy to receive your letter”)",
        sourceSentence: "手紙をもらいました。うれしかったです。",
        placeholder: "手紙を...",
        sampleAnswer: "手紙をもらってうれしかったです。",
        requiredKeywords: ["もらって", "うれしかった", "嬉しかった"],
        explanation:
          "Verb て-form (もらって) directly links an event to the feeling it caused (うれしかったです).",
      },
    ],
  },

  // ── MNN Lesson 40 ──────────────────────────────────────────────────────────
  "mnn40-cloze-kadouka": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Embed a yes/no question (“whether or not he will attend the party”)",
        before: "田中さんがパーティーに",
        baseVerb: "出席する + whether or not",
        after: "聞いてみます。",
        acceptedAnswers: ["出席するかどうか", "しゅっせきするかどうか"],
        answerDisplay: "出席するかどうか (しゅっせきするかどうか)",
        explanation:
          "Attach かどうか to the plain form of the verb (出席するかどうか) to embed a yes/no question.",
      },
      {
        cue: "Embed a yes/no question (“whether or not the ticket is still available”)",
        before: "チケットがまだ",
        baseVerb: "ある + whether or not",
        after: "ネットで調べました。",
        acceptedAnswers: ["あるかどうか"],
        answerDisplay: "あるかどうか",
        explanation:
          "Plain verb + かどうか embeds a yes/no question before 調べる, 分かる, or 確かめる.",
      },
    ],
  },

  "mnn40-nuance-drop-da": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence correctly embeds “whether this store is open today” (営業中 = open for business, noun)?",
        options: [
          {
            text: "今日この店が営業中だかどうか調べてください。",
            correct: false,
            explanation:
              "Nouns must drop だ before かどうか (never だかどうか).",
          },
          {
            text: "今日この店が営業中かどうか調べてください。",
            correct: true,
            explanation:
              "Drop だ for nouns and な-adjectives directly before かどうか (営業中かどうか).",
          },
        ],
      },
      {
        prompt:
          "Which sentence correctly embeds “whether a reservation is necessary” (必要 = necessary, な-adj)?",
        options: [
          {
            text: "予約が必要かどうか分かりません。",
            correct: true,
            explanation:
              "な-adjectives drop だ before かどうか → 必要かどうか.",
          },
          {
            text: "予約が必要だかどうか分かりません。",
            correct: false,
            explanation:
              "Never keep だ before か or かどうか.",
          },
        ],
      },
    ],
  },

  "mnn40-produce-temimasu": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Before buying these shoes, I will try putting them on.",
        patternHint: "Pattern: [V-辞書形] 前に、[V-て] みます。",
        placeholder: "この靴を買う前に...",
        sampleAnswer: "この靴を買う前に、ちょっと履いてみます。",
        requiredKeywords: ["てみ"],
        explanation:
          "Use V-てみます (履いてみます) to express trying an action to see how it feels or turns out.",
      },
      {
        cue: "I didn’t understand the kanji, so I tried asking my teacher.",
        patternHint: "Pattern: ...ので、[Person] に [V-て] みました。",
        placeholder: "漢字が分からなかったので...",
        sampleAnswer: "漢字が分からなかったので、先生に聞いてみました。",
        requiredKeywords: ["てみ"],
        explanation:
          "V-てみました (聞いてみました) expresses having tried doing something to see what happens.",
      },
    ],
  },

  // ── MNN Lesson 41 ──────────────────────────────────────────────────────────
  "mnn41-cloze-kudasaimashita": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use the respectful form for “the manager kindly checked my report for me”",
        before: "部長がわたしのレポートを",
        baseVerb: "チェックする + kindly did for me",
        after: "。",
        acceptedAnswers: ["チェックしてくださいました"],
        answerDisplay: "チェックしてくださいました",
        explanation:
          "When a superior does a favor for you, upgrade てくれました to てくださいました.",
      },
      {
        cue: "Use the respectful form for “my professor kindly lent me a reference book”",
        before: "先生が専門の本を",
        baseVerb: "貸す + kindly did for me",
        after: "。",
        acceptedAnswers: ["貸してくださいました", "かしてくださいました"],
        answerDisplay: "貸してくださいました (かしてくださいました)",
        explanation:
          "V-てくださいます (past: てくださいました) shows respect when a teacher or superior does something for you.",
      },
    ],
  },

  "mnn41-nuance-itadaku-kudasaru": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence accurately says “My manager gave me a souvenir from Kyoto” (with 部長 as the subject)?",
        options: [
          {
            text: "部長がわたしに京都のお土産をいただきました。",
            correct: false,
            explanation:
              "いただきました means “received”, which would invert who gave and who received.",
          },
          {
            text: "部長がわたしに京都のお土産をくださいました。",
            correct: true,
            explanation:
              "When the superior is the subject giving to you (部長が), use respectful くださいました.",
          },
        ],
      },
      {
        prompt:
          "Which sentence accurately says “I received advice from my senior colleague” (with わたし as the subject)?",
        options: [
          {
            text: "わたしは先輩にいいアドバイスをいただきました。",
            correct: true,
            explanation:
              "When you are the subject receiving from a superior or senior (先輩に), use humble いただきました.",
          },
          {
            text: "わたしは先輩にいいアドバイスをくださいました。",
            correct: false,
            explanation:
              "くださいます cannot have わたし as the subject. Use いただきました instead.",
          },
        ],
      },
    ],
  },

  "mnn41-transform-polite-favor": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Upgrade to polite respectful Japanese (先生 as subject)",
        sourceSentence: "先生がわたしの作文を直してくれました。",
        placeholder: "先生がわたしの作文を...",
        sampleAnswer: "先生がわたしの作文を直してくださいました。",
        requiredKeywords: ["直してくださいました", "なおしてくださいました"],
        explanation:
          "Replace くれました with respectful くださいました when a teacher does a favor for you.",
      },
      {
        cue: "Upgrade to polite respectful Japanese (課長 as subject)",
        sourceSentence: "課長が新しい仕事を紹介してくれました。",
        placeholder: "課長が新しい仕事を...",
        sampleAnswer: "課長が新しい仕事を紹介してくださいました。",
        requiredKeywords: [
          "紹介してくださいました",
          "しょうかいしてくださいました",
        ],
        explanation:
          "Use V-てくださいました to elevate the manager’s kind action toward you.",
      },
    ],
  },

  // ── MNN Lesson 42 ──────────────────────────────────────────────────────────
  "mnn42-cloze-tameni": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Connect a noun purpose (“for the sake of my health”)",
        before: "毎朝、",
        baseVerb: "健康 + for the sake of",
        after: "三十分ジョギングしています。",
        acceptedAnswers: ["健康のために", "けんこうのために"],
        answerDisplay: "健康のために (けんこうのために)",
        explanation:
          "Nouns attach の before ために (健康のために).",
      },
      {
        cue: "Connect a verb purpose (“in order to buy a house”)",
        before: "将来、自分の家を",
        baseVerb: "買う + in order to",
        after: "貯金しています。",
        acceptedAnswers: ["買うために", "かうために"],
        answerDisplay: "買うために (かうために)",
        explanation:
          "Verbs attach directly in dictionary form before ために (買うために).",
      },
    ],
  },

  "mnn42-nuance-tameni-vs-noni": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “It takes two hours to make this soup.” Which connector pairs with かかります?",
        options: [
          {
            text: "このスープを作るために二時間かかります。",
            correct: false,
            explanation:
              "Expressions of time/cost/usefulness (時間がかかる, 便利だ, 必要だ) pair with のに, not ために.",
          },
          {
            text: "このスープを作るのに二時間かかります。",
            correct: true,
            explanation:
              "V-辞書形 + のに is the standard pattern with 時間がかかります, お金がかかります, and 便利です.",
          },
        ],
      },
      {
        prompt:
          "You want to say “These scissors are used for cutting flowers.” Which connector pairs with 使います?",
        options: [
          {
            text: "このはさみは花を切るのに使います。",
            correct: true,
            explanation:
              "Use V-辞書形 + のに + 使います to describe a tool’s intended function.",
          },
          {
            text: "このはさみは花を切るために使います。",
            correct: false,
            explanation:
              "When explaining what a tool or object is used for in general, のに使います is the natural pattern.",
          },
        ],
      },
    ],
  },

  "mnn42-produce-purpose": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I am saving money in order to travel to Kyoto next year.",
        patternHint: "Pattern: [V-辞書形 / N の] ために、[Action] ています。",
        placeholder: "来年京都へ...",
        sampleAnswer: "来年京都へ旅行するために、お金を貯めています。",
        requiredKeywords: ["ために"],
        explanation:
          "Use V-辞書形 + ために (旅行するために) or N のために (旅行のために) for a deliberate goal.",
      },
      {
        cue: "I practice speaking every day in order to pass the JLPT.",
        patternHint: "Pattern: [V-辞書形 / N の] ために、毎日...",
        placeholder: "試験に合格する...",
        sampleAnswer: "試験に合格するために、毎日話す練習をしています。",
        requiredKeywords: ["ために"],
        explanation:
          "Attach ために to a volitional verb in dictionary form (合格するために) when both clauses share the same subject.",
      },
    ],
  },

  // ── MNN Lesson 43 ──────────────────────────────────────────────────────────
  "mnn43-cloze-sou-visual": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use visual appearance 〜そうです with irregular ない (“He doesn’t look busy”)",
        before: "今日の午後、田中さんはあまり",
        baseVerb: "忙しくない + looks",
        after: "ですね。",
        acceptedAnswers: ["忙しくなさそう", "いそがしくなさそう"],
        answerDisplay: "忙しくなさそう (いそがしくなさそう)",
        explanation:
          "Negative い-adjectives ending in ない insert さ before そう (忙しくない → 忙しくなさそう).",
      },
      {
        cue: "Use visual appearance 〜そうです with an い-adjective (“That cake looks delicious”)",
        before: "ショーケースのケーキはとても",
        baseVerb: "おいしい + looks",
        after: "ですね。",
        acceptedAnswers: ["おいしそう", "美味しそう"],
        answerDisplay: "おいしそう",
        explanation:
          "Drop the final い from regular い-adjectives and add そう (おいしい → おいしそう).",
      },
    ],
  },

  "mnn43-nuance-visual-vs-hearsay": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You notice a button on your coworker’s coat hanging by a single thread. Which sentence means “Your button looks like it’s about to fall off”?",
        options: [
          {
            text: "コートのボタンが取れるそうですよ。",
            correct: false,
            explanation:
              "Dictionary form (取れる) + そうです means hearsay (“I heard it will come off”), not a visual observation.",
          },
          {
            text: "コートのボタンが取れそうですよ。",
            correct: true,
            explanation:
              "V-ます stem (取れ) + そうです expresses an imminent event you can see right now.",
          },
        ],
      },
      {
        prompt:
          "You watch a child carrying a huge stack of plates wobbling across the room. Which sentence expresses what looks about to happen?",
        options: [
          {
            text: "あ、お皿が落ちそうですよ。",
            correct: true,
            explanation:
              "V-ます stem (落ち) + そうです describes something about to happen before your eyes.",
          },
          {
            text: "あ、お皿が落ちるそうですよ。",
            correct: false,
            explanation:
              "落ちるそうです reports secondhand information rather than immediate visual danger.",
          },
        ],
      },
    ],
  },

  "mnn43-transform-tekuru": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Say you’ll briefly step out to wash your hands and come right back using 〜てきます",
        sourceSentence: "ちょっと手を洗います。",
        placeholder: "ちょっと手を...",
        sampleAnswer: "ちょっと手を洗ってきます。",
        requiredKeywords: ["洗ってきます", "あらってきます"],
        explanation:
          "Change 洗います to 洗ってきます (V-てきます) to mean going to do something and returning.",
      },
      {
        cue: "Say you’ll briefly go mail a letter and come back using 〜てきます",
        sourceSentence: "ちょっと郵便局で手紙を出します。",
        placeholder: "ちょっと郵便局で...",
        sampleAnswer: "ちょっと郵便局で手紙を出してきます。",
        requiredKeywords: ["出してきます", "だしてきます"],
        explanation:
          "V-てきます (出してきます) adds the nuance of stepping out, doing the errand, and coming back.",
      },
    ],
  },

  // ── MNN Lesson 44 ──────────────────────────────────────────────────────────
  "mnn44-cloze-yasui": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Say “easy to understand” using V-ます stem + やすい",
        before: "先生の説明は例が多くてとても",
        baseVerb: "分かる + easy to",
        after: "です。",
        acceptedAnswers: ["分かりやすい", "わかりやすい"],
        answerDisplay: "分かりやすい (わかりやすい)",
        explanation:
          "Drop ます from 分かります and add やすいです (分かりやすいです).",
      },
      {
        cue: "Say “hard to walk in” using V-ます stem + にくい",
        before: "この道は石が多くて少し",
        baseVerb: "歩く + hard to",
        after: "です。",
        acceptedAnswers: ["歩きにくい", "あるきにくい"],
        answerDisplay: "歩きにくい (あるきにくい)",
        explanation:
          "Drop ます from 歩きます and add にくいです to express difficulty (歩きにくいです).",
      },
    ],
  },

  "mnn44-nuance-shimasu": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "A hotel clerk asks whether you want a single or twin room. Which sentence naturally says “I’ll go with a single room”?",
        options: [
          {
            text: "シングルの部屋になります。",
            correct: false,
            explanation:
              "〜になります describes an external outcome or change, not your personal choice.",
          },
          {
            text: "シングルの部屋にします。",
            correct: true,
            explanation:
              "N にします states a deliberate decision or selection from options.",
          },
        ],
      },
      {
        prompt:
          "At a cafe, your friend asks what you’ll drink. Which phrasing means “I’ll have iced tea”?",
        options: [
          {
            text: "わたしはアイスティーにします。",
            correct: true,
            explanation:
              "Use N にします whenever you choose an item from a menu or decide on an option.",
          },
          {
            text: "わたしはアイスティーになります。",
            correct: false,
            explanation:
              "になります does not express deciding on an order. Use にします.",
          },
        ],
      },
    ],
  },

  "mnn44-transform-sugimasu": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into “I drank too much coffee, so I can’t sleep” using 〜すぎて",
        sourceSentence: "コーヒーをたくさん飲みました。眠れません。",
        placeholder: "コーヒーを...",
        sampleAnswer: "コーヒーを飲みすぎて、眠れません。",
        requiredKeywords: ["飲みすぎ", "のみすぎ", "飲み過"],
        explanation:
          "Attach すぎて to the ます-stem (飲み + すぎて) to express doing something to excess.",
      },
      {
        cue: "Express “This bag is too heavy, so I can’t carry it” using 〜すぎて",
        sourceSentence: "このかばんはとても重いです。持てません。",
        placeholder: "このかばんは...",
        sampleAnswer: "このかばんは重すぎて、持てません。",
        requiredKeywords: ["重すぎ", "おもすぎ", "重過"],
        explanation:
          "Drop the final い from an い-adjective and add すぎる (重い → 重すぎて).",
      },
    ],
  },

  // ── MNN Lesson 45 ──────────────────────────────────────────────────────────
  "mnn45-cloze-noni": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Express unexpected contrast with a な-adjective (“Even though this room is convenient, the rent is cheap”)",
        before: "この部屋は駅から近くて",
        baseVerb: "便利 + even though",
        after: "、家賃が安いです。",
        acceptedAnswers: ["便利なのに", "べんりなのに"],
        answerDisplay: "便利なのに (べんりなのに)",
        explanation:
          "な-adjectives insert な before のに (便利なのに).",
      },
      {
        cue: "Express unexpected contrast with a past verb (“Even though I promised, he didn’t come”)",
        before: "ちゃんと",
        baseVerb: "約束する (past) + even though",
        after: "、彼は来ませんでした。",
        acceptedAnswers: ["約束したのに", "やくそくしたのに"],
        answerDisplay: "約束したのに (やくそくしたのに)",
        explanation:
          "Plain past verb + のに (約束したのに) expresses disappointment when reality contradicts expectation.",
      },
    ],
  },

  "mnn45-nuance-baai-vs-noni": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence properly states a rule on a notice (“In case you will be late, please call the office”)?",
        options: [
          {
            text: "遅れるのに、会社に電話してください。",
            correct: false,
            explanation:
              "のに expresses unexpected contrast (“even though”) and cannot precede a polite instruction.",
          },
          {
            text: "遅れる場合は、会社に電話してください。",
            correct: true,
            explanation:
              "V-辞書形 + 場合は sets up a formal contingency and pairs smoothly with instructions.",
          },
        ],
      },
      {
        prompt:
          "Which sentence properly states a policy (“In case the train stops, please use the bus”)?",
        options: [
          {
            text: "電車が止まった場合は、バスを利用してください。",
            correct: true,
            explanation:
              "〜場合は handles conditional scenarios in announcements, manuals, and workplace rules.",
          },
          {
            text: "電車が止まったのに、バスを利用してください。",
            correct: false,
            explanation:
              "のに conveys frustration or surprise and is ungrammatical before commands or requests.",
          },
        ],
      },
    ],
  },

  "mnn45-produce-noni": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Even though I studied hard for the exam, I made a silly mistake.",
        patternHint: "Pattern: [Plain form] のに、[Unexpected result]。",
        placeholder: "試験のために一生懸命勉強したのに...",
        sampleAnswer: "試験のために一生懸命勉強したのに、簡単な問題を間違えました。",
        requiredKeywords: ["のに"],
        explanation:
          "Use Plain form + のに to express mild frustration when your effort doesn’t lead to the expected result.",
      },
      {
        cue: "Even though it is already April, it is still cold today.",
        patternHint: "Pattern: もう [Noun] なのに、[Unexpected state]。",
        placeholder: "もう四月なのに...",
        sampleAnswer: "もう四月なのに、今日はまだ寒いです。",
        requiredKeywords: ["なのに"],
        explanation:
          "Remember to insert な between a noun (四月) and のに.",
      },
    ],
  },

  // ── MNN Lesson 46 ──────────────────────────────────────────────────────────
  "mnn46-cloze-tokoro": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Express “in the middle of eating right now” using 今 + V-ているところです",
        before: "すみません、今ちょうど晩ごはんを",
        baseVerb: "食べる",
        after: "ところです。",
        acceptedAnswers: ["食べている", "たべている"],
        answerDisplay: "食べている (たべている)",
        explanation:
          "V-ているところです marks an action currently in progress right at this moment.",
      },
      {
        cue: "Express “about to leave right now” using これから + V-辞書形ところです",
        before: "今からちょうど家を",
        baseVerb: "出る",
        after: "ところです。",
        acceptedAnswers: ["出る", "でる"],
        answerDisplay: "出る (でる)",
        explanation:
          "V-辞書形 + ところです marks an action you are just about to start.",
      },
    ],
  },

  "mnn46-nuance-tokoro-vs-bakari": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You bought a new laptop last week and it already broke. Which expression works for “I just bought it last week”?",
        options: [
          {
            text: "先週買ったところなのに、もう壊れました。",
            correct: false,
            explanation:
              "〜たところ only covers actions completed moments ago, not last week.",
          },
          {
            text: "先週買ったばかりなのに、もう壊れました。",
            correct: true,
            explanation:
              "〜たばかり captures subjective recency and works naturally for days, weeks, or months ago.",
          },
        ],
      },
      {
        prompt:
          "You graduated from university three months ago and still feel like a rookie. Which sentence is natural?",
        options: [
          {
            text: "三か月前に大学を卒業したばかりです。",
            correct: true,
            explanation:
              "Use 〜たばかりです whenever the event still feels fresh to the speaker, even months later.",
          },
          {
            text: "三か月前に大学を卒業したところです。",
            correct: false,
            explanation:
              "〜たところです is limited to actions finished literally seconds or minutes ago.",
          },
        ],
      },
    ],
  },

  "mnn46-transform-hazu": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Express logical expectation (“Today is a national holiday, so the bank ought to be closed”)",
        sourceSentence: "今日は祝日です。銀行は休みです。",
        placeholder: "今日は祝日ですから、銀行は...",
        sampleAnswer: "今日は祝日ですから、銀行は休みのはずです。",
        requiredKeywords: ["休みのはず", "やすみのはず"],
        explanation:
          "Nouns take の before はずです (休み → 休みのはずです).",
      },
      {
        cue: "Express logical expectation (“He left an hour ago, so he ought to arrive soon”)",
        sourceSentence: "彼は一時間前に出発しました。もうすぐ着きます。",
        placeholder: "彼は一時間前に出発しましたから、もうすぐ...",
        sampleAnswer: "彼は一時間前に出発しましたから、もうすぐ着くはずです。",
        requiredKeywords: ["着くはず", "つくはず"],
        explanation:
          "Verbs connect in plain form directly before はずです (着くはずです).",
      },
    ],
  },

  // ── MNN Lesson 47 ──────────────────────────────────────────────────────────
  "mnn47-cloze-hearsay": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Cite the source of hearsay (“According to the newspaper, the festival will be held next month”)",
        before: "新聞",
        baseVerb: "according to",
        after: "、来月お祭りがあるそうです。",
        acceptedAnswers: ["によると"],
        answerDisplay: "によると",
        explanation:
          "[Source] によると introduces where you got the information, paired with plain form + そうです.",
      },
      {
        cue: "Cite the source of hearsay (“According to Tanaka, the new cafe is delicious”)",
        before: "田中さんの話",
        baseVerb: "according to",
        after: "、新しいカフェはおいしいそうです。",
        acceptedAnswers: ["によると"],
        answerDisplay: "によると",
        explanation:
          "Attach によると to the source noun (田中さんの話によると) and finish the clause with そうです.",
      },
    ],
  },

  "mnn47-nuance-sou-vs-you": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You walk into the kitchen and smell garlic and tomatoes. Which sentence expresses your sensory guess (“It seems Mom is making pasta”)?",
        options: [
          {
            text: "いいにおいがします。母はパスタを作っているそうです。",
            correct: false,
            explanation:
              "Plain + そうです reports hearsay told by someone else, not a deduction from smell.",
          },
          {
            text: "いいにおいがします。母はパスタを作っているようです。",
            correct: true,
            explanation:
              "〜ようです expresses an inference based on your own senses (smell, sound, sight).",
          },
        ],
      },
      {
        prompt:
          "You see wet umbrellas in the hallway and hear thunder outside. Which sentence expresses your inference?",
        options: [
          {
            text: "外は雨が降っているようです。",
            correct: true,
            explanation:
              "〜ようです states a conclusion drawn from observable clues around you.",
          },
          {
            text: "外は雨が降っているそうです。",
            correct: false,
            explanation:
              "降っているそうです means someone told you it is raining, rather than inferring it from clues.",
          },
        ],
      },
    ],
  },

  "mnn47-transform-hearsay": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn this into a hearsay report starting with 「天気予報によると、」",
        sourceSentence: "今夜は雪が降ります。",
        placeholder: "天気予報によると、...",
        sampleAnswer: "天気予報によると、今夜は雪が降るそうです。",
        requiredKeywords: ["天気予報によると", "てんきよほうによると", "降るそうです", "ふるそうです"],
        explanation:
          "Change 降ります to plain form 降る and attach そうです after 天気予報によると.",
      },
      {
        cue: "Turn this into a hearsay report starting with 「山田さんによると、」",
        sourceSentence: "あのレストランはいつも静かです。",
        placeholder: "山田さんによると、...",
        sampleAnswer: "山田さんによると、あのレストランはいつも静かだそうです。",
        requiredKeywords: ["山田さんによると", "やまださんによると", "静かだそうです", "しずかだそうです"],
        explanation:
          "Keep だ for な-adjectives and nouns before hearsay そうです (静か → 静かだそうです).",
      },
    ],
  },

  // ── MNN Lesson 48 ──────────────────────────────────────────────────────────
  "mnn48-cloze-causative-perm": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Politely ask permission to take tomorrow off (“Could you let me take a day off tomorrow?”)",
        before: "用事があるので、明日は",
        baseVerb: "休む + let me",
        after: "いただけませんか。",
        acceptedAnswers: ["休ませて", "やすませて"],
        answerDisplay: "休ませて (やすませて)",
        explanation:
          "Group I 休む → causative 休ませる → て-form 休ませて + いただけませんか.",
      },
      {
        cue: "Politely ask permission to think about it a little (“Could you let me think about it for a bit?”)",
        before: "大事なことなので、少し",
        baseVerb: "考える + let me",
        after: "いただけませんか。",
        acceptedAnswers: ["考えさせて", "かんがえさせて"],
        answerDisplay: "考えさせて (かんがえさせて)",
        explanation:
          "Group II 考える → causative 考えさせる → て-form 考えさせて + いただけませんか.",
      },
    ],
  },

  "mnn48-nuance-wo-vs-ni": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which particle marks the child in “The parents let their daughter study abroad in France” (where 留学する is intransitive)?",
        options: [
          {
            text: "両親は娘をフランスへ留学させました。",
            correct: true,
            explanation:
              "With intransitive verbs (no を-object), the person made or allowed to act is naturally marked with を.",
          },
          {
            text: "両親は娘がフランスへ留学させました。",
            correct: false,
            explanation:
              "In a causative sentence, the causee never takes が. Use を (or に) for the person caused to act.",
          },
        ],
      },
      {
        prompt:
          "Which particle marks the student in “The teacher made the student read the textbook aloud” (where 読む has an を-object)?",
        options: [
          {
            text: "先生は学生を教科書を読ませました。",
            correct: false,
            explanation:
              "Avoid double を in one clause: when the verb already takes an object with を, mark the causee with に.",
          },
          {
            text: "先生は学生に教科書を読ませました。",
            correct: true,
            explanation:
              "With transitive verbs (教科書を読む), always mark the person made to do the action with に.",
          },
        ],
      },
    ],
  },

  "mnn48-transform-causative": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using the causative (“The manager had the new employee make copies”)",
        sourceSentence: "新入社員は資料をコピーしました。",
        placeholder: "部長は新入社員に...",
        sampleAnswer: "部長は新入社員に資料をコピーさせました。",
        requiredKeywords: ["新入社員に", "しんにゅうしゃいんに", "コピーさせました"],
        explanation:
          "する-verbs change する → させる (コピーする → コピーさせました), and the causee takes に before 資料を.",
      },
      {
        cue: "Rewrite using the causative (“My mother made my little brother clean his room”)",
        sourceSentence: "弟は部屋を掃除しました。",
        placeholder: "母は弟に...",
        sampleAnswer: "母は弟に部屋を掃除させました。",
        requiredKeywords: ["弟に", "おとうとに", "掃除させました", "そうじさせました"],
        explanation:
          "Mark the causee with に (弟に) because 部屋を is the direct object, and change 掃除しました → 掃除させました.",
      },
    ],
  },

  // ── MNN Lesson 49 ──────────────────────────────────────────────────────────
  "mnn49-cloze-sonkeigo": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use the special respectful verb for “to go/be/come” (“The company president is in the meeting room”)",
        before: "社長は今、会議室に",
        baseVerb: "いる (respectful)",
        after: "。",
        acceptedAnswers: ["いらっしゃいます"],
        answerDisplay: "いらっしゃいます",
        explanation:
          "いらっしゃる is the special respectful verb for いる, 行く, and 来る (irregular ます-form: いらっしゃいます).",
      },
      {
        cue: "Use the special respectful verb for “to look at/read” (“Did you see this document?”)",
        before: "部長、もうこの資料を",
        baseVerb: "見る (respectful past)",
        after: "か。",
        acceptedAnswers: ["ご覧になりました", "ごらんになりました"],
        answerDisplay: "ご覧になりました (ごらんになりました)",
        explanation:
          "見る elevates to ご覧になる (past: ご覧になりました) when asking about a superior’s action.",
      },
    ],
  },

  "mnn49-nuance-sonkeigo-subject": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to ask a visiting professor “What time will you arrive at the station?” Which respectful verb is correct?",
        options: [
          {
            text: "先生は何時に駅へ参りますか。",
            correct: false,
            explanation:
              "参ります is humble (謙譲語) and can only describe your own movement, never your professor’s.",
          },
          {
            text: "先生は何時に駅へいらっしゃいますか。",
            correct: true,
            explanation:
              "いらっしゃいます is respectful (尊敬語) and properly elevates the professor’s coming or going.",
          },
        ],
      },
      {
        prompt:
          "You want to politely ask a client “Do you know Mr. Sato?” Which verb is appropriate?",
        options: [
          {
            text: "佐藤をご存じですか。",
            correct: true,
            explanation:
              "ご存じです is the respectful equivalent of 知っています for a client or superior.",
          },
          {
            text: "佐藤を存じておりますか。",
            correct: false,
            explanation:
              "存じております is humble (謙譲語) and is used only for yourself, never for the listener.",
          },
        ],
      },
    ],
  },

  "mnn49-transform-oninaru": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Elevate to お + V-ます stem + になりました (“The professor read this book”)",
        sourceSentence: "先生はこの本を読みました。",
        placeholder: "先生はこの本を...",
        sampleAnswer: "先生はこの本をお読みになりました。",
        requiredKeywords: ["お読みになりました", "およみになりました"],
        explanation:
          "Take the ます-stem of 読みます (読み) and frame it with お〜になりました.",
      },
      {
        cue: "Elevate to お + V-ます stem + になります (“The president will speak at the ceremony”)",
        sourceSentence: "社長は式で話します。",
        placeholder: "社長は式で...",
        sampleAnswer: "社長は式でお話しになります。",
        requiredKeywords: ["お話しになります", "おはなしになります"],
        explanation:
          "話します → stem 話し → お話しになります elevates the president’s action.",
      },
    ],
  },

  // ── MNN Lesson 50 ──────────────────────────────────────────────────────────
  "mnn50-cloze-kenjougo": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use the special humble verb for “to visit/ask” (“I will visit your office tomorrow”)",
        before: "明日、午後二時にそちらへ",
        baseVerb: "行く / 訪問する (humble)",
        after: "。",
        acceptedAnswers: ["伺います", "うかがいます"],
        answerDisplay: "伺います (うかがいます)",
        explanation:
          "伺います is the humble (謙譲語) verb for visiting someone’s place or asking a question.",
      },
      {
        cue: "Use the special humble verb for “to say/be called” (“My name is Tanaka”)",
        before: "はじめまして。田中と",
        baseVerb: "言う (humble)",
        after: "。",
        acceptedAnswers: ["申します", "もうします"],
        answerDisplay: "申します (もうします)",
        explanation:
          "申します is the humble equivalent of 言います, standard in polite self-introductions (〜と申します).",
      },
    ],
  },

  "mnn50-nuance-sonkei-vs-kenjou": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to tell a guest “I will carry your suitcase for you.” Which humble pattern is right for YOUR OWN action?",
        options: [
          {
            text: "お荷物をお持ちになります。",
            correct: false,
            explanation:
              "お〜になります is respectful (尊敬語) and describes the guest’s action, not your own offer.",
          },
          {
            text: "お荷物をお持ちします。",
            correct: true,
            explanation:
              "お + V-ます stem + します (お持ちします) humbly offers your own service to a guest.",
          },
        ],
      },
      {
        prompt:
          "You want to tell a manager “I have already looked at the report you sent.” Which keigo verb fits YOUR OWN action?",
        options: [
          {
            text: "いただいたレポートはもう拝見しました。",
            correct: true,
            explanation:
              "拝見しました is humble (謙譲語) and is the right choice for your own reading of a superior’s document.",
          },
          {
            text: "いただいたレポートはもうご覧になりました。",
            correct: false,
            explanation:
              "ご覧になりました is respectful (尊敬語) and cannot be used for your own action.",
          },
        ],
      },
    ],
  },

  "mnn50-produce-keigo-email": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I will contact you again tomorrow morning (very polite).",
        patternHint: "Pattern: 明日 [ご + する-noun + します / いたします]。",
        placeholder: "明日の朝、また...",
        sampleAnswer: "明日の朝、またご連絡いたします。",
        requiredKeywords: ["します", "いたします"],
        explanation:
          "Use ご + する-noun + いたします (ご連絡いたします) to politely promise an action for a client or superior.",
      },
      {
        cue: "I will show you to the meeting room right away (very polite).",
        patternHint: "Pattern: 会議室へ [ご + する-noun + します / いたします]。",
        placeholder: "会議室へ...",
        sampleAnswer: "すぐ会議室へご案内いたします。",
        requiredKeywords: ["します", "いたします"],
        explanation:
          "ご案内します / ご案内いたします is the standard humble phrasing for guiding a visitor.",
      },
    ],
  },

  // ── MNN Lesson 1 ───────────────────────────────────────────────────────────
  "mnn1-nuance-wa-mo": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You just said Yamada is an engineer. Now you want to say “Sato is also an engineer.” Which sentence is correct?",
        options: [
          {
            text: "佐藤さんはもエンジニアです。",
            correct: false,
            explanation:
              "も replaces は completely. Never write はも together.",
          },
          {
            text: "佐藤さんもエンジニアです。",
            correct: true,
            explanation:
              "Swap は for も (佐藤さんも) when the same description applies to another person.",
          },
        ],
      },
      {
        prompt:
          "You said you are a company employee. Your friend wants to say “I am also a company employee.” Which sentence is right?",
        options: [
          {
            text: "わたしも会社員です。",
            correct: true,
            explanation:
              "も replaces は to express “also / too” (わたしも会社員です).",
          },
          {
            text: "わたしはも会社員です。",
            correct: false,
            explanation:
              "Do not keep は before も. Replace は with も.",
          },
        ],
      },
    ],
  },

  // ── MNN Lesson 2 ───────────────────────────────────────────────────────────
  "mnn2-nuance-kore-kono": {
    exerciseType: "nuance",
    variants: [
      {
        prompt: "How do you say “That umbrella (near you) is Tanaka’s”?",
        options: [
          {
            text: "それ傘は田中さんのです。",
            correct: false,
            explanation:
              "それ is a standalone pronoun and cannot sit directly before a noun. Use その.",
          },
          {
            text: "その傘は田中さんのです。",
            correct: true,
            explanation:
              "Use その directly before a noun (その傘), and 田中さんの means “Tanaka’s”.",
          },
        ],
      },
      {
        prompt: "How do you say “That bag over there is the teacher’s”?",
        options: [
          {
            text: "あのかばんは先生のです。",
            correct: true,
            explanation:
              "あの modifies the following noun (あのかばん) for something far from both speakers.",
          },
          {
            text: "あれかばんは先生のです。",
            correct: false,
            explanation:
              "あれ stands alone without a noun after it. Before かばん, you must use あの.",
          },
        ],
      },
    ],
  },

  "mnn2-cloze-no-possession": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Fill in the particle showing possession (“This is Yamada’s key”)",
        before: "これは山田さん",
        baseVerb: "particle",
        after: "鍵です。",
        acceptedAnswers: ["の"],
        answerDisplay: "の",
        explanation:
          "N1 の N2 marks possession: 山田さんの鍵 means “Yamada’s key”.",
      },
      {
        cue: "Fill in the particle linking two nouns (“That is a car magazine”)",
        before: "それは車",
        baseVerb: "particle",
        after: "雑誌です。",
        acceptedAnswers: ["の"],
        answerDisplay: "の",
        explanation:
          "N1 の N2 connects two nouns to show topic or category (車の雑誌 = a magazine about cars).",
      },
    ],
  },

  // ── MNN Lesson 3 ───────────────────────────────────────────────────────────
  "mnn3-nuance-koko-kochira": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You are showing a guest around your office. Which is the polite way to say “This way is the reception desk”?",
        options: [
          {
            text: "これは受付です。",
            correct: false,
            explanation:
              "これ refers to objects, not places or directions. Use ここ or polite こちら.",
          },
          {
            text: "こちらは受付です。",
            correct: true,
            explanation:
              "こちら is the polite equivalent of ここ when guiding a guest or introducing a place.",
          },
        ],
      },
      {
        prompt:
          "You want to politely ask a new business contact “Which company do you work for?” Which phrasing is natural?",
        options: [
          {
            text: "会社はどちらですか。",
            correct: true,
            explanation:
              "どちら is the polite equivalent of どこ and is standard when asking someone’s company, school, or country.",
          },
          {
            text: "会社はどれですか。",
            correct: false,
            explanation:
              "どれ asks “which one” among physical items. Use どちら for organizations and places.",
          },
        ],
      },
    ],
  },

  // ── MNN Lesson 4 ───────────────────────────────────────────────────────────
  "mnn4-cloze-past-neg": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Put 働きます into the polite past negative (“I did not work on Sunday”)",
        before: "日曜日は",
        baseVerb: "働きます (past neg.)",
        after: "。",
        acceptedAnswers: ["働きませんでした", "はたらきませんでした"],
        answerDisplay: "働きませんでした (はたらきませんでした)",
        explanation:
          "Form the polite past negative by changing ます to ませんでした (働きます → 働きませんでした).",
      },
      {
        cue: "Put 休みます into the polite past negative (“I did not take a break yesterday”)",
        before: "きのうは",
        baseVerb: "休みます (past neg.)",
        after: "。",
        acceptedAnswers: ["休みませんでした", "やすみませんでした"],
        answerDisplay: "休みませんでした (やすみませんでした)",
        explanation:
          "Swap ます for ませんでした for polite past negative (休みます → 休みませんでした).",
      },
    ],
  },

  "mnn4-nuance-time-ni": {
    exerciseType: "nuance",
    variants: [
      {
        prompt: "Which sentence uses the time particle に accurately?",
        options: [
          {
            text: "あしたに九時に会社へ行きます。",
            correct: false,
            explanation:
              "Relative time words like あした, きょう, and きのう never take に.",
          },
          {
            text: "あした九時に会社へ行きます。",
            correct: true,
            explanation:
              "Omit に after あした, and use に only after the specific clock time (九時に).",
          },
        ],
      },
      {
        prompt: "Which sentence uses the time particle に accurately?",
        options: [
          {
            text: "毎晩十一時に寝ます。",
            correct: true,
            explanation:
              "Specific clock times take に (十一時に), whereas 毎晩 never takes に.",
          },
          {
            text: "毎晩に十一時に寝ます。",
            correct: false,
            explanation:
              "Never put に after 毎晩, 毎朝, or 毎日.",
          },
        ],
      },
    ],
  },

  // ── MNN Lesson 5 ───────────────────────────────────────────────────────────
  "mnn5-nuance-aruite": {
    exerciseType: "nuance",
    variants: [
      {
        prompt: "How do you say “I go to school on foot every day”?",
        options: [
          {
            text: "毎日学校へ歩いてで行きます。",
            correct: false,
            explanation:
              "歩いて already means “on foot” and never takes で.",
          },
          {
            text: "毎日学校へ歩いて行きます。",
            correct: true,
            explanation:
              "Use 歩いて directly before 行きます/来ます/帰ります with no で particle.",
          },
        ],
      },
      {
        prompt: "How do you say “I came home from the supermarket on foot”?",
        options: [
          {
            text: "スーパーから歩いて帰りました。",
            correct: true,
            explanation:
              "歩いて connects straight to 帰りました without で (unlike バスで or 自転車で).",
          },
          {
            text: "スーパーから歩いてで帰りました。",
            correct: false,
            explanation:
              "Only means of transport (電車で, タクシーで) take で. Never add で after 歩いて.",
          },
        ],
      },
    ],
  },
};
