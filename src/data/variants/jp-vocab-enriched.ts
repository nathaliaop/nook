import type { ExerciseVariantsRegistry } from "@/lib/exercise-variants";

/**
 * Same-lesson vocabulary and kanji-enriched Transform & Produce variants
 * for MNN L26–L50 cards whose original prompts relied on basic N5 words.
 * Prepended as the first rotating variant so learners actively recall each
 * lesson's own vocabulary alongside its target grammar pattern.
 */
export const JP_VOCAB_ENRICHED_VARIANTS: ExerciseVariantsRegistry = {
  "mnn26-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Make the request much more polite using 〜ていただけませんか (“If you will be late, could you please contact me?”)",
        sourceSentence: "遅れるときは連絡してください。",
        placeholder: "遅れるときは連絡して…",
        sampleAnswer: "遅れるときは連絡していただけませんか。",
        requiredKeywords: ["連絡", "いただけませんか"],
        explanation: "Polite favor request: V-ていただけませんか paired with L26 遅れる and 連絡する.",
      },
    ],
  },
  "mnn27-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using the shorter potential form (L27 飼う)",
        sourceSentence: "このマンションで犬を飼うことができます。",
        placeholder: "このマンションで犬が…",
        sampleAnswer: "このマンションで犬が飼えます。",
        requiredKeywords: ["飼えます"],
        explanation: "Group 1 potential: 飼う → 飼えます, with が marking the object.",
      },
    ],
  },
  "mnn27-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "From this window, you can hear the birds’ voices, and you can also see the fireworks.",
        patternHint: "Pattern: [Place] から [N] が 聞こえます / 見えます",
        placeholder: "この窓から鳥の声が…",
        sampleAnswer: "この窓から鳥の声が聞こえるし、花火も見えます。",
        requiredKeywords: ["鳥", "声", "聞こえ", "花火", "見え"],
        explanation: "Natural perception verbs 聞こえる (audible) and 見える (visible) with L27 鳥・声・花火.",
      },
    ],
  },
  "mnn28-transform-nagara": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into simultaneous actions (“cook in the kitchen while enjoying the view”)",
        sourceSentence: "景色を見ます。台所で料理します。",
        placeholder: "景色を見ながら…",
        sampleAnswer: "景色を見ながら台所で料理します。",
        requiredKeywords: ["景色", "ながら", "台所"],
        explanation: "V1-ます stem + ながら + V2 (main action last), recycling L28 景色 and 台所.",
      },
    ],
  },
  "mnn28-vocab-shishi": {
    exerciseType: "produce",
    variants: [
      {
        cue: "This teacher is diligent and has a lot of experience too, so I attend every week.",
        patternHint: "Pattern: Plain form + し、Plain form + し、〜",
        placeholder: "この先生は熱心だし、…",
        sampleAnswer: "この先生は熱心だし、経験も多いし、毎週通っています。",
        requiredKeywords: ["熱心", "経験", "通って"],
        explanation: "Stacking reasons with 〜し、〜し using L28 熱心, 経験, and 通う.",
      },
    ],
  },
  "mnn29-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using 〜てしまいました to show accidental regret (L29 割れる / 汚れる)",
        sourceSentence: "大切な皿が割れました。",
        placeholder: "大切な皿が割れて…",
        sampleAnswer: "大切な皿が割れてしまいました。",
        requiredKeywords: ["割れて", "しまいました"],
        explanation: "V-てしまいます expresses accidental completion or regret with L29 intransitive 割れる.",
      },
    ],
  },
  "mnn29-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "My bag accidentally tore on the way home, and my shirt got dirty too.",
        patternHint: "Pattern: [N] が V-てしまいました",
        placeholder: "帰りにかばんが破れて…",
        sampleAnswer: "帰りにかばんが破れてしまって、シャツも汚れてしまいました。",
        requiredKeywords: ["破れて", "汚れて", "しまいました"],
        explanation: "Intransitive mishap verbs 破れる and 汚れる paired with 〜てしまいました.",
      },
    ],
  },
  "notes-jp-transform-teoku": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Say you will prepare for class in advance before tomorrow’s lesson (L30 予習する / 授業)",
        sourceSentence: "明日の授業の前に予習します。",
        placeholder: "明日の授業の前に予習して…",
        sampleAnswer: "明日の授業の前に予習しておきます。",
        requiredKeywords: ["授業", "予習して", "おきます"],
        explanation: "V-ておきます for advance preparation, recycling L30 授業 and 予習する.",
      },
    ],
  },
  "mnn31-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn this into an ongoing personal intention using Volitional form + と思っています (L31 展覧会 / 申し込む)",
        sourceSentence: "次の連休に展覧会へ申し込みます。",
        placeholder: "次の連休に展覧会へ申し込もうと…",
        sampleAnswer: "次の連休に展覧会へ申し込もうと思っています。",
        requiredKeywords: ["連休", "展覧会", "申し込もう", "思っています"],
        explanation: "Volitional + と思っています expresses a considered plan, using L31 連休, 展覧会, and 申し込む.",
      },
    ],
  },
  "mnn32-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Soften the prediction into an uncertain possibility (“It might get cloudy this afternoon”) using 〜かもしれません",
        sourceSentence: "午後は曇ります。",
        placeholder: "午後は曇る…",
        sampleAnswer: "午後は曇るかもしれません。",
        requiredKeywords: ["曇る", "かもしれません"],
        explanation: "Plain form + かもしれません expresses uncertainty, recycling L32 曇る.",
      },
    ],
  },
  "mnn34-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into one sentence using V-ないで (“assembled the shelf without looking at the instruction manual”)",
        sourceSentence: "説明書を見ません。棚を組み立てました。",
        placeholder: "説明書を見ないで、…",
        sampleAnswer: "説明書を見ないで、棚を組み立てました。",
        requiredKeywords: ["説明書", "ないで", "組み立てました"],
        explanation: "V1-ないで + V2 (“do V2 without doing V1”) using L34 説明書 and 組み立てる.",
      },
    ],
  },
  "mnn35-transform-bahodo": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Express “The more you walk around this port town, the more the scenery changes” using 〜ば〜ほど",
        sourceSentence: "この港の町を歩きます。景色が変わります。",
        placeholder: "この港の町は歩けば…",
        sampleAnswer: "この港の町は歩けば歩くほど景色が変わります。",
        requiredKeywords: ["港", "歩けば", "ほど", "変わります"],
        explanation: "V-ば + V-dict + ほど expresses proportional change, weaving in L35 港 and 変わる.",
      },
    ],
  },
  "mnn35-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using 〜ば〜ほど (“The more flowers bloom in the neighborhood, the livelier it gets”)",
        sourceSentence: "近所に花がたくさん咲きます。もっとにぎやかになります。",
        placeholder: "近所に花が咲けば…",
        sampleAnswer: "近所に花が咲けば咲くほどにぎやかになります。",
        requiredKeywords: ["近所", "咲けば", "ほど"],
        explanation: "V-ば + V-dict + ほど with L35 近所 and 咲く.",
      },
    ],
  },
  "mnn35-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "If you go up to the rooftop, you can see the island over there.",
        patternHint: "Pattern: [V]-ば、[result]",
        placeholder: "屋上へ上がれば、…",
        sampleAnswer: "屋上へ上がれば、向こうの島が見えます。",
        requiredKeywords: ["屋上", "ば", "島"],
        explanation: "Conditional 〜ば paired with L35 屋上, 向こう, and 島.",
      },
    ],
  },
  "mnn36-produce-youni": {
    exerciseType: "produce",
    variants: [
      {
        cue: "So I can save money every month, I try to cook at home without fail.",
        patternHint: "Pattern: [V-dict] ように、毎月 [V-dict] ようにしています。",
        placeholder: "毎月貯金できるように、…",
        sampleAnswer: "毎月貯金できるように、必ず家で料理するようにしています。",
        requiredKeywords: ["毎月", "貯金", "ように", "必ず"],
        explanation: "Goal 〜ように + habit 〜ようにしています using L36 毎月, 貯金する, and 必ず.",
      },
    ],
  },
  "mnn36-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into one sentence using 〜ように (“Practice every week so you get used to kendo”)",
        sourceSentence: "剣道に慣れます。毎週練習してください。",
        placeholder: "剣道に慣れるように、…",
        sampleAnswer: "剣道に慣れるように、毎週練習してください。",
        requiredKeywords: ["剣道", "慣れる", "ように", "毎週"],
        explanation: "Non-volitional goal + ように with L36 剣道, 慣れる, and 毎週.",
      },
    ],
  },
  "mnn36-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I make an effort to save money every month so I can travel next year.",
        patternHint: "Pattern: [V-dict] ようにしています",
        placeholder: "来年旅行するために、毎月…",
        sampleAnswer: "来年旅行できるように、毎月貯金するようにしています。",
        requiredKeywords: ["毎月", "貯金", "ようにしています"],
        explanation: "Ongoing habit 〜ようにしています with L36 毎月 and 貯金する.",
      },
    ],
  },
  "mnn37-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "My work was praised by the teacher, and I was also formally invited to the ceremony.",
        patternHint: "Pattern: [Person] に V-られました",
        placeholder: "先生に仕事を褒められて、…",
        sampleAnswer: "先生に仕事を褒められて、式にも招待されました。",
        requiredKeywords: ["褒められ", "招待され"],
        explanation: "Direct passive 〜られる with L37 褒める and 招待する.",
      },
    ],
  },
  "mnn38-transform-cleft": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Spotlight “last Friday” using 〜のは N です (L38 退院する)",
        sourceSentence: "祖父は先週の金曜日に退院しました。",
        placeholder: "祖父が退院したのは…",
        sampleAnswer: "祖父が退院したのは先週の金曜日です。",
        requiredKeywords: ["退院した", "のは", "金曜日"],
        explanation: "Cleft focus 〜のは N です highlighting the discharge date with L38 退院する.",
      },
    ],
  },
  "mnn38-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite as a cleft sentence emphasizing 花を育てること / 庭 (L38 育てる)",
        sourceSentence: "わたしは庭で野菜を育てています。",
        placeholder: "わたしが野菜を育てているのは…",
        sampleAnswer: "わたしが野菜を育てているのは庭です。",
        requiredKeywords: ["育てている", "のは", "庭"],
        explanation: "Cleft sentence 〜のは [Place] です using L38 育てる.",
      },
    ],
  },
  "mnn38-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I like growing herbs on the balcony, because it feels refreshing.",
        patternHint: "Pattern: [V-dict] のが好きです",
        placeholder: "ベランダでハーブを育てるのが…",
        sampleAnswer: "気持ちがいいので、ベランダでハーブを育てるのが好きです。",
        requiredKeywords: ["育て", "のが好き", "気持ちがいい"],
        explanation: "Nominalized verb 〜のが好きです with L38 育てる and 気持ちがいい.",
      },
    ],
  },
  "mnn39-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Because the rules are complicated, I felt relieved when she answered politely.",
        patternHint: "Pattern: [Adj/Plain] ので、〜",
        placeholder: "ルールが複雑なので、…",
        sampleAnswer: "ルールが複雑なので、彼女が丁寧に答えてくれて安心しました。",
        requiredKeywords: ["複雑", "ので", "答え", "安心"],
        explanation: "Soft reason 〜ので paired with L39 複雑な, 答える, and 安心する.",
      },
    ],
  },
  "mnn40-produce-temimasu": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I’ll try confirming whether the departure time fits everyone’s schedule.",
        patternHint: "Pattern: [V-て] みます",
        placeholder: "出発時間が合うかどうか…",
        sampleAnswer: "出発時間がみんなに合うかどうか、確かめてみます。",
        requiredKeywords: ["出発", "合う", "確かめてみます"],
        explanation: "V-てみます (“try doing”) paired with L40 出発する, 合う, and 確かめる.",
      },
    ],
  },
  "mnn41-transform-polite-favor": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Upgrade to polite respectful Japanese (先生が as subject, L41 発音 / 文法)",
        sourceSentence: "先生が丁寧な発音と文法を教えてくれました。",
        placeholder: "先生が丁寧な発音と文法を教えて…",
        sampleAnswer: "先生が丁寧な発音と文法を教えてくださいました。",
        requiredKeywords: ["発音", "文法", "くださいました"],
        explanation: "Respectful くださる replaces くれる when a superior gives a favor, with L41 発音 and 文法.",
      },
    ],
  },
  "mnn41-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Upgrade to respectful polite Japanese (replace くれました with くださいました, L41 情報)",
        sourceSentence: "部長が大切な情報を送ってくれました。",
        placeholder: "部長が大切な情報を送って…",
        sampleAnswer: "部長が大切な情報を送ってくださいました。",
        requiredKeywords: ["情報", "くださいました"],
        explanation: "Respectful 〜てくださいました with L41 情報.",
      },
    ],
  },
  "mnn41-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "My professor kindly checked my grammar and pronunciation for me (polite).",
        patternHint: "Pattern: [Superior] に 〜ていただきました ／ [Superior] が 〜てくださいました",
        placeholder: "先生に文法と発音を…",
        sampleAnswer: "先生に文法と発音を直していただきました。",
        requiredKeywords: ["文法", "発音", "いただきました"],
        explanation: "Humble 〜ていただきました with L41 文法 and 発音.",
      },
    ],
  },
  "mnn42-produce-purpose": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I study law every day in order to become a lawyer.",
        patternHint: "Pattern: [V-dict / N の] ために、[Action]",
        placeholder: "弁護士になるために、…",
        sampleAnswer: "弁護士になるために、毎日法律を勉強しています。",
        requiredKeywords: ["弁護士", "ために"],
        explanation: "Purpose clause 〜ために with L42 弁護士.",
      },
    ],
  },
  "mnn42-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "This app is convenient for calculating expenses and learning about Japanese culture.",
        patternHint: "Pattern: [Tool] は [V-dict] のに便利です",
        placeholder: "このアプリは費用を計算するのに…",
        sampleAnswer: "このアプリは費用を計算したり、日本の文化を学んだりするのに便利です。",
        requiredKeywords: ["計算", "文化", "のに便利"],
        explanation: "Purpose evaluation 〜のに便利です with L42 計算する and 文化.",
      },
    ],
  },
  "mnn43-transform-tekuru": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Say you’ll briefly step out to check whether the stove fire is off and come right back using 〜てきます",
        sourceSentence: "ちょっと台所で火を消したかどうか見て、ここへ戻ります。",
        placeholder: "ちょっと台所で火を…",
        sampleAnswer: "ちょっと台所で火を見てきます。",
        requiredKeywords: ["火", "見てきます"],
        explanation: "V-てきます (“go do something and come right back”) using L43 火.",
      },
    ],
  },
  "mnn43-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using 〜てきます to mean “I’ll go check why the temperature dropped and come right back” (L43 下がる)",
        sourceSentence: "温度が下がった理由をちょっと調べて、ここへ戻ります。",
        placeholder: "温度が下がった理由をちょっと調べて…",
        sampleAnswer: "温度が下がった理由をちょっと調べてきます。",
        requiredKeywords: ["下がった", "調べてきます"],
        explanation: "V-てきます with L43 下がる.",
      },
    ],
  },
  "mnn44-transform-sugimasu": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into “This coffee is too strong to drink” using 〜すぎます (L44 濃い)",
        sourceSentence: "このコーヒーはとても濃いですから、飲めません。",
        placeholder: "このコーヒーは濃すぎて、…",
        sampleAnswer: "このコーヒーは濃すぎて、飲めません。",
        requiredKeywords: ["濃すぎて"],
        explanation: "い-adj stem + すぎます (濃い → 濃すぎます) using L44 濃い.",
      },
    ],
  },
  "mnn44-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using 〜すぎます (“This soup is too weak/bland, so let’s adjust the flavor”, L44 薄い / 調節する)",
        sourceSentence: "このスープはとても薄いですから、味を調節しましょう。",
        placeholder: "このスープは薄すぎますから、…",
        sampleAnswer: "このスープは薄すぎますから、味を調節しましょう。",
        requiredKeywords: ["薄すぎ", "調節"],
        explanation: "い-adj stem + すぎます with L44 薄い and 調節する.",
      },
    ],
  },
  "mnn44-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "This shirt dries easily, and the wet stairs are easy to slip on.",
        patternHint: "Pattern: [V-ます stem] + やすいです",
        placeholder: "このシャツは乾きやすいし、…",
        sampleAnswer: "このシャツは乾きやすいですが、ぬれた階段は滑りやすいです。",
        requiredKeywords: ["乾きやすい", "滑りやすい"],
        explanation: "V-ます stem + やすいです with L44 乾く and 滑る.",
      },
    ],
  },
  "mnn45-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into one sentence using 〜のに (“Even though I was looking forward to the concert, it was canceled”, L45 中止 / 楽しみにしています)",
        sourceSentence: "コンサートを楽しみにしていました。でも、中止になりました。",
        placeholder: "コンサートを楽しみにしていたのに、…",
        sampleAnswer: "コンサートを楽しみにしていたのに、中止になりました。",
        requiredKeywords: ["楽しみにしていたのに", "中止"],
        explanation: "Plain form + のに expresses disappointment/contrast with L45 楽しみにしています and 中止.",
      },
    ],
  },
  "mnn45-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "If you lose the warranty or receipt, please tell the staff attendant.",
        patternHint: "Pattern: [Plain] 場合は、〜",
        placeholder: "保証書や領収書をなくした場合は、…",
        sampleAnswer: "保証書や領収書をなくした場合は、係員に伝えてください。",
        requiredKeywords: ["保証書", "領収書", "場合は", "係員"],
        explanation: "Conditional 〜場合は with L45 保証書, 領収書, and 係員.",
      },
    ],
  },
  "mnn46-transform-hazu": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Express logical expectation (“I was at home, so the home delivery should have arrived”, L46 留守 / 宅配便)",
        sourceSentence: "留守じゃありませんでした。宅配便はもう届きました。",
        placeholder: "留守じゃなかったので、宅配便は…",
        sampleAnswer: "留守じゃなかったので、宅配便はもう届いたはずです。",
        requiredKeywords: ["留守", "宅配便", "はずです"],
        explanation: "Plain form + はずです for logical expectation using L46 留守 and 宅配便.",
      },
    ],
  },
  "mnn47-transform-hearsay": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn this news into a hearsay report starting with 「ニュースによると、」 (L47 人口 / 長生きする)",
        sourceSentence: "医学が進んで、長生きする人が増えています。",
        placeholder: "ニュースによると、医学が進んで…",
        sampleAnswer: "ニュースによると、医学が進んで長生きする人が増えているそうです。",
        requiredKeywords: ["ニュースによると", "医学", "長生き", "そうです"],
        explanation: "Hearsay 〜によると、Plain + そうです using L47 医学 and 長生きする.",
      },
    ],
  },
  "mnn47-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "According to the article, many people agree with the new science experiment.",
        patternHint: "Pattern: [Source] によると、[Plain] そうです",
        placeholder: "記事によると、新しい科学の実験に…",
        sampleAnswer: "記事によると、新しい科学の実験に賛成する人が多いそうです。",
        requiredKeywords: ["によると", "科学", "実験", "賛成", "そうです"],
        explanation: "Hearsay 〜によると〜そうです recycling L47 科学, 実験, and 賛成.",
      },
    ],
  },
  "mnn48-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite as a polite permission request using 〜させていただけませんか (“May I deliver the documents to the sales department?”, L48 届ける / 営業)",
        sourceSentence: "営業部に資料を届けてもいいですか。",
        placeholder: "営業部に資料を届けさせて…",
        sampleAnswer: "営業部に資料を届けさせていただけませんか。",
        requiredKeywords: ["営業", "届けさせていただけませんか"],
        explanation: "Causative + ていただけませんか for formal permission using L48 営業 and 届ける.",
      },
    ],
  },
  "mnn49-transform-oninaru": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Elevate to お + V-ます stem + になりました (“The director spent the weekend at a Japanese-style inn”, L49 旅館 / 過ごす)",
        sourceSentence: "社長は週末を旅館で過ごしました。",
        placeholder: "社長は週末を旅館で…",
        sampleAnswer: "社長は週末を旅館でお過ごしになりました。",
        requiredKeywords: ["旅館", "お過ごしになりました"],
        explanation: "Respectful お + V-ます stem + になる with L49 旅館 and 過ごす.",
      },
    ],
  },
  "mnn49-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using respectful keigo (“Did you see the bus stop map, Mr. Tanaka?”, L49 ご覧になる / バス停)",
        sourceSentence: "田中様はバス停の地図を見ましたか。",
        placeholder: "田中様はバス停の地図を…",
        sampleAnswer: "田中様はバス停の地図をご覧になりましたか。",
        requiredKeywords: ["バス停", "ご覧になりました"],
        explanation: "Special respectful verb ご覧になる (for 見る) with L49 バス停 and 〜様.",
      },
    ],
  },
  "mnn49-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Do you know where the Japanese-style inn is, Professor? (respectful)",
        patternHint: "Pattern: ご存じですか ／ ご覧になる ／ 召し上がる",
        placeholder: "先生、その旅館がどこにあるか…",
        sampleAnswer: "先生、その旅館がどこにあるかご存じですか。",
        requiredKeywords: ["旅館", "ご存じですか"],
        explanation: "Respectful ご存じです (for 知っています) paired with L49 旅館.",
      },
    ],
  },
  "mnn50-produce-keigo-email": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I looked over the documents, and I will visit your office the week after next (humble).",
        patternHint: "Pattern: 拝見いたしました ／ 伺います",
        placeholder: "資料を拝見いたしました。さ来週…",
        sampleAnswer: "資料を拝見いたしました。さ来週、そちらへ伺います。",
        requiredKeywords: ["拝見", "さ来週", "伺います"],
        explanation: "Humble 拝見する (see/read) and 伺う (visit) with L50 さ来週.",
      },
    ],
  },
  "mnn50-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite using humble 謙譲語 (“I am looking forward to meeting you the month after next”, L50 お目にかかる / さ来月)",
        sourceSentence: "さ来月、あなたに会えるのを楽しみにしています。",
        placeholder: "さ来月、お目にかかれるのを…",
        sampleAnswer: "さ来月、お目にかかれるのを楽しみにしております。",
        requiredKeywords: ["さ来月", "お目にかかれ"],
        explanation: "Humble お目にかかる (for 会う) and ております with L50 さ来月.",
      },
    ],
  },
};
