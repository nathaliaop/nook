import type { ExerciseVariantsRegistry } from "@/lib/exercise-variants";

/**
 * Curated rotating grammar variants for Japanese batch jp-5 (53 cards).
 *
 * Each entry supplies 2 additional variants (3 total prompts per card including
 * the original primary payload). Rotation advances strictly on Right answers.
 */
export const JP_VARIANTS_5: ExerciseVariantsRegistry = {
  // ── MNN Lesson 43 ──────────────────────────────────────────────────────────
  "mnn43-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You glance over a short draft and want to say “There don’t seem to be any problems.” Which form of ない + そうです is right?",
        options: [
          {
            text: "問題はなさそうです。",
            correct: true,
            explanation:
              "ない is irregular before visual そうです and inserts さ: ない → なさそう.",
          },
          {
            text: "問題はないそうです。",
            correct: false,
            explanation:
              "Plain ない + そうです is hearsay (“I heard there are no problems”), not your own visual impression.",
          },
          {
            text: "問題はなそうです。",
            correct: false,
            explanation:
              "Never drop い directly from ない without adding さ (always なさそう).",
          },
        ],
      },
      {
        prompt:
          "Looking at a pair of cushioned sneakers in a shop window, you want to say “These shoes look comfortable (good to wear).” Which sentence is correct?",
        options: [
          {
            text: "この靴は履き心地がいいそうです。",
            correct: false,
            explanation:
              "Plain いい + そうです reports hearsay (“I heard they are comfortable”) rather than visual appearance.",
          },
          {
            text: "この靴は履き心地がいそうです。",
            correct: false,
            explanation:
              "いい never becomes いそう before そうです. It uses the irregular stem よさ.",
          },
          {
            text: "この靴は履き心地がよさそうです。",
            correct: true,
            explanation:
              "For visual appearance, いい changes irregularly to よさそう (履き心地がよさそうです).",
          },
        ],
      },
    ],
  },

  "mnn43-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Form visual そうです (“looks like it's about to rain any second”)",
        before: "暗い雲が出てきたから、今にも雨が",
        baseVerb: "降る",
        after: "です。",
        acceptedAnswers: ["降りそう", "ふりそう"],
        answerDisplay: "降りそう (ふりそう)",
        explanation:
          "Attach そう to the ます-stem of 降る (降ります → 降りそう).",
      },
      {
        cue: "Form visual そうです (“looks like the button is about to come off”)",
        before: "シャツのボタンが今にも",
        baseVerb: "取れる",
        after: "です。",
        acceptedAnswers: ["取れそう", "とれそう"],
        answerDisplay: "取れそう (とれそう)",
        explanation:
          "Use the ます-stem of Group II 取れる (取れます → 取れそう) before です.",
      },
    ],
  },

  "mnn43-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using 〜てきます to mean “I'll step out to buy a bento at the convenience store and come right back”",
        sourceSentence: "ちょっとコンビニへ行って、お弁当を買って、ここへ戻ります。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "ちょっとコンビニでお弁当を買ってきます。",
        requiredKeywords: ["買ってきます", "かってきます"],
        explanation:
          "V-てきます naturally condenses going somewhere, doing the action, and returning.",
      },
      {
        cue: "Rewrite using 〜てきます to mean “I'll go wash my hands and come right back”",
        sourceSentence: "ちょっと手を洗って、ここへ戻ります。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "ちょっと手を洗ってきます。",
        requiredKeywords: ["洗ってきます", "あらってきます"],
        explanation:
          "Attach てきます to 洗う (洗ってきます) to show you will return right after washing up.",
      },
    ],
  },

  "mnn43-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "That strawberry cake looks very delicious.",
        patternHint: "Pattern: [V-ます stem / Adj stem] + そうです",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "あのいちごのケーキはとてもおいしそうです。",
        requiredKeywords: ["そう"],
        explanation:
          "Drop the final い from おいしい and attach そうです (おいしそうです) for visual impression.",
      },
      {
        cue: "That string looks like it is about to snap at any moment.",
        patternHint: "Pattern: [V-ます stem / Adj stem] + そうです",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "そのひもは今にも切れそうです。",
        requiredKeywords: ["そう"],
        explanation:
          "Combine 今にも with the verb ます-stem + そうです (切れそうです) to describe something about to happen.",
      },
    ],
  },

  // ── MNN Lesson 44 ──────────────────────────────────────────────────────────
  "mnn44-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to ask your roommate to turn down the TV volume (“make the sound quieter”). Which phrase expresses an intentional change?",
        options: [
          {
            text: "テレビの音をもう少し小さくしてください。",
            correct: true,
            explanation:
              "い-adj stem + く + する expresses deliberately making something more [adj] (小さくしてください).",
          },
          {
            text: "テレビの音をもう少し小さくなりますか。",
            correct: false,
            explanation:
              "小さくなります describes an automatic or natural change rather than asking someone to adjust it.",
          },
          {
            text: "テレビの音をもう少し小さすぎてください。",
            correct: false,
            explanation:
              "すぎる means “excessively” and cannot be used to request an adjustment.",
          },
        ],
      },
      {
        prompt:
          "Guests are coming over, so you ask your family to make the living room tidy. Which sentence uses the right form for a な-adjective?",
        options: [
          {
            text: "お客さんが来るので、部屋をきれいになります。",
            correct: false,
            explanation:
              "〜になる is intransitive (“becomes clean”) and does not take を or express a request.",
          },
          {
            text: "お客さんが来るので、部屋をきれいすぎてください。",
            correct: false,
            explanation:
              "すぎる denotes excess (“too clean”) and does not fit a request to tidy up.",
          },
          {
            text: "お客さんが来るので、部屋をきれいにしてください。",
            correct: true,
            explanation:
              "な-adjective + に + する (きれいにしてください) expresses deliberately making something clean.",
          },
        ],
      },
    ],
  },

  "mnn44-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Attach 〜やすい to express “easy to write with”",
        before: "このペンは細くて、とても",
        baseVerb: "書く",
        after: "です。",
        acceptedAnswers: ["書きやすい", "かきやすい"],
        answerDisplay: "書きやすい (かきやすい)",
        explanation:
          "Attach やすい to the ます-stem: 書きます → 書きやすい (“easy to write with”).",
      },
      {
        cue: "Attach 〜にくい to express “hard to walk on”",
        before: "この道は狭くて暗いので、夜は",
        baseVerb: "歩く",
        after: "です。",
        acceptedAnswers: ["歩きにくい", "あるきにくい"],
        answerDisplay: "歩きにくい (あるきにくい)",
        explanation:
          "Attach にくい to the ます-stem: 歩きます → 歩きにくい (“hard to walk on”).",
      },
    ],
  },

  "mnn44-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using 〜すぎます (“I drank too much alcohol yesterday, so my head hurts”)",
        sourceSentence: "きのうお酒をたくさん飲みましたから、頭が痛いです。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "きのうお酒を飲みすぎて、頭が痛いです。",
        requiredKeywords: ["飲みすぎ", "のみすぎ"],
        explanation:
          "Attach すぎる to the verb ます-stem (飲みます → 飲みすぎる → 飲みすぎて) to express doing something to excess.",
      },
      {
        cue: "Rewrite using 〜すぎます (“This sweater is too expensive to buy”)",
        sourceSentence: "このセーターはとても高いですから、買えません。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "このセーターは高すぎて、買えません。",
        requiredKeywords: ["高すぎ", "たかすぎ"],
        explanation:
          "Drop い from 高い and attach すぎる (高すぎる → 高すぎて) to show an excessive degree.",
      },
    ],
  },

  "mnn44-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "This dictionary has large print, so it is very easy to use.",
        patternHint: "Pattern: [Item] は [V-ます stem] + やすいです ／ にくいです",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "この辞書は字が大きくて、とても使いやすいです。",
        requiredKeywords: ["やすい", "にくい"],
        explanation:
          "Attach やすい to the ます-stem of 使う (使いやすい) to describe a user-friendly object.",
      },
      {
        cue: "These leather shoes are a little tight and hard to walk in.",
        patternHint: "Pattern: [Item] は [V-ます stem] + やすいです ／ にくいです",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "この革靴は少しきつくて、歩きにくいです。",
        requiredKeywords: ["やすい", "にくい"],
        explanation:
          "Attach にくい to the ます-stem of 歩く (歩きにくい) to describe physical difficulty.",
      },
    ],
  },

  // ── MNN Lesson 45 ──────────────────────────────────────────────────────────
  "mnn45-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You studied all night for a test, yet your score was still low. Which sentence expresses that frustration with correct grammar?",
        options: [
          {
            text: "一晩中勉強したのに、合格してください。",
            correct: false,
            explanation:
              "〜のに cannot end with a request or command like 〜てください.",
          },
          {
            text: "一晩中勉強したのに、テストの点が悪かったです。",
            correct: true,
            explanation:
              "Plain past + のに naturally connects your effort to an unexpected, disappointing factual outcome.",
          },
          {
            text: "一晩中勉強した場合は、テストの点が悪かったです。",
            correct: false,
            explanation:
              "〜場合は states a conditional case (“in the event that”), not a frustrating contrast.",
          },
        ],
      },
      {
        prompt:
          "It is already summer, yet today feels surprisingly chilly. Which sentence conveys that contrast properly?",
        options: [
          {
            text: "もう夏の場合は、今日は肌寒いです。",
            correct: false,
            explanation:
              "〜場合は sets up a hypothetical condition rather than a surprising real-world contrast.",
          },
          {
            text: "もう夏なのに、上着を着てください。",
            correct: false,
            explanation:
              "Do not follow 〜のに with a request or command (use が or けれど instead).",
          },
          {
            text: "もう夏なのに、今日は肌寒いです。",
            correct: true,
            explanation:
              "Noun + なのに (夏なのに) cleanly expresses surprise at an unexpected factual situation.",
          },
        ],
      },
    ],
  },

  "mnn45-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Connect the noun with 〜のに (“even though it's Sunday”)",
        before: "今日は",
        baseVerb: "日曜日",
        after: "、会社へ行かなければなりません。",
        acceptedAnswers: ["日曜日なのに", "にちようびなのに"],
        answerDisplay: "日曜日なのに (にちようびなのに)",
        explanation:
          "Nouns take な before contrastive のに: 日曜日 + な + のに.",
      },
      {
        cue: "Connect the な-adjective with 〜のに (“even though it's famous”)",
        before: "あの店は料理がおいしくて",
        baseVerb: "有名",
        after: "、いつも空いています。",
        acceptedAnswers: ["有名なのに", "ゆうめいなのに"],
        answerDisplay: "有名なのに (ゆうめいなのに)",
        explanation:
          "な-adjectives require な before のに: 有名 + な + のに.",
      },
    ],
  },

  "mnn45-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into one sentence using 〜のに (“Even though I took medicine, my fever hasn't gone down”)",
        sourceSentence: "薬を飲みました。でも、熱が下がりません。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "薬を飲んだのに、熱が下がりません。",
        requiredKeywords: ["飲んだのに", "のんだのに"],
        explanation:
          "Convert 飲みました to plain past 飲んだ and attach のに (dropping でも).",
      },
      {
        cue: "Combine into one sentence using 〜のに (“Even though I left home early, I was late for the train”)",
        sourceSentence: "早く家を出ました。でも、電車に遅れました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "早く家を出たのに、電車に遅れました。",
        requiredKeywords: ["出たのに", "でたのに"],
        explanation:
          "Use plain past 出た + のに to link your early departure with the frustrating result.",
      },
    ],
  },

  "mnn45-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "In case you are going to be late, please contact me by phone.",
        patternHint: "Pattern: [Plain / N の] 場合は〜 ／ [Plain / N な] のに〜",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "遅れる場合は、電話で連絡してください。",
        requiredKeywords: ["場合は", "ばあいは", "のに"],
        explanation:
          "Use plain form + 場合は (遅れる場合は) to state what to do in a specific situation.",
      },
      {
        cue: "Even though I set my alarm clock, I overslept this morning.",
        patternHint: "Pattern: [Plain / N の] 場合は〜 ／ [Plain / N な] のに〜",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "目覚ましをかけたのに、今朝は寝坊してしまいました。",
        requiredKeywords: ["場合は", "ばあいは", "のに"],
        explanation:
          "Pair plain past かけた with のに to emphasize the frustrating outcome of oversleeping.",
      },
    ],
  },

  // ── MNN Lesson 46 ──────────────────────────────────────────────────────────
  "mnn46-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You bought a new laptop last week and it already broke. Which sentence naturally expresses “the laptop I just bought last week”?",
        options: [
          {
            text: "先週買ったばかりのパソコンがもう壊れました。",
            correct: true,
            explanation:
              "〜たばかり expresses subjective recency (even days or weeks ago) and can modify a noun with の.",
          },
          {
            text: "先週買ったところのパソコンがもう壊れました。",
            correct: false,
            explanation:
              "〜たところ is strictly for moments ago (seconds or minutes) and does not naturally modify a noun like this.",
          },
          {
            text: "先週買うはずのパソコンがもう壊れました。",
            correct: false,
            explanation:
              "〜はず expresses expectation rather than recent completion.",
          },
        ],
      },
      {
        prompt:
          "Your friend calls right as you literally step onto the station platform two seconds ago. Which sentence says “I just arrived right now”?",
        options: [
          {
            text: "たった今、駅に着くところです。",
            correct: false,
            explanation:
              "V-dict + ところです means “about to arrive”, not “just arrived”.",
          },
          {
            text: "たった今、駅に着くはずです。",
            correct: false,
            explanation:
              "〜はずです expresses logical expectation rather than reporting an immediate arrival.",
          },
          {
            text: "たった今、駅に着いたところです。",
            correct: true,
            explanation:
              "V-た + ところです pairs naturally with たった今 for something completed just moments ago.",
          },
        ],
      },
    ],
  },

  "mnn46-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Express “in the middle of eating right now” using V-ている + ところです",
        before: "今ちょうど晩ごはんを",
        baseVerb: "食べる",
        after: "です。",
        acceptedAnswers: ["食べているところ", "たべているところ"],
        answerDisplay: "食べているところ (たべているところ)",
        explanation:
          "V-ている + ところ (often with 今ちょうど) pinpoints an action currently in progress.",
      },
      {
        cue: "Express “just arrived a moment ago” using V-た + ところです",
        before: "さっき空港に",
        baseVerb: "着く",
        after: "です。",
        acceptedAnswers: ["着いたところ", "ついたところ"],
        answerDisplay: "着いたところ (ついたところ)",
        explanation:
          "V-た + ところ expresses an action completed just moments ago.",
      },
    ],
  },

  "mnn46-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using 〜はずです to show logical certainty (“Yamada is from Hokkaido, so he ought to be used to cold weather”)",
        sourceSentence: "山田さんは北海道出身です。寒い天気に慣れていると思います。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "山田さんは北海道出身なので、寒い天気に慣れているはずです。",
        requiredKeywords: ["慣れているはずです", "なれているはずです", "はず"],
        explanation:
          "Replace と思います with plain form + はずです when the conclusion follows logically from a known fact.",
      },
      {
        cue: "Rewrite using 〜はずです to show logical certainty (“I sent it by express mail yesterday, so it ought to arrive today”)",
        sourceSentence: "昨日速達で送りました。今日中に届くと思います。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "昨日速達で送ったので、今日中に届くはずです。",
        requiredKeywords: ["届くはずです", "とどくはずです", "はず"],
        explanation:
          "Attach はずです directly to plain dictionary form 届く to express a grounded expectation.",
      },
    ],
  },

  "mnn46-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I am just about to start studying now.",
        patternHint: "Pattern: 今ちょうど〜ところです ／ 〜たばかりです ／ 〜はずです",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "これからちょうど勉強を始めるところです。",
        requiredKeywords: ["ところ", "ばかり", "はず"],
        explanation:
          "Use これからちょうど + V-dict + ところです for an action you are on the verge of starting.",
      },
      {
        cue: "She lived in Paris for five years, so she ought to be good at French.",
        patternHint: "Pattern: 今ちょうど〜ところです ／ 〜たばかりです ／ 〜はずです",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "彼女はパリに五年住んでいたので、フランス語が上手なはずです。",
        requiredKeywords: ["ところ", "ばかり", "はず"],
        explanation:
          "Remember that な-adjectives take な before はずです (上手なはずです).",
      },
    ],
  },

  // ── MNN Lesson 47 ──────────────────────────────────────────────────────────
  "mnn47-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You read in a magazine that the new museum is very spacious, though you have not been there yet. Which sentence reports hearsay?",
        options: [
          {
            text: "新しい美術館はとても広いそうです。",
            correct: true,
            explanation:
              "Full plain form (広い) + そうです reports information read or heard from another source.",
          },
          {
            text: "新しい美術館はとても広そうです。",
            correct: false,
            explanation:
              "Dropping い (広そう) makes it L43 visual impression from looking at the building yourself.",
          },
          {
            text: "新しい美術館はとても広いはずです。",
            correct: false,
            explanation:
              "〜はずです expresses logical deduction rather than reporting what you read.",
          },
        ],
      },
      {
        prompt:
          "A classmate told you that tomorrow’s exam will be difficult. Which sentence accurately relays that hearsay?",
        options: [
          {
            text: "明日の試験は難しそうです。",
            correct: false,
            explanation:
              "難しそう is visual impression (“looks difficult”), not hearsay from a classmate.",
          },
          {
            text: "明日の試験は難しいはずです。",
            correct: false,
            explanation:
              "〜はずです conveys logical expectation rather than second-hand information.",
          },
          {
            text: "明日の試験は難しいそうです。",
            correct: true,
            explanation:
              "Keeping the full plain い-adjective (難しい) before そうです marks it as hearsay.",
          },
        ],
      },
    ],
  },

  "mnn47-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Connect the な-adjective to hearsay そうです (“I heard the new manager is very kind”)",
        before: "噂によると、新しい部長はとても",
        baseVerb: "親切",
        after: "そうです。",
        acceptedAnswers: ["親切だ", "しんせつだ"],
        answerDisplay: "親切だ (しんせつだ)",
        explanation:
          "Hearsay そうです requires だ after な-adjectives: 親切だそうです.",
      },
      {
        cue: "Connect the noun to hearsay そうです (“According to the news, next Monday is a holiday”)",
        before: "ニュースによると、来週の月曜日は",
        baseVerb: "休み",
        after: "そうです。",
        acceptedAnswers: ["休みだ", "やすみだ"],
        answerDisplay: "休みだ (やすみだ)",
        explanation:
          "Hearsay そうです keeps plain copula だ after nouns: 休みだそうです.",
      },
    ],
  },

  "mnn47-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite as a sensory inference using 〜ようです (“Many people outside have umbrellas open, so it seems to be raining”)",
        sourceSentence: "外で傘をさしている人が多いです。雨が降っていると思います。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "外で傘をさしている人が多いので、雨が降っているようです。",
        requiredKeywords: ["降っているようです", "ふっているようです", "ようです"],
        explanation:
          "Use 〜ようです to express an inference grounded in direct visual clues.",
      },
      {
        cue: "Rewrite as a sensory inference using 〜ようです (“There's a nice smell from the kitchen, so it seems Mom is making curry”)",
        sourceSentence: "台所からいいにおいがします。母がカレーを作っていると思います。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "台所からいいにおいがするので、母がカレーを作っているようです。",
        requiredKeywords: ["作っているようです", "つくっているようです", "ようです"],
        explanation:
          "Pair the sensory clue (いいにおいがするので) with plain form + ようです.",
      },
    ],
  },

  "mnn47-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I can hear voices from the next room, so it seems someone is there.",
        patternHint: "Pattern: [Source] によると、[Plain] そうです ／ [Clue] ので、[Plain] ようです",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "隣の部屋から声がするので、誰かいるようです。",
        requiredKeywords: ["そうです", "ようです"],
        explanation:
          "Use 声がする (sensory clue) + ので + ようです for an inference based on what you hear.",
      },
      {
        cue: "According to the newspaper, train fares are going to rise next month.",
        patternHint: "Pattern: [Source] によると、[Plain] そうです ／ [Clue] ので、[Plain] ようです",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "新聞によると、来月から電車の運賃が上がるそうです。",
        requiredKeywords: ["そうです", "ようです"],
        explanation:
          "Pair [Source] によると with plain form + そうです to report news or information.",
      },
    ],
  },

  // ── MNN Lesson 48 ──────────────────────────────────────────────────────────
  "mnn48-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “I made my child eat vegetables” (using transitive 食べる + 野菜を). Which sentence uses the right particle and voice?",
        options: [
          {
            text: "子供に野菜を食べさせました。",
            correct: true,
            explanation:
              "With a transitive verb that already takes を (野菜を), mark the causee with に (子供に) and use causative 食べさせました.",
          },
          {
            text: "子供を野菜を食べさせました。",
            correct: false,
            explanation:
              "Avoid double を in a single clause. Use に for the person when the verb has a direct object.",
          },
          {
            text: "子供に野菜を食べられました。",
            correct: false,
            explanation:
              "食べられました is passive (“had my vegetables eaten by my child”), not causative.",
          },
        ],
      },
      {
        prompt:
          "You want to say “The teacher had the students read the kanji.” Which sentence is grammatically accurate?",
        options: [
          {
            text: "先生は学生を漢字を読ませました。",
            correct: false,
            explanation:
              "Because 漢字を is already the direct object, 学生 must be marked with に instead of を.",
          },
          {
            text: "先生は学生に漢字を読まれました。",
            correct: false,
            explanation:
              "読まれました is passive rather than causative.",
          },
          {
            text: "先生は学生に漢字を読ませました。",
            correct: true,
            explanation:
              "Person に + Object を + V-causative (読ませました) is the standard transitive causative pattern.",
          },
        ],
      },
    ],
  },

  "mnn48-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Form the causative + ていただけませんか (“could you let me think a little more?”)",
        before: "その件について、もう少し",
        baseVerb: "考える",
        after: "いただけませんか。",
        acceptedAnswers: ["考えさせて", "かんがえさせて"],
        answerDisplay: "考えさせて (かんがえさせて)",
        explanation:
          "Group II 考える drops る + させる → 考えさせる, then て-form → 考えさせて.",
      },
      {
        cue: "Form the causative + ていただけませんか (“could you let me go home a little early today?”)",
        before: "用事があるので、今日は少し早く",
        baseVerb: "帰る",
        after: "いただけませんか。",
        acceptedAnswers: ["帰らせて", "かえらせて"],
        answerDisplay: "帰らせて (かえらせて)",
        explanation:
          "Group I 帰る (u→a + せる) → 帰らせる, then て-form → 帰らせて.",
      },
    ],
  },

  "mnn48-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite as a polite permission request using 〜させていただけませんか (“May I make a copy of this document?”)",
        sourceSentence: "この資料をコピーしてもいいですか。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "この資料をコピーさせていただけませんか。",
        requiredKeywords: ["コピーさせて", "させて", "いただけませんか"],
        explanation:
          "する changes to させる, giving コピーさせていただけませんか for a very courteous request.",
      },
      {
        cue: "Rewrite as a polite permission request using 〜させていただけませんか (“May I park my car here?”)",
        sourceSentence: "ここに車を止めてもいいですか。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "ここに車を止めさせていただけませんか。",
        requiredKeywords: ["止めさせて", "とめさせて", "いただけませんか"],
        explanation:
          "Group II 止める becomes 止めさせる → 止めさせていただけませんか.",
      },
    ],
  },

  "mnn48-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Could you please let me look at that document for a moment?",
        patternHint: "Pattern: 〜(さ)せていただけませんか ／ [Person] に 〜(さ)せます",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "その資料を少し見させていただけませんか。",
        requiredKeywords: ["せて", "せます", "せました"],
        explanation:
          "Use causative + ていただけませんか (見させていただけませんか) to politely ask for permission.",
      },
      {
        cue: "My boss had me prepare the materials for the meeting.",
        patternHint: "Pattern: 〜(さ)せていただけませんか ／ [Person] に 〜(さ)せます",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "部長は私に会議の資料を準備させました。",
        requiredKeywords: ["せて", "せます", "せました"],
        explanation:
          "Mark the person assigned the task with に (私に) and use the causative form of 準備する (準備させました).",
      },
    ],
  },

  // ── MNN Lesson 49 ──────────────────────────────────────────────────────────
  "mnn49-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to politely ask a client whether they will attend tomorrow’s party. Which sentence applies 尊敬語 correctly?",
        options: [
          {
            text: "明日パーティーにいらっしゃいますか。",
            correct: true,
            explanation:
              "いらっしゃる respectfully elevates the client's coming or going.",
          },
          {
            text: "私も明日パーティーにいらっしゃいます。",
            correct: false,
            explanation:
              "Never use respectful いらっしゃる for your own action (use 参ります or 行きます).",
          },
          {
            text: "先生、私がその本をご覧になりました。",
            correct: false,
            explanation:
              "ご覧になる is respectful and cannot be used for yourself (use 拝見しました).",
          },
        ],
      },
      {
        prompt:
          "A colleague asks if the department manager is still in the office, and you want to say “The manager has already gone home” respectfully. Which sentence is right?",
        options: [
          {
            text: "私はもうお帰りになりました。",
            correct: false,
            explanation:
              "お〜になる elevates the subject, so it must never be used for yourself.",
          },
          {
            text: "部長はもう帰らせていただきました。",
            correct: false,
            explanation:
              "〜せていただきました is humble and is used for your own actions, not your manager's.",
          },
          {
            text: "部長はもうお帰りになりました。",
            correct: true,
            explanation:
              "お帰りになりました properly uses お + V-ます stem + になる for the manager's action.",
          },
        ],
      },
    ],
  },

  "mnn49-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use the special respectful verb for 見る (“has the president already seen the new materials?”)",
        before: "社長はもう新しい資料を",
        baseVerb: "見る",
        after: "ましたか。",
        acceptedAnswers: ["ご覧になり", "ごらんになり"],
        answerDisplay: "ご覧になり (ごらんになりましたか)",
        explanation:
          "The dedicated respectful verb for 見る is ご覧になる (polite past: ご覧になりました).",
      },
      {
        cue: "Use the special respectful verb for 飲む (“would you like some coffee?”)",
        before: "お客様、コーヒーは",
        baseVerb: "飲む",
        after: "ますか。",
        acceptedAnswers: ["召し上がり", "めしあがり"],
        answerDisplay: "召し上がり (めしあがりますか)",
        explanation:
          "The dedicated respectful verb for both 食べる and 飲む is 召し上がる (polite: 召し上がります).",
      },
    ],
  },

  "mnn49-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using the respectful pattern お + V-ます stem + になります (“The teacher always writes their name here”)",
        sourceSentence: "先生はいつもここに名前を書きます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "先生はいつもここに名前をお書きになります。",
        requiredKeywords: ["お書きになります", "おかきになります"],
        explanation:
          "Wrap the ます-stem (書き) in お〜になります: 書きます → お書きになります.",
      },
      {
        cue: "Rewrite using the respectful pattern お + V-ます stem + になります (“The president has already arrived at the airport”)",
        sourceSentence: "社長はもう空港に着きました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "社長はもう空港にお着きになりました。",
        requiredKeywords: ["お着きになりました", "おつきになりました"],
        explanation:
          "Place the ます-stem (着き) inside お〜になりました for polite respectful past tense.",
      },
    ],
  },

  "mnn49-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "What time will the president come to the office? (respectful)",
        patternHint: "Pattern: [Superior] は お[V-ます stem]になります ／ いらっしゃる / 召し上がる / ご覧になる",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "社長は何時に事務所にいらっしゃいますか。",
        requiredKeywords: [
          "いらっしゃ",
          "召し上が",
          "めしあが",
          "おっしゃ",
          "ご覧",
          "ごらん",
          "なさ",
          "になります",
          "ご存じ",
          "ごぞんじ",
        ],
        explanation:
          "Use the dedicated respectful verb いらっしゃいます for a superior's arrival or presence.",
      },
      {
        cue: "Have you already seen the new schedule, Manager? (respectful)",
        patternHint: "Pattern: [Superior] は お[V-ます stem]になります ／ いらっしゃる / 召し上がる / ご覧になる",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "部長はもう新しい予定表をご覧になりましたか。",
        requiredKeywords: [
          "いらっしゃ",
          "召し上が",
          "めしあが",
          "おっしゃ",
          "ご覧",
          "ごらん",
          "なさ",
          "になります",
          "ご存じ",
          "ごぞんじ",
        ],
        explanation:
          "Use ご覧になりましたか (the dedicated respectful verb for 見る) when asking a superior if they saw something.",
      },
    ],
  },

  // ── MNN Lesson 50 ──────────────────────────────────────────────────────────
  "mnn50-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to offer to carry a visiting client’s heavy luggage. Which sentence uses 謙譲語 (humble form) properly for YOUR own action?",
        options: [
          {
            text: "私がそのお荷物をお持ちいたします。",
            correct: true,
            explanation:
              "お + V-ます stem + いたします (お持ちいたします) humbly lowers your own action done for the client.",
          },
          {
            text: "私がそのお荷物をお持ちになります。",
            correct: false,
            explanation:
              "お〜になります is respectful (尊敬語) and cannot be used for your own action.",
          },
          {
            text: "お客様がそのお荷物をお持ちいたしました。",
            correct: false,
            explanation:
              "Humble お〜いたします must never be used when the guest is the subject.",
          },
        ],
      },
      {
        prompt:
          "A client hands you a proposal, and you want to say “I will look over the document right away” humbly. Which sentence is correct?",
        options: [
          {
            text: "すぐに資料をご覧になります。",
            correct: false,
            explanation:
              "ご覧になる is respectful and cannot describe your own reading.",
          },
          {
            text: "お客様が資料を拝見いたしました。",
            correct: false,
            explanation:
              "拝見する is humble and must only be used for yourself or your in-group, never for a client.",
          },
          {
            text: "すぐに資料を拝見いたします。",
            correct: true,
            explanation:
              "拝見いたします is the humble form of 見る, properly lowering your own action out of respect for the client.",
          },
        ],
      },
    ],
  },

  "mnn50-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use the special humble verb for 見る (“I read the report you kindly sent this morning”)",
        before: "いただいた報告書を今朝",
        baseVerb: "見る",
        after: "しました。",
        acceptedAnswers: ["拝見", "はいけん"],
        answerDisplay: "拝見 (はいけんしました)",
        explanation:
          "The dedicated humble equivalent of 見る is 拝見する (polite past: 拝見しました).",
      },
      {
        cue: "Use the special humble verb for 行く (“I will visit the professor's office at 3:00 tomorrow”)",
        before: "明日三時に先生のオフィスへ",
        baseVerb: "行く",
        after: "ます。",
        acceptedAnswers: ["伺い", "うかがい", "参り", "まいり"],
        answerDisplay: "伺い (うかがいます)",
        explanation:
          "伺う humbly expresses visiting someone's place (参る is also a general humble form for going).",
      },
    ],
  },

  "mnn50-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using humble 謙譲語 (“I will drive you to the station”)",
        sourceSentence: "私が駅まで車で送ります。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "私が駅まで車でお送りします。",
        requiredKeywords: [
          "お送りします",
          "おおくりします",
          "お送りいたします",
          "おおくりいたします",
        ],
        explanation:
          "Wrap the ます-stem (送り) inside お〜します or お〜いたします to humbly offer a favor.",
      },
      {
        cue: "Rewrite using humble 謙譲語 (“My name is Tanaka”)",
        sourceSentence: "私の名前は田中と言います。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "私の名前は田中と申します。",
        requiredKeywords: ["申します", "もうします"],
        explanation:
          "Replace 言います with the humble verb 申します when introducing yourself politely.",
      },
    ],
  },

  "mnn50-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I will send you the materials by email later (humble/formal).",
        patternHint: "Pattern: お[V-ます stem]します ／ ご[する-noun]いたします ／ 参る / 申す / 拝見する / 伺う",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "後ほど資料をメールでお送りいたします。",
        requiredKeywords: [
          "します",
          "いたします",
          "参り",
          "まいり",
          "申し",
          "もうし",
          "拝見",
          "はいけん",
          "伺い",
          "うかがい",
          "お目にかか",
        ],
        explanation:
          "Use お送りいたします (お + V-ます stem + いたします) to humbly describe sending something to a superior or client.",
      },
      {
        cue: "I will visit your company again next week (humble/formal).",
        patternHint: "Pattern: お[V-ます stem]します ／ ご[する-noun]いたします ／ 参る / 申す / 拝見する / 伺う",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "来週また御社へ伺います。",
        requiredKeywords: [
          "します",
          "いたします",
          "参り",
          "まいり",
          "申し",
          "もうし",
          "拝見",
          "はいけん",
          "伺い",
          "うかがい",
          "お目にかか",
        ],
        explanation:
          "Use 伺います (humble visit) when saying you will go to a client's or superior's office.",
      },
    ],
  },

  // ── Curated JP Notes & Review Cards ────────────────────────────────────────
  "notes-jp-nuance-iru": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "At a register, the clerk asks “Do you need a receipt?” Which question conjugates 要る (to need) correctly?",
        options: [
          {
            text: "レシートはいりますか。",
            correct: true,
            explanation:
              "要る (to need) is a Group I verb, so its polite form is いります (レシートはいりますか).",
          },
          {
            text: "レシートはいますか。",
            correct: false,
            explanation:
              "います comes from Group II いる (to exist for living beings), not 要る (to need).",
          },
        ],
      },
      {
        prompt:
          "You want to tell the server “I don’t need sugar in my tea.” Which sentence is correct?",
        options: [
          {
            text: "紅茶に砂糖はいません。",
            correct: false,
            explanation:
              "いません means an animate being is not there, not that you do not need something.",
          },
          {
            text: "紅茶に砂糖はいりません。",
            correct: true,
            explanation:
              "Group I 要る conjugates to いりません in the polite negative.",
          },
        ],
      },
    ],
  },

  "notes-jp-nuance-invite": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You see your coworker still sitting at their desk at 8 PM and ask with mild surprise: “Aren’t you going home yet?”",
        options: [
          {
            text: "まだ帰らないんですか。",
            correct: true,
            explanation:
              "Plain negative + んですか asks for confirmation or a reason based on what you observe.",
          },
          {
            text: "まだ帰りませんか。",
            correct: false,
            explanation:
              "〜ませんか functions as an invitation (“Shall we go home?”), not a surprised question.",
          },
        ],
      },
      {
        prompt:
          "Your friend hasn’t touched their slice of cake, and you want to ask “Aren’t you going to eat the cake?”",
        options: [
          {
            text: "ケーキを食べませんか。",
            correct: false,
            explanation:
              "食べませんか sounds like you are inviting them to eat cake together.",
          },
          {
            text: "ケーキを食べないんですか。",
            correct: true,
            explanation:
              "食べないんですか naturally seeks an explanation for why they are not eating it.",
          },
        ],
      },
    ],
  },

  "notes-jp-nuance-kikoeru": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "On clear days, Mt. Fuji naturally comes into view from the rooftop. Which verb fits best?",
        options: [
          {
            text: "晴れた日は屋上から富士山が見えます。",
            correct: true,
            explanation:
              "見える expresses that something is naturally visible in your field of vision.",
          },
          {
            text: "晴れた日は屋上から富士山が見られます。",
            correct: false,
            explanation:
              "見られる emphasizes deliberate ability or opportunity to watch something (like a movie or exhibit).",
          },
        ],
      },
      {
        prompt:
          "You open the window and the sound of birds singing naturally reaches your ears from the garden. Which sentence is natural?",
        options: [
          {
            text: "庭から鳥の鳴き声が聞けます。",
            correct: false,
            explanation:
              "聞ける implies intentionally listening via a device, venue, or opportunity.",
          },
          {
            text: "庭から鳥の鳴き声が聞こえます。",
            correct: true,
            explanation:
              "聞こえる describes sounds naturally reaching your ears without active effort.",
          },
        ],
      },
    ],
  },

  "notes-jp-nuance-shika": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to emphasize that 500 yen is NOT enough: “I only have 500 yen in my wallet.”",
        options: [
          {
            text: "財布に五百円しかありません。",
            correct: true,
            explanation:
              "しか + negative verb stresses that the amount is painfully small or insufficient.",
          },
          {
            text: "財布に五百円だけあります。",
            correct: false,
            explanation:
              "だけ + affirmative states the amount neutrally without emphasizing scarcity.",
          },
        ],
      },
      {
        prompt:
          "You feel exhausted and want to emphasize how little you slept: “I could only sleep three hours last night.”",
        options: [
          {
            text: "きのうの夜は三時間だけ寝られました。",
            correct: false,
            explanation:
              "だけ is neutral and does not carry the “not nearly enough” nuance.",
          },
          {
            text: "きのうの夜は三時間しか寝られませんでした。",
            correct: true,
            explanation:
              "しか always pairs with a negative verb (寝られませんでした) to highlight insufficiency.",
          },
        ],
      },
    ],
  },

  "notes-jp-nuance-tomaru": {
    exerciseType: "nuance",
    variants: [
      {
        prompt: "Which kanji correctly expresses “The bus stops in front of the station”?",
        options: [
          {
            text: "バスは駅の前で泊まります。",
            correct: false,
            explanation:
              "泊まる means staying overnight at a hotel or house, not a vehicle halting.",
          },
          {
            text: "バスは駅の前で止まります。",
            correct: true,
            explanation:
              "止まる means coming to a physical stop (vehicles, machines, or movement).",
          },
        ],
      },
      {
        prompt: "Which kanji correctly expresses “I will stay overnight at my friend’s house tonight”?",
        options: [
          {
            text: "今夜は友達の家に泊まります。",
            correct: true,
            explanation:
              "泊まる means lodging or staying overnight somewhere.",
          },
          {
            text: "今夜は友達の家に止まります。",
            correct: false,
            explanation:
              "止まる means halting in motion, not staying overnight.",
          },
        ],
      },
    ],
  },

  "notes-jp-transform-teoku": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Say you will copy the materials in advance before the meeting",
        sourceSentence: "会議の前に資料をコピーします。",
        placeholder: "会議の前に資料を...",
        sampleAnswer: "会議の前に資料をコピーしておきます。",
        requiredKeywords: ["コピーしておきます", "しておきます"],
        explanation:
          "Attach ておきます to コピーする (コピーしておきます) to show advance preparation.",
      },
      {
        cue: "Say you will clean the room in advance before the guests arrive",
        sourceSentence: "お客さんが来る前に部屋を掃除します。",
        placeholder: "お客さんが来る前に部屋を...",
        sampleAnswer: "お客さんが来る前に部屋を掃除しておきます。",
        requiredKeywords: ["掃除しておきます", "そうじしておきます"],
        explanation:
          "〜ておきます frames cleaning the room as preparation ahead of the guests' arrival.",
      },
    ],
  },

  "notes-jp-nuance-definitely": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You are inviting a friend to visit your hometown someday (“Please by all means come visit!”). Which adverb fits an invitation?",
        options: [
          {
            text: "今度きっと遊びに来てください。",
            correct: false,
            explanation:
              "きっと expresses a speaker's prediction or belief, not a warm invitation or desire.",
          },
          {
            text: "今度ぜひ遊びに来てください。",
            correct: true,
            explanation:
              "ぜひ pairs naturally with invitations, requests, and wishes (“by all means / I'd love for you to”).",
          },
        ],
      },
      {
        prompt:
          "Your friend is worried about tomorrow’s picnic weather, and you want to reassure them: “I’m sure it will be sunny tomorrow.”",
        options: [
          {
            text: "明日はきっと晴れますよ。",
            correct: true,
            explanation:
              "きっと expresses strong confidence or expectation about a future outcome.",
          },
          {
            text: "明日はぜひ晴れますよ。",
            correct: false,
            explanation:
              "ぜひ cannot be used for predictions about the weather.",
          },
        ],
      },
    ],
  },

  "notes-jp-nuance-soudesu": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You see someone carrying a wobbly tower of books and want to say “They look like they’re about to drop the books!”",
        options: [
          {
            text: "本を落とすそうです。",
            correct: false,
            explanation:
              "Plain form 落とす + そうです means hearsay (“I heard they will drop the books”).",
          },
          {
            text: "本を落としそうです。",
            correct: true,
            explanation:
              "Verb ます-stem (落とし) + そうです expresses an immediate visual impression.",
          },
        ],
      },
      {
        prompt:
          "A steaming bowl of ramen is placed in front of you and you want to say “This ramen looks delicious!”",
        options: [
          {
            text: "このラーメンはおいしそうです。",
            correct: true,
            explanation:
              "Dropping the final い (おいしそう) conveys your direct visual impression.",
          },
          {
            text: "このラーメンはおいしいそうです。",
            correct: false,
            explanation:
              "Keeping い (おいしいそう) reports hearsay from someone else.",
          },
        ],
      },
    ],
  },

  "notes-jp-transform-ikuratem": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Express “No matter how much I practice, I don’t get better” using いくら〜ても",
        sourceSentence: "練習します → 上手になりません。",
        placeholder: "いくら...",
        sampleAnswer: "いくら練習しても上手になりません。",
        requiredKeywords: ["いくら", "練習しても", "れんしゅうしても"],
        explanation:
          "Pair いくら with the て-form + も (練習しても) to mean “no matter how much I practice”.",
      },
      {
        cue: "Express “No matter how expensive it is, I want to buy it” using いくら〜ても",
        sourceSentence: "高いです → 買いたいです。",
        placeholder: "いくら...",
        sampleAnswer: "いくら高くても買いたいです。",
        requiredKeywords: ["いくら", "高くても", "たかくても"],
        explanation:
          "For い-adjectives, change い to くても (高い → 高くても) after いくら.",
      },
    ],
  },

  "notes-jp-nuance-agemasu": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to politely offer to show a visiting client the way to the station. Which phrasing is respectful?",
        options: [
          {
            text: "駅までの道をご案内しましょうか。",
            correct: true,
            explanation:
              "〜ましょうか (especially with humble ご案内) is polite and avoids implying superiority.",
          },
          {
            text: "駅までの道を教えてあげましょうか。",
            correct: false,
            explanation:
              "〜てあげます can sound patronizing when offering help to a client or superior.",
          },
        ],
      },
      {
        prompt:
          "You want to politely offer to make tea for your professor. Which sentence is appropriate?",
        options: [
          {
            text: "先生、お茶を入れてあげましょうか。",
            correct: false,
            explanation:
              "Avoid 〜てあげます with superiors because it highlights that you are doing them a favor.",
          },
          {
            text: "先生、お茶を入れましょうか。",
            correct: true,
            explanation:
              "A direct offer with 〜ましょうか sounds courteous and natural toward a teacher.",
          },
        ],
      },
    ],
  },

  "mnn31-cloze-volitional": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use the volitional form + と思っています (“thinking of buying a new computer”)",
        before: "来年、新しいパソコンを",
        baseVerb: "買う",
        after: "と思っています。",
        acceptedAnswers: ["買おう", "かおう"],
        answerDisplay: "買おう (かおう)",
        explanation:
          "Group I verbs ending in う change to おう for the volitional form (買う → 買おう).",
      },
      {
        cue: "Use the volitional form + と思っています (“thinking of resting quietly at home”)",
        before: "今週末は家でゆっくり",
        baseVerb: "休む",
        after: "と思っています。",
        acceptedAnswers: ["休もう", "やすもう"],
        answerDisplay: "休もう (やすもう)",
        explanation:
          "Group I む changes to もう for the volitional form (休む → 休もう).",
      },
    ],
  },

  "mnn29-nuance-shimau": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You accidentally left your umbrella on the train and feel regretful. Which sentence expresses that nuance?",
        options: [
          {
            text: "電車に傘を忘れておきました。",
            correct: false,
            explanation:
              "〜ておきます means doing something intentionally in advance, which does not fit an accident.",
          },
          {
            text: "電車に傘を忘れてしまいました。",
            correct: true,
            explanation:
              "〜てしまいました naturally conveys regret over an unintended mistake.",
          },
        ],
      },
      {
        prompt:
          "You finished all of your homework before dinner and feel relieved. Which sentence expresses total completion?",
        options: [
          {
            text: "晩ごはんの前に宿題を全部やってしまいました。",
            correct: true,
            explanation:
              "〜てしまいました here highlights finishing the entire task completely.",
          },
          {
            text: "晩ごはんの前に宿題を全部やっておきました。",
            correct: false,
            explanation:
              "〜ておきました emphasizes doing something in advance for a later purpose rather than total completion.",
          },
        ],
      },
    ],
  },

  "mnn28-transform-nagara": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into simultaneous actions (“jog while listening to music”)",
        sourceSentence: "音楽を聞きます。ジョギングをします。",
        placeholder: "音楽を...",
        sampleAnswer: "音楽を聞きながらジョギングをします。",
        requiredKeywords: ["聞きながら", "ききながら"],
        explanation:
          "Attach ながら to the ます-stem of the secondary action (聞きながら) and put the main action last.",
      },
      {
        cue: "Combine into simultaneous actions (“eat dinner while watching TV”)",
        sourceSentence: "テレビを見ます。晩ごはんを食べます。",
        placeholder: "テレビを...",
        sampleAnswer: "テレビを見ながら晩ごはんを食べます。",
        requiredKeywords: ["見ながら", "みながら"],
        explanation:
          "Use V-ます stem + ながら (見ながら) for the background action occurring at the same time.",
      },
    ],
  },

  "mnn28-vocab-shishi": {
    exerciseType: "produce",
    variants: [
      {
        cue: "This apartment is close to the station and the rent is cheap too, so I really like it.",
        patternHint: "Pattern: Plain form + し、Plain form + し、それに〜",
        placeholder: "このアパートは駅から近いし、家賃も安いし...",
        sampleAnswer: "このアパートは駅から近いし、家賃も安いし、気に入っています。",
        requiredKeywords: ["し"],
        explanation:
          "Stack plain forms with 〜し to list multiple appealing reasons leading to a conclusion.",
      },
      {
        cue: "Today it is raining and it is cold too, so let’s stay home.",
        patternHint: "Pattern: Plain form + し、Plain form + し、それに〜",
        placeholder: "今日は雨も降っているし、寒いし...",
        sampleAnswer: "今日は雨も降っているし、寒いし、家にいましょう。",
        requiredKeywords: ["し"],
        explanation:
          "Connect each reason in plain form with 〜し (降っているし、寒いし) before stating the suggestion.",
      },
    ],
  },

  "mnn23-nuance-to-tara": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Giving fixed street directions (“When you turn right at that corner, there is a post office”):",
        options: [
          {
            text: "あの角を右へ曲がると、入ってください。",
            correct: false,
            explanation:
              "Conditional 〜と cannot be followed by a request like 〜てください.",
          },
          {
            text: "あの角を右へ曲がると、郵便局があります。",
            correct: true,
            explanation:
              "〜と is ideal for fixed directions where the result is always true.",
          },
        ],
      },
      {
        prompt:
          "Stating a natural seasonal truth (“When spring comes, the cherry blossoms bloom”):",
        options: [
          {
            text: "春になると、桜が咲きます。",
            correct: true,
            explanation:
              "〜と expresses a natural, inevitable outcome that happens every time.",
          },
          {
            text: "春になると、お花見に行きましょう。",
            correct: false,
            explanation:
              "Do not pair 〜と with an invitation or volition like 〜ましょう (use たら instead).",
          },
        ],
      },
    ],
  },

  "mnn22-transform-modifier": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn into a noun-modifying clause (“the cake my mother made”)",
        sourceSentence: "母がケーキを作りました。それはとてもおいしかったです。",
        placeholder: "母が...",
        sampleAnswer: "母が作ったケーキはとてもおいしかったです。",
        requiredKeywords: ["作ったケーキ", "つくったケーキ"],
        explanation:
          "Put the verb in plain past (作った) directly before ケーキ and keep が on the clause subject (母が).",
      },
      {
        cue: "Turn into a noun-modifying clause (“the person wearing glasses over there”)",
        sourceSentence: "あそこでメガネをかけています。あの人はミラーさんです。",
        placeholder: "あそこで...",
        sampleAnswer: "あそこでメガネをかけている人はミラーさんです。",
        requiredKeywords: ["かけている人", "かけているひと"],
        explanation:
          "Convert かけています to plain form かけている and place it right before 人.",
      },
    ],
  },

  "mnn19-cloze-kotogaaru": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Express past life experience (“I have ridden a horse”)",
        before: "馬に",
        baseVerb: "乗る",
        after: "ことがあります。",
        acceptedAnswers: ["乗った", "のった"],
        answerDisplay: "乗った (のった)",
        explanation:
          "Use the た-form (乗る → 乗った) before ことがあります to state a past experience.",
      },
      {
        cue: "Ask about past life experience (“Have you ever been to Hokkaido?”)",
        before: "北海道へ",
        baseVerb: "行く",
        after: "ことがありますか。",
        acceptedAnswers: ["行った", "いった"],
        answerDisplay: "行った (いった)",
        explanation:
          "行く has an irregular た-form (行った) before ことがありますか.",
      },
    ],
  },

  "mnn17-cloze-nakereba": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Express obligation (“I must go to bed early tonight”)",
        before: "明日は早いので、今夜は早く",
        baseVerb: "寝る",
        after: "なりません。",
        acceptedAnswers: ["寝なければ", "ねなければ"],
        answerDisplay: "寝なければ (ねなければ)",
        explanation:
          "Group II 寝る → 寝ない, then drop い and add ければなりません (寝なければなりません).",
      },
      {
        cue: "Express obligation (“I must take this medicine after meals”)",
        before: "この薬は食後に",
        baseVerb: "飲む",
        after: "なりません。",
        acceptedAnswers: ["飲まなければ", "のまなければ"],
        answerDisplay: "飲まなければ (のまなければ)",
        explanation:
          "Group I 飲む → 飲まない, then drop い and add ければなりません (飲まなければなりません).",
      },
    ],
  },

  "mnn15-nuance-tehaikenai": {
    exerciseType: "nuance",
    variants: [
      {
        prompt: "Which sentence means “You must not smoke in this room”?",
        options: [
          {
            text: "この部屋でたばこを吸ってもいいです。",
            correct: false,
            explanation:
              "〜てもいいです grants permission (“you may smoke”), the opposite of prohibition.",
          },
          {
            text: "この部屋でたばこを吸ってはいけません。",
            correct: true,
            explanation:
              "〜てはいけません clearly states a rule or prohibition (“you must not”).",
          },
        ],
      },
      {
        prompt: "Which question politely asks “May I sit here?”",
        options: [
          {
            text: "ここに座ってもいいですか。",
            correct: true,
            explanation:
              "〜てもいいですか is the standard way to ask for permission.",
          },
          {
            text: "ここに座ってはいけませんか。",
            correct: false,
            explanation:
              "〜てはいけませんか asks “Am I not allowed to sit here?” rather than a neutral permission request.",
          },
        ],
      },
    ],
  },

  "mnn10-nuance-arimasu-imasu": {
    exerciseType: "nuance",
    variants: [
      {
        prompt: "“There is a convenience store next to the station.” Which existence verb is right?",
        options: [
          {
            text: "駅の隣にコンビニがいます。",
            correct: false,
            explanation:
              "います is reserved for animate beings (people and animals), not buildings.",
          },
          {
            text: "駅の隣にコンビニがあります。",
            correct: true,
            explanation:
              "あります is used for inanimate things, places, and buildings.",
          },
        ],
      },
      {
        prompt: "“There are two dogs in the park.” Which existence verb is right?",
        options: [
          {
            text: "公園に犬が二匹います。",
            correct: true,
            explanation:
              "います is used for living, animate beings such as dogs.",
          },
          {
            text: "公園に犬が二匹あります。",
            correct: false,
            explanation:
              "あります is only for inanimate objects and plants, never animals.",
          },
        ],
      },
    ],
  },

  "mnn6-nuance-particles": {
    exerciseType: "nuance",
    variants: [
      {
        prompt: "“I bought bread at the supermarket.” Which particle marks where the action took place?",
        options: [
          {
            text: "スーパーにパンを買いました。",
            correct: false,
            explanation:
              "に marks destinations or static locations of existence, not where you perform an action like buying.",
          },
          {
            text: "スーパーでパンを買いました。",
            correct: true,
            explanation:
              "で marks the location where an active event or action happens.",
          },
        ],
      },
      {
        prompt: "“I eat lunch at the cafeteria every day.” Which particle is right?",
        options: [
          {
            text: "毎日食堂で昼ごはんを食べます。",
            correct: true,
            explanation:
              "Because 食べる is an active action performed at a venue, mark 食堂 with で.",
          },
          {
            text: "毎日食堂に昼ごはんを食べます。",
            correct: false,
            explanation:
              "に cannot mark the venue of an active verb like 食べます.",
          },
        ],
      },
    ],
  },
};
