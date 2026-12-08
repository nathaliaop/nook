import type { StudyItem } from "@/types/nook";

/**
 * Curated reverse-chronological backlog trickle items covering earlier completed lessons:
 * - Minna no Nihongo I & II (L1–L31)
 * - Basic Kanji Book Vol. 1 (L1–L15)
 * - Défi 2 & Défi 3 U1–U3
 *
 * On first-sight Right, each Maintenance trickle item jumps 30+ days out automatically.
 */
export const EARLIER_LESSONS_STUDY_ITEMS: StudyItem[] = [
  // ==================== MNN II Earlier (L26–L31) ====================
  {
    id: "mnn31-cloze-volitional",
    unitId: "mnn-31",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN II L31",
    payload: {
      cue: "Use the volitional form + と思っています (“thinking of taking a trip”)",
      before: "来月、京都へ旅行に",
      baseVerb: "行く",
      after: "と思っています。",
      acceptedAnswers: ["行こう", "いこう"],
      answerDisplay: "行こう (いこう)",
      explanation: "Group I u-row changes to o-row + う (行く → 行こう) for volitional.",
      askHint: "〜ようと思っています = ongoing intention, 〜つもりです = firmer plan, 〜予定です = scheduled plan.",
    },
  },
  {
    id: "mnn29-nuance-shimau",
    unitId: "mnn-29",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN II L29",
    payload: {
      prompt: "You finished reading a whole novel earlier than expected and feel satisfied. Which sentence expresses “completed completely”?",
      options: [
        {
          text: "その小説はもう全部読んでしまいました。",
          correct: true,
          explanation: "〜てしまいます expresses either total completion OR accidental regret depending on context.",
        },
        {
          text: "その小説はもう全部読んでおきました。",
          correct: false,
          explanation: "〜ておきます focuses on doing something in advance as preparation.",
        },
      ],
      askHint: "Two meanings of 〜てしまいます: (1) finished completely, (2) oops / regretfully ended up doing.",
    },
  },
  {
    id: "mnn28-transform-nagara",
    unitId: "mnn-28",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN II L28",
    payload: {
      cue: "Combine into simultaneous actions (“drink coffee while reading the news”)",
      sourceSentence: "ニュースを読みます。コーヒーを飲みます。",
      placeholder: "ニュースを...",
      sampleAnswer: "ニュースを読みながらコーヒーを飲みます。",
      requiredKeywords: ["読みながら", "よみながら"],
      explanation: "Attach ながら to the ます-stem of the secondary background action. The main action comes last.",
      askHint: "Pattern: [background Vます-stem] + ながら + [main action].",
    },
  },
  {
    id: "mnn28-vocab-shishi",
    unitId: "mnn-28",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN II L28",
    payload: {
      cue: "This café is quiet and the coffee is delicious too, so I come here often.",
      patternHint: "Pattern: Plain form + し、Plain form + し、それに〜",
      placeholder: "このカフェは静かだし、コーヒーもおいしいし...",
      sampleAnswer: "このカフェは静かだし、コーヒーもおいしいし、よく来ます。",
      requiredKeywords: ["し"],
      explanation: "〜し stacks multiple natural reasons toward a conclusion (remember だ before し for な-adjectives/nouns).",
      askHint: "静かだ → 静かだし, おいしい → おいしいし, 近い → 近いし.",
    },
  },

  // ==================== MNN I Core Checkpoints (L1–L25) ====================
  {
    id: "mnn23-nuance-to-tara",
    unitId: "mnn-23",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L23",
    payload: {
      prompt: "Describing an automatic machine behavior (“When you press this button, change comes out”):",
      options: [
        {
          text: "このボタンを押すと、お釣りが出ます。",
          correct: true,
          explanation: "〜と expresses a 100% automatic, inevitable result (machines, directions, seasons).",
        },
        {
          text: "このボタンを押すと、買ってください。",
          correct: false,
          explanation: "〜と cannot be followed by commands, requests, or personal volition.",
        },
      ],
      askHint: "Never put 〜ください / 〜ましょう / 〜たい right after conditional と. Use たら instead.",
    },
  },
  {
    id: "mnn22-transform-modifier",
    unitId: "mnn-22",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L22",
    payload: {
      cue: "Turn into a noun-modifying clause (“the book I bought yesterday”)",
      sourceSentence: "きのう本を買いました。それはとても面白いです。",
      placeholder: "きのう...",
      sampleAnswer: "きのう買った本はとても面白いです。",
      requiredKeywords: ["買った本", "かったほん"],
      explanation: "Put the modifying clause in plain form directly before the noun (no の in between).",
      askHint: "Inside a modifying clause, the subject takes が instead of は: 私が作ったケーキ.",
    },
  },
  {
    id: "mnn19-cloze-kotogaaru",
    unitId: "mnn-19",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L19",
    payload: {
      cue: "Express past life experience (“I have climbed Mt. Fuji”)",
      before: "富士山に",
      baseVerb: "登る",
      after: "ことがあります。",
      acceptedAnswers: ["登った", "のぼった"],
      answerDisplay: "登った (のぼった)",
      explanation: "た-form + ことがあります expresses having experienced something at least once.",
      askHint: "Compare: Dictionary form + ことがあります = “sometimes happens”.",
    },
  },
  {
    id: "mnn17-cloze-nakereba",
    unitId: "mnn-17",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L17",
    payload: {
      cue: "Express obligation (“I must return the book by Friday”)",
      before: "金曜日までに本を",
      baseVerb: "返す",
      after: "なりません。",
      acceptedAnswers: ["返さなければ", "かえさなければ"],
      answerDisplay: "返さなければ (かえさなければ)",
      explanation: "Drop い from ない-form (返さない → 返さな) and add ければなりません.",
      askHint: "Don’t need to = 〜なくてもいいです (返さなくてもいいです).",
    },
  },
  {
    id: "mnn15-nuance-tehaikenai",
    unitId: "mnn-15",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L15",
    payload: {
      prompt: "Which sentence means “You may take photos here”?",
      options: [
        {
          text: "ここで写真を撮ってもいいです。",
          correct: true,
          explanation: "〜てもいいです grants permission (“it is okay even if you...”).",
        },
        {
          text: "ここで写真を撮ってはいけません。",
          correct: false,
          explanation: "〜てはいけません states prohibition (“you must not...”).",
        },
      ],
      askHint: "Permission = 〜てもいいです, Prohibition = 〜てはいけません.",
    },
  },
  {
    id: "mnn10-nuance-arimasu-imasu",
    unitId: "mnn-10",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L10",
    payload: {
      prompt: "“There is a cat under the table.” Which existence verb is right?",
      options: [
        {
          text: "テーブルの下に猫がいます。",
          correct: true,
          explanation: "います is for living/animate beings (people, animals).",
        },
        {
          text: "テーブルの下に猫があります。",
          correct: false,
          explanation: "あります is for inanimate objects, plants, and events.",
        },
      ],
      askHint: "Location of static existence always takes に (テーブルの下に).",
    },
  },
  {
    id: "mnn6-nuance-particles",
    unitId: "mnn-6",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L6 and L10",
    payload: {
      prompt: "“I study Japanese at the library.” Which location particle marks an active action?",
      options: [
        {
          text: "図書館で日本語を勉強します。",
          correct: true,
          explanation: "で marks the place where an action takes place.",
        },
        {
          text: "図書館に日本語を勉強します。",
          correct: false,
          explanation: "に is for static existence (あります・います) or destinations (行きます), not action venues.",
        },
      ],
      askHint: "Quick rule: Action happens at X → Xで, Exists at / goes to X → Xに.",
    },
  },

  // ==================== Basic Kanji Book Vol. 1 Earlier (L1–L14) ====================
  {
    id: "bkb13-vocab-kisetsu",
    unitId: "bkb-13",
    language: "JP",
    exerciseType: "kanji_read",
    isQuickEligible: true,
    sourceRef: "BKB Vol.1 L13",
    payload: {
      word: "涼しい・暖かい",
      reading: "すずしい / あたたかい",
      kanjiRuby: "涼[すず]しい・暖[あたた]かい",
      meaning: "cool (refreshing) / warm",
      contextSentence: "秋になると、夕方から涼しくなります。",
      exampleSentence: "春は暖かくて過ごしやすいです。",
      exampleEnglish: "Spring is warm and pleasant to spend time in.",
      askHint: "Weather temperature quartet: 暑い (hot), 暖かい (warm), 涼しい (cool), 寒い (cold).",
    },
  },
  {
    id: "bkb10-kanji-yomu",
    unitId: "bkb-10",
    language: "JP",
    exerciseType: "kanji_read",
    isQuickEligible: true,
    sourceRef: "BKB Vol.1 L10",
    payload: {
      word: "読書",
      reading: "どくしょ",
      kanjiRuby: "読[どく]書[しょ]",
      meaning: "reading (books)",
      contextSentence: "休みの日は家で読書をするのが楽しみです。",
      exampleSentence: "毎晩寝る前に三十分読書します。",
      exampleEnglish: "I read for thirty minutes every night before bed.",
      askHint: "On’yomi compound of 読 (どく, read) + 書 (しょ, book/write).",
    },
  },

  // ==================== Défi 3 Earlier (U1–U3) ====================
  {
    id: "defi32-cloze-savoir-subj",
    unitId: "defi-3-2",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U2",
    payload: {
      cue: "Conjugate irregular verb savoir in the subjonctif présent",
      before: "Il faut que vous",
      baseVerb: "savoir",
      after: "respecter les traditions locales.",
      acceptedAnswers: ["sachiez"],
      answerDisplay: "sachiez",
      explanation: "savoir uses the irregular subjunctive stem sach- → que vous sachiez.",
      askHint: "Key irregular subjunctive stems: fass- (faire), puiss- (pouvoir), sach- (savoir), aill- (aller).",
    },
  },
  {
    id: "defi31-nuance-imp-pc",
    unitId: "defi-3-1",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U1",
    payload: {
      prompt: "Choose the sentence that cleanly contrasts a background habit with a sudden event:",
      options: [
        {
          text: "Je lisais tranquillement quand le téléphone a sonné.",
          correct: true,
          explanation: "Imparfait (lisais) sets the ongoing scene. Passé composé (a sonné) interrupts it.",
        },
        {
          text: "J’ai lu tranquillement quand le téléphone sonnait.",
          correct: false,
          explanation: "Here the tenses are inverted: the background action needs the imparfait.",
        },
      ],
      askHint: "Défi 3 U1 core skill: imparfait = décor/habitude, passé composé = événement ponctuel.",
    },
  },

  // ==================== Défi 2 (A2) Backlog Trickle ====================
  {
    id: "defi28-cloze-y-en",
    unitId: "defi-2-8",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 2 U8",
    payload: {
      cue: "Replace “de la piscine” with the right pronoun (y / en)",
      before: ", Tu viens de la piscine ?, Oui, j’",
      baseVerb: "",
      after: "viens tout juste.",
      acceptedAnswers: ["en"],
      answerDisplay: "en",
      explanation: "en replaces de + place/thing (venir de la piscine → j’en viens).",
      askHint: "Use y for à/dans/en + place (J’y vais). Use en for de + place or quantity (J’en viens).",
    },
  },
  {
    id: "defi27-transform-neque",
    unitId: "defi-2-7",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 2 U7",
    payload: {
      cue: "Rewrite “only” using the restriction structure ne ... que",
      sourceSentence: "Je lis seulement deux chapitres avant de dormir.",
      placeholder: "Je ne lis...",
      sampleAnswer: "Je ne lis que deux chapitres avant de dormir.",
      requiredKeywords: ["ne lis que", "n’ai lu que"],
      explanation: "Place ne before the verb and que directly before the restricted element.",
      askHint: "ne ... que is a restriction (“only”), not a negation. It sounds more natural than seulement.",
    },
  },
  {
    id: "defi25-cloze-relatifs",
    unitId: "defi-2-5",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 2 U5",
    payload: {
      cue: "Choose qui / que / où for a direct object",
      before: "Le restaurant",
      baseVerb: "",
      after: "nous cherchions était fermé.",
      acceptedAnswers: ["que"],
      answerDisplay: "que",
      explanation: "nous cherchions [le restaurant] → direct object, so use que.",
      askHint: "qui = subject (followed by verb), que = object (followed by subject + verb), où = place/time.",
    },
  },
  {
    id: "defi22-nuance-cod-coi",
    unitId: "defi-2-2",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 2 U2",
    payload: {
      prompt: "Replace “à mes parents” in “Je téléphone à mes parents chaque dimanche”:",
      options: [
        {
          text: "Je leur téléphone chaque dimanche.",
          correct: true,
          explanation: "téléphoner À quelqu’un takes an indirect object pronoun (lui / leur).",
        },
        {
          text: "Je les téléphone chaque dimanche.",
          correct: false,
          explanation: "les is a direct object (COD), whereas téléphoner requires à.",
        },
      ],
      askHint: "téléphoner à, parler à, écrire à, répondre à → always COI (lui / leur).",
    },
  },
];
