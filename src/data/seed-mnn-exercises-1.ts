import type { ReadingPayload, StudyItem } from "@/types/nook";
import { extractKanjiList, parseRubySegments } from "./seed-helpers";

const READING_INSTRUCTION =
  "Read for comprehension — tap any underlined word to peek its reading.";

function buildReadingPayload(
  annotated: string,
  translation: string,
  askHint: string
): ReadingPayload {
  return {
    instruction: READING_INSTRUCTION,
    segments: parseRubySegments(annotated),
    translation,
    unlockedKanji: extractKanjiList(annotated),
    askHint,
  };
}

/**
 * Curated Minna no Nihongo I (L1–L17) multi-format exercises:
 * Listening, Reading, Speaking, Nuance, Cloze, Transform, and Produce.
 */
export const MNN_EXERCISES_1: StudyItem[] = [
  // ==================== MNN I Lesson 1 ====================
  {
    id: "mnn01-listen-1",
    unitId: "mnn-1",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L1 · Listening",
    payload: {
      askHint:
        "Listen for N1 は N2 です / じゃありません (identity) and N1 の N2 (company or school affiliation).",
      variants: [
        {
          audioText:
            "はじめまして。わたしはマイク・ミラーです。IMCの社員です。どうぞよろしく。",
          question: "Who is the speaker?",
          correctAnswer: "Mike Miller, an employee at IMC",
          distractors: [
            "Mike Miller, a student at IMC University",
            "An IMC manager introducing Mike Miller",
            "A former IMC employee who works at a bank",
          ],
          transcript:
            "はじめまして。わたしはマイク・ミラーです。IMCの社員です。どうぞよろしく。",
          english:
            "Nice to meet you. I am Mike Miller. I am an IMC employee. Pleased to meet you.",
          note: "N1 の N2 — links a company or school to a person (IMCの社員)",
        },
        {
          audioText:
            "山田さんは銀行員ですか。いいえ、銀行員じゃありません。さくら大学の教師です。",
          question: "What is Yamada’s occupation?",
          correctAnswer: "A teacher at Sakura University",
          distractors: [
            "A bank employee at Sakura Bank",
            "A student at Sakura University",
            "Both a bank employee and a university teacher",
          ],
          transcript:
            "山田さんは銀行員ですか。いいえ、銀行員じゃありません。さくら大学の教師です。",
          english:
            "Is Yamada a bank employee? No, he is not a bank employee. He is a teacher at Sakura University.",
          note: "N じゃありません — polite negative of です",
        },
      ],
    },
  },
  {
    id: "mnn01-reading-1",
    unitId: "mnn-1",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L1 · Reading",
    payload: buildReadingPayload(
      "ワットさんはイギリス人[じん]の先生[せんせい]です。イーさんも富士大学[ふじだいがく]の先生[せんせい]です。",
      "Mr. Watt is a British teacher. Ms. Lee is also a teacher at Fuji University.",
      "Notice how も replaces は to mean 'also', and の links a school or nationality to a noun."
    ),
  },
  {
    id: "mnn01-speak-1",
    unitId: "mnn-1",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L1 · Speaking",
    payload: {
      cue: "Say aloud: Mention that Mr. Miller is also an employee of IMC.",
      targetText: "ミラーさんもIMCの社員です",
      readingHint: "みらーさんも IMCの しゃいんです",
      englishGloss: "Mr. Miller is also an IMC employee.",
      acceptedKeywords: ["ミラー", "も", "社員", "しゃいん", "です"],
      askHint: "Use も directly in place of は (never はも).",
    },
  },
  {
    id: "mnn01-nuance-1",
    unitId: "mnn-1",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L1 · Nuance",
    payload: {
      prompt:
        "You just said you are a student, and now you want to add that Tanaka is also a student. Which sentence is natural?",
      options: [
        {
          text: "田中さんも学生です。",
          correct: true,
          explanation: "も completely replaces は when the same predicate applies to another subject.",
        },
        {
          text: "田中さんはも学生です。",
          correct: false,
          explanation: "は and も cannot be stacked together; も takes the place of は.",
        },
        {
          text: "田中さんの学生です。",
          correct: false,
          explanation: "の shows belonging, so this means 'Tanaka’s student' rather than 'Tanaka is also a student.'",
        },
      ],
      askHint: "Topic particle は is always replaced—never joined—by も.",
    },
  },
  {
    id: "mnn01-cloze-1",
    unitId: "mnn-1",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L1 · Cloze",
    payload: {
      cue: "Complete the polite negative copula (“I am not a doctor”)",
      before: "わたしは医者",
      baseVerb: "です (negative)",
      after: "。",
      acceptedAnswers: ["じゃありません", "ではありません"],
      answerDisplay: "じゃありません / ではありません",
      explanation: "The polite negative of です is じゃありません (or more formal ではありません).",
      askHint: "In everyday speech じゃありません is standard; ではありません is more formal.",
    },
  },
  {
    id: "mnn01-transform-1",
    unitId: "mnn-1",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L1 · Transform",
    payload: {
      cue: "Turn this statement into a polite yes/no question.",
      sourceSentence: "サントスさんは会社員です。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "サントスさんは会社員ですか。",
      requiredKeywords: ["ですか"],
      explanation: "Simply add か to the end of a です sentence—word order does not change.",
      askHint: "Japanese yes/no questions keep the exact same word order and add か at the end.",
    },
  },
  {
    id: "mnn01-produce-1",
    unitId: "mnn-1",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L1 · Produce",
    payload: {
      cue: "Introduce yourself or a colleague with an affiliation using N1 は N2 の N3 です.",
      patternHint: "Pattern: [Name/わたし] は [Company/School] の [Role] です。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "わたしはさくら大学の学生です。",
      requiredKeywords: ["は", "の", "です"],
      explanation: "Put the institution first, followed by の and the role (e.g., IMCの社員, さくら大学の学生).",
      askHint: "Remember: in N1 の N2, the broader group (N1) comes before the role (N2).",
    },
  },

  // ==================== MNN I Lesson 2 ====================
  {
    id: "mnn02-listen-1",
    unitId: "mnn-2",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L2 · Listening",
    payload: {
      askHint:
        "Listen for これ/それ/あれ (this/that), N1 の N2 (topic or owner), and いいえ、ちがいます.",
      variants: [
        {
          audioText: "すみません、それは何ですか。これは日本語の辞書です。ミラーさんのです。",
          question: "What is the object, and whose is it?",
          correctAnswer: "A Japanese dictionary belonging to Mr. Miller",
          distractors: [
            "An English magazine belonging to Mr. Miller",
            "A Japanese dictionary belonging to the speaker",
            "A Japanese textbook belonging to the listener",
          ],
          transcript: "すみません、それは何ですか。これは日本語の辞書です。ミラーさんのです。",
          english:
            "Excuse me, what is that? This is a Japanese dictionary. It is Mr. Miller’s.",
          note: "Person のです — omits the repeated noun ('Mr. Miller’s [one]')",
        },
        {
          audioText:
            "その傘はあなたのですか。いいえ、ちがいます。わたしの傘じゃありません。山田さんのです。",
          question: "Whose umbrella is it?",
          correctAnswer: "Yamada’s umbrella",
          distractors: [
            "The first speaker’s umbrella",
            "The second speaker’s umbrella",
            "Neither Yamada’s nor the speaker’s umbrella",
          ],
          transcript:
            "その傘はあなたのですか。いいえ、ちがいます。わたしの傘じゃありません。山田さんのです。",
          english:
            "Is that umbrella yours? No, it isn’t. It’s not my umbrella. It’s Yamada’s.",
          note: "ちがいます — polite way to say 'No, that’s not right / it’s different'",
        },
      ],
    },
  },
  {
    id: "mnn02-reading-1",
    unitId: "mnn-2",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L2 · Reading",
    payload: buildReadingPayload(
      "これは日本語[にほんご]の本[ほん]です。その辞書[じしょ]は田中[たなか]さんのです。",
      "This is a Japanese book. That dictionary is Tanaka’s.",
      "これ stands alone as a pronoun, while その must appear directly before a noun (その辞書)."
    ),
  },
  {
    id: "mnn02-speak-1",
    unitId: "mnn-2",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L2 · Speaking",
    payload: {
      cue: "Say aloud: Ask what kind of magazine the listener is holding.",
      targetText: "それは何の雑誌ですか",
      readingHint: "それは なんの ざっしですか",
      englishGloss: "What is that magazine about?",
      acceptedKeywords: ["それ", "何の", "なんの", "雑誌", "ざっし"],
      askHint: "Use 何の + Noun (なんの) to ask what topic a book, magazine, or key is for.",
    },
  },
  {
    id: "mnn02-nuance-1",
    unitId: "mnn-2",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L2 · Nuance",
    payload: {
      prompt:
        "You are holding a notebook in your own hand and want to say “This notebook is mine.” Which is correct?",
      options: [
        {
          text: "これノートはわたしのです。",
          correct: false,
          explanation: "これ is a standalone pronoun and cannot be placed directly before a noun.",
        },
        {
          text: "このノートはわたしのです。",
          correct: true,
          explanation: "この modifies a noun near the speaker, and わたしのです means 'is mine.'",
        },
        {
          text: "そのノートはわたしのです。",
          correct: false,
          explanation: "その points to an item near the listener, not in the speaker’s own hand.",
        },
      ],
      askHint: "Standalone: これ・それ・あれ. Before a noun: この・その・あの + N.",
    },
  },
  {
    id: "mnn02-cloze-1",
    unitId: "mnn-2",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L2 · Cloze",
    payload: {
      cue: "Choose the demonstrative for an object near the listener (“that bag”)",
      before: "",
      baseVerb: "that [near listener] + N",
      after: "かばんはあなたのですか。",
      acceptedAnswers: ["その"],
      answerDisplay: "その",
      explanation: "Because かばん follows immediately, use the modifier その rather than standalone それ.",
      askHint: "こ = near me, そ = near you, あ = far from both.",
    },
  },
  {
    id: "mnn02-transform-1",
    unitId: "mnn-2",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L2 · Transform",
    payload: {
      cue: "Combine into a single either/or question (“Is this a ‘1’ or a ‘7’?”).",
      sourceSentence: "これは「1」です。これは「7」です。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "これは「1」ですか、「7」ですか。",
      requiredKeywords: ["ですか"],
      explanation: "Place two 〜ですか questions side by side to ask 'Is it A or B?' (answer directly without はい/いいえ).",
      askHint: "Pattern: [Topic] は A ですか、B ですか。",
    },
  },
  {
    id: "mnn02-produce-1",
    unitId: "mnn-2",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L2 · Produce",
    payload: {
      cue: "Point to an item and state what it is about or who owns it using これ/それ/この/その and の.",
      patternHint: "Pattern: これは [Topic] の [Noun] です。 / この [Noun] は [Owner] のです。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "これはカメラの雑誌です。",
      requiredKeywords: ["の", "です"],
      explanation: "の marks both topic (カメラの雑誌) and ownership (わたしの傘 / わたしのです).",
      askHint: "Make sure これ/それ stand alone while この/その sit right before a noun.",
    },
  },

  // ==================== MNN I Lesson 3 ====================
  {
    id: "mnn03-listen-1",
    unitId: "mnn-3",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L3 · Listening",
    payload: {
      askHint:
        "Listen for あちら (polite direction), floor numbers (〜階), どこの (origin), and prices (〜円).",
      variants: [
        {
          audioText: "すみません、お手洗いはどこですか。お手洗いはあちらです。三階です。",
          question: "Where is the restroom?",
          correctAnswer: "Over there, on the third floor",
          distractors: [
            "Right here on the first floor",
            "Over there, on the second floor",
            "In the basement next to the elevator",
          ],
          transcript: "すみません、お手洗いはどこですか。お手洗いはあちらです。三階です。",
          english:
            "Excuse me, where is the restroom? The restroom is over that way. It’s on the third floor.",
          note: "あちら — polite equivalent of あそこ; note 三階 is read さんがい",
        },
        {
          audioText:
            "このワインはどこのワインですか。フランスのワインです。三千八百円です。",
          question: "Where is the wine from, and how much does it cost?",
          correctAnswer: "France; 3,800 yen",
          distractors: [
            "Italy; 3,800 yen",
            "France; 3,080 yen",
            "France; 8,300 yen",
          ],
          transcript:
            "このワインはどこのワインですか。フランスのワインです。三千八百円です。",
          english:
            "Where is this wine from? It is French wine. It is 3,800 yen.",
          note: "どこの N — asks the country or maker of an item",
        },
      ],
    },
  },
  {
    id: "mnn03-reading-1",
    unitId: "mnn-3",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L3 · Reading",
    payload: buildReadingPayload(
      "会議室[かいぎしつ]は三階[さんがい]です。受付[うけつけ]は一階[いっかい]です。",
      "The conference room is on the third floor. The reception desk is on the first floor.",
      "Watch counter sound shifts: 一階 (いっかい) and 三階 (さんがい)."
    ),
  },
  {
    id: "mnn03-speak-1",
    unitId: "mnn-3",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L3 · Speaking",
    payload: {
      cue: "Say aloud: Politely ask a shop clerk how much this necktie costs.",
      targetText: "すみません、このネクタイはいくらですか",
      readingHint: "すみません、この ねくたいは いくらですか",
      englishGloss: "Excuse me, how much is this necktie?",
      acceptedKeywords: ["すみません", "ネクタイ", "ねくたい", "いくら"],
      askHint: "Use [Item] はいくらですか to ask the price of anything in a shop.",
    },
  },
  {
    id: "mnn03-nuance-1",
    unitId: "mnn-3",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L3 · Nuance",
    payload: {
      prompt:
        "You meet a new business client and want to politely ask which company they work for. Which is most appropriate?",
      options: [
        {
          text: "会社はどこですか。",
          correct: false,
          explanation: "Grammatically possible, but どこ sounds direct/casual and can be taken as asking for a physical address.",
        },
        {
          text: "会社はだれですか。",
          correct: false,
          explanation: "だれ asks 'who' (a person), not a company or organization.",
        },
        {
          text: "会社はどちらですか。",
          correct: true,
          explanation: "どちら is the polite counterpart of どこ and is standard for asking someone’s company, school, or country.",
        },
      ],
      askHint: "Use こちら・そちら・あちら・どちら whenever speaking politely about places, directions, or affiliations.",
    },
  },
  {
    id: "mnn03-cloze-1",
    unitId: "mnn-3",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L3 · Cloze",
    payload: {
      cue: "Ask where a product was made (“Where is this car from?”)",
      before: "これは",
      baseVerb: "where / which country’s",
      after: "車ですか。— ドイツの車です。",
      acceptedAnswers: ["どこの"],
      answerDisplay: "どこの",
      explanation: "どこの + Noun asks the country of origin or manufacturer of an item.",
      askHint: "Answer with [Country/Maker] の [Noun] です (e.g., ドイツの車です).",
    },
  },
  {
    id: "mnn03-transform-1",
    unitId: "mnn-3",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L3 · Transform",
    payload: {
      cue: "Make this direction more polite for a customer using こちら・そちら・あちら.",
      sourceSentence: "エレベーターはあそこです。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "エレベーターはあちらです。",
      requiredKeywords: ["あちら"],
      explanation: "あちら is the polite equivalent of あそこ when guiding guests or customers.",
      askHint: "ここ → こちら · そこ → そちら · あそこ → あちら · どこ → どちら.",
    },
  },
  {
    id: "mnn03-produce-1",
    unitId: "mnn-3",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L3 · Produce",
    payload: {
      cue: "Ask where a facility in a building is, or ask the price/origin of an item.",
      patternHint: "Pattern: [Place] はどこ/どちらですか。 / この [Item] はいくらですか。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "すみません、食堂はどちらですか。",
      requiredKeywords: ["どこ", "どちら", "いくら"],
      explanation: "Use どこ/どちら for locations and いくら for prices—both take ですか at the end.",
      askHint: "Add すみません at the start to sound natural when addressing staff.",
    },
  },

  // ==================== MNN I Lesson 4 ====================
  {
    id: "mnn04-listen-1",
    unitId: "mnn-4",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L4 · Listening",
    payload: {
      askHint:
        "Listen for 〜から〜まで (from…to…), days of the week, and past negative 〜ませんでした.",
      variants: [
        {
          audioText:
            "この銀行は午前九時から午後三時までです。土曜日と日曜日は休みです。",
          question: "When is the bank open?",
          correctAnswer: "Monday through Friday, from 9:00 AM to 3:00 PM",
          distractors: [
            "Every day from 9:00 AM to 5:00 PM",
            "Saturday and Sunday from 9:00 AM to 3:00 PM",
            "Weekdays from 3:00 PM to 9:00 PM",
          ],
          transcript:
            "この銀行は午前九時から午後三時までです。土曜日と日曜日は休みです。",
          english:
            "This bank is open from 9:00 AM to 3:00 PM. It is closed on Saturdays and Sundays.",
          note: "N1 から N2 まで — marks starting and ending times",
        },
        {
          audioText:
            "毎晩十時から十一時まで勉強します。きのうの晩は勉強しませんでした。",
          question: "What happened last night?",
          correctAnswer: "The speaker did not study last night",
          distractors: [
            "The speaker studied from 10:00 to 11:00 last night",
            "The speaker studied until midnight last night",
            "The speaker never studies in the evening",
          ],
          transcript:
            "毎晩十時から十一時まで勉強します。きのうの晩は勉強しませんでした。",
          english:
            "I study every night from 10 to 11. Last night I did not study.",
          note: "V-ませんでした — polite past negative tense",
        },
      ],
    },
  },
  {
    id: "mnn04-reading-1",
    unitId: "mnn-4",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L4 · Reading",
    payload: buildReadingPayload(
      "毎朝[まいあさ]六時半[ろくじはん]に起[お]きます。仕事[しごと]は九時[くじ]から五時[ごじ]までです。",
      "I wake up at 6:30 every morning. Work is from 9:00 to 5:00.",
      "Specific clock times take に (六時半に), while 毎朝 (every morning) takes no に."
    ),
  },
  {
    id: "mnn04-speak-1",
    unitId: "mnn-4",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L4 · Speaking",
    payload: {
      cue: "Say aloud: Tell someone that you wake up at 7:00 every morning.",
      targetText: "毎朝七時に起きます",
      readingHint: "まいあさ しちじに おきます",
      englishGloss: "I wake up at 7:00 every morning.",
      acceptedKeywords: ["毎朝", "まいあさ", "七時", "しちじ", "起きます", "おきます"],
      askHint: "7 o’clock is しちじ (not ななじ), and takes に before the verb.",
    },
  },
  {
    id: "mnn04-nuance-1",
    unitId: "mnn-4",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L4 · Nuance",
    payload: {
      prompt:
        "You want to say “I studied at 9:00 yesterday.” Which sentence uses time particles accurately?",
      options: [
        {
          text: "きのう九時に勉強しました。",
          correct: true,
          explanation: "Specific clock times take に (九時に), while relative words like きのう never take に.",
        },
        {
          text: "きのうに九時に勉強しました。",
          correct: false,
          explanation: "Relative time expressions (今日, きのう, あした, 毎日) do not take に.",
        },
        {
          text: "きのう九時で勉強しました。",
          correct: false,
          explanation: "で is not used to mark a specific clock time for an action; use に.",
        },
      ],
      askHint: "Rule: Specific numeric times (七時, 三月) → に; relative words (きのう, 毎日) → no に.",
    },
  },
  {
    id: "mnn04-cloze-1",
    unitId: "mnn-4",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L4 · Cloze",
    payload: {
      cue: "Put the verb into polite past negative (“I did not study last night”)",
      before: "きのうの晩、",
      baseVerb: "勉強します (past negative)",
      after: "。",
      acceptedAnswers: ["勉強しませんでした", "べんきょうしませんでした"],
      answerDisplay: "勉強しませんでした (べんきょうしませんでした)",
      explanation: "Polite past negative attaches でした to the negative 〜ません form.",
      askHint: "The 4 polite endings: 〜ます · 〜ません · 〜ました · 〜ませんでした.",
    },
  },
  {
    id: "mnn04-transform-1",
    unitId: "mnn-4",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L4 · Transform",
    payload: {
      cue: "Rewrite to say you did not work yesterday (past negative).",
      sourceSentence: "わたしは毎日働きます。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "わたしはきのう働きませんでした。",
      requiredKeywords: ["働きませんでした", "はたらきませんでした"],
      explanation: "Replace 毎日 with きのう (no に) and change 働きます to past negative 働きませんでした.",
      askHint: "働きます (present) → 働きませんでした (past negative).",
    },
  },
  {
    id: "mnn04-produce-1",
    unitId: "mnn-4",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L4 · Produce",
    payload: {
      cue: "Describe part of your daily routine using a clock time with に or a time span with から〜まで.",
      patternHint: "Pattern: 毎朝 [Time] に [V-ます]。 / [Time] から [Time] まで [V-ます]。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "昼休みは十二時から一時までです。",
      requiredKeywords: ["時", "じ", "から", "まで", "に"],
      explanation: "Use に for a single clock time before a verb, or から〜まで for a starting and ending range.",
      askHint: "Watch irregular hour readings: 四時 (よじ), 七時 (しちじ), 九時 (くじ).",
    },
  },

  // ==================== MNN I Lesson 5 ====================
  {
    id: "mnn05-listen-1",
    unitId: "mnn-5",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L5 · Listening",
    payload: {
      askHint:
        "Listen for destination へ, transport で, companion と, and dates (〜月〜日).",
      variants: [
        {
          audioText: "先週の日曜日、友達と新幹線で京都へ行きました。",
          question: "How and with whom did the speaker go to Kyoto?",
          correctAnswer: "By Shinkansen with a friend, last Sunday",
          distractors: [
            "Alone by local train last Sunday",
            "By Shinkansen with family next Sunday",
            "By bus with a friend yesterday",
          ],
          transcript: "先週の日曜日、友達と新幹線で京都へ行きました。",
          english: "Last Sunday, I went to Kyoto by Shinkansen with a friend.",
          note: "Person と + Vehicle で + Place へ 行きます",
        },
        {
          audioText:
            "山田さんはいつ国へ帰りますか。来月の五日に飛行機で帰ります。",
          question: "When and how is Yamada returning to his home country?",
          correctAnswer: "On the 5th of next month, by airplane",
          distractors: [
            "On the 5th of this month, by ship",
            "On the 15th of next month, by airplane",
            "Next week on Friday, by Shinkansen",
          ],
          transcript:
            "山田さんはいつ国へ帰りますか。来月の五日に飛行機で帰ります。",
          english:
            "When is Yamada returning to his country? He is returning by plane on the 5th of next month.",
          note: "五日 (いつか) — calendar dates take に before a verb",
        },
      ],
    },
  },
  {
    id: "mnn05-reading-1",
    unitId: "mnn-5",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L5 · Reading",
    payload: buildReadingPayload(
      "先週[せんしゅう]の日曜日[にちようび]、家族[かぞく]と電車[でんしゃ]で大阪[おおさか]へ行[い]きました。きのうの夜[よる]、家[いえ]へ帰[かえ]りました。",
      "Last Sunday, I went to Osaka by train with my family. Yesterday evening, I returned home.",
      "へ marks movement destination (大阪へ, 家へ), と marks companion (家族と), and で marks transport (電車で)."
    ),
  },
  {
    id: "mnn05-speak-1",
    unitId: "mnn-5",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L5 · Speaking",
    payload: {
      cue: "Say aloud: Say that you went to Kyoto by train with a friend.",
      targetText: "友達と電車で京都へ行きました",
      readingHint: "ともだちと でんしゃで きょうとへ いきました",
      englishGloss: "I went to Kyoto by train with a friend.",
      acceptedKeywords: ["友達", "ともだち", "電車", "でんしゃ", "京都", "きょうと", "行きました", "いきました"],
      askHint: "Remember that the direction particle へ is pronounced 'e'.",
    },
  },
  {
    id: "mnn05-nuance-1",
    unitId: "mnn-5",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L5 · Nuance",
    payload: {
      prompt:
        "You want to say “I go to the station on foot alone.” Which sentence handles particles correctly?",
      options: [
        {
          text: "一人と歩いてで駅へ行きます。",
          correct: false,
          explanation: "Neither 一人で (alone) nor 歩いて (on foot) takes an extra と or で.",
        },
        {
          text: "一人で歩いて駅へ行きます。",
          correct: true,
          explanation: "Use 一人で (no と) and 歩いて (no で), plus へ for the destination 駅.",
        },
        {
          text: "一人で歩いて駅で行きます。",
          correct: false,
          explanation: "で marks transport, not the destination of 行きます; use 駅へ.",
        },
      ],
      askHint: "Two famous L5 exceptions: 一人で (not 一人と) and 歩いて (not 歩いてで).",
    },
  },
  {
    id: "mnn05-cloze-1",
    unitId: "mnn-5",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L5 · Cloze",
    payload: {
      cue: "Insert the particle for means of transportation (“by bus”)",
      before: "毎日バス",
      baseVerb: "means of transport particle",
      after: "会社へ行きます。",
      acceptedAnswers: ["で"],
      answerDisplay: "で",
      explanation: "で marks the vehicle or means of transportation (バスで, 電車で, 自転車で).",
      askHint: "Use で for any vehicle, except walking which is simply 歩いて.",
    },
  },
  {
    id: "mnn05-transform-1",
    unitId: "mnn-5",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L5 · Transform",
    payload: {
      cue: "Change to total negation (“I didn’t go anywhere on Sunday”).",
      sourceSentence: "日曜日、スーパーへ行きました。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "日曜日、どこへも行きませんでした。",
      requiredKeywords: ["どこへも", "どこにも", "行きませんでした", "いきませんでした"],
      explanation: "Question word + も + negative verb expresses 'nowhere / nothing / nobody.'",
      askHint: "どこへも (or どこも) always pairs with a negative verb like 行きませんでした.",
    },
  },
  {
    id: "mnn05-produce-1",
    unitId: "mnn-5",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L5 · Produce",
    payload: {
      cue: "Write where you went (or will go), with whom (と), and how you traveled (で).",
      patternHint: "Pattern: [Person] と [Vehicle] で [Place] へ 行きます/行きました。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "友達とバスで東京へ行きました。",
      requiredKeywords: ["で", "へ"],
      explanation: "Combine Person と + Vehicle で + Place へ before 行きます・来ます・帰ります.",
      askHint: "If you went alone, use 一人で; if you walked, use 歩いて.",
    },
  },

  // ==================== MNN I Lesson 6 (nuance skipped — exists) ====================
  {
    id: "mnn06-listen-1",
    unitId: "mnn-6",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L6 · Listening",
    payload: {
      askHint:
        "Listen for V-ませんか (invitation), V-ましょう (let’s), Place で Object を V, and それから.",
      variants: [
        {
          audioText:
            "いっしょに昼ごはんを食べませんか。ええ、いいですね。駅のレストランで食べましょう。",
          question: "What do the speakers decide to do?",
          correctAnswer: "Eat lunch together at the restaurant at the station",
          distractors: [
            "Skip lunch and meet at the station later",
            "Eat dinner together at a café near home",
            "Buy lunch boxes at the station and eat at the office",
          ],
          transcript:
            "いっしょに昼ごはんを食べませんか。ええ、いいですね。駅のレストランで食べましょう。",
          english:
            "Won’t you have lunch together? Yes, sounds great. Let’s eat at the station restaurant.",
          note: "V-ませんか (polite invitation) → V-ましょう (accepting / 'let’s')",
        },
        {
          audioText:
            "きのう、デパートで靴を買いました。それから、喫茶店でコーヒーを飲みました。",
          question: "What did the speaker do yesterday?",
          correctAnswer: "Bought shoes at a department store, then drank coffee at a café",
          distractors: [
            "Bought coffee at a department store, then went to a shoe shop",
            "Drank coffee at home, then worked at a department store",
            "Looked for shoes at a department store but didn’t buy anything",
          ],
          transcript:
            "きのう、デパートで靴を買いました。それから、喫茶店でコーヒーを飲みました。",
          english:
            "Yesterday I bought shoes at the department store. After that, I drank coffee at a café.",
          note: "Place で Object を V — で marks where the action takes place",
        },
      ],
    },
  },
  {
    id: "mnn06-reading-1",
    unitId: "mnn-6",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L6 · Reading",
    payload: buildReadingPayload(
      "毎朝[まいあさ]、家[いえ]でコーヒーを飲[の]みます。それから、駅[えき]で新聞[しんぶん]を買[か]います。",
      "Every morning, I drink coffee at home. After that, I buy a newspaper at the station.",
      "Notice で marking the action location (家で, 駅で) and を marking the direct object (コーヒーを, 新聞を)."
    ),
  },
  {
    id: "mnn06-speak-1",
    unitId: "mnn-6",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L6 · Speaking",
    payload: {
      cue: "Say aloud: Invite a coworker to have lunch together.",
      targetText: "いっしょに昼ごはんを食べませんか",
      readingHint: "いっしょに ひるごはんを たべませんか",
      englishGloss: "Won’t you have lunch together?",
      acceptedKeywords: ["いっしょに", "昼ごはん", "ひるごはん", "食べませんか", "たべませんか"],
      askHint: "V-ませんか is gentler and more considerate than V-ましょう when inviting someone.",
    },
  },
  {
    id: "mnn06-cloze-1",
    unitId: "mnn-6",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L6 · Cloze",
    payload: {
      cue: "Form a polite invitation (“Won’t you watch a movie together tomorrow?”)",
      before: "あした、いっしょに映画を",
      baseVerb: "見ます (invitation)",
      after: "。",
      acceptedAnswers: ["見ませんか", "みませんか"],
      answerDisplay: "見ませんか (みませんか)",
      explanation: "Change 〜ます to 〜ませんか to politely invite someone to do something with you.",
      askHint: "To accept the invitation, reply with ええ、見ましょう！",
    },
  },
  {
    id: "mnn06-transform-1",
    unitId: "mnn-6",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L6 · Transform",
    payload: {
      cue: "Turn this statement into a friendly suggestion (“Let’s take a short break”).",
      sourceSentence: "ちょっと休みます。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "ちょっと休みましょう。",
      requiredKeywords: ["休みましょう", "やすみましょう"],
      explanation: "Replace 〜ます with 〜ましょう to suggest doing something together ('Let’s…').",
      askHint: "V-ましょう is great when both people already share the plan or to accept an invitation.",
    },
  },
  {
    id: "mnn06-produce-1",
    unitId: "mnn-6",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L6 · Produce",
    payload: {
      cue: "Write a sentence about an action you do at a specific place using Place で Object を V.",
      patternHint: "Pattern: [Place] で [Object] を [V-ます/ました]。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "駅のカフェでコーヒーを飲みます。",
      requiredKeywords: ["で", "を"],
      explanation: "で marks the venue of an active verb, while を marks the direct object of that verb.",
      askHint: "Remember: 会います (meet) takes Person に (友達に会います), not を.",
    },
  },

  // ==================== MNN I Lesson 7 ====================
  {
    id: "mnn07-listen-1",
    unitId: "mnn-7",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L7 · Listening",
    payload: {
      askHint:
        "Listen for もらいます (receive), あげます (give), Tool で, and もう〜ましたか / まだです.",
      variants: [
        {
          audioText: "きれいな花ですね。ええ、誕生日に友達にもらいました。",
          question: "How did the speaker get the flowers?",
          correctAnswer: "Received them from a friend for their birthday",
          distractors: [
            "Gave them to a friend for their birthday",
            "Bought them at a flower shop this morning",
            "Received them from their mother last week",
          ],
          transcript: "きれいな花ですね。ええ、誕生日に友達にもらいました。",
          english:
            "Those are lovely flowers. Yes, I received them from a friend for my birthday.",
          note: "Person に/から もらいます — receive something from someone",
        },
        {
          audioText:
            "もうレポートを書きましたか。いいえ、まだです。これからパソコンで書きます。",
          question: "Has the speaker finished the report?",
          correctAnswer: "Not yet; they are about to write it on a computer",
          distractors: [
            "Yes, they already wrote it by hand",
            "Not yet; they already sent it by email",
            "Yes, they wrote it on a computer yesterday",
          ],
          transcript:
            "もうレポートを書きましたか。いいえ、まだです。これからパソコンで書きます。",
          english:
            "Have you written the report yet? No, not yet. I’ll write it on my computer now.",
          note: "いいえ、まだです — 'No, not yet'; パソコンで — using a computer",
        },
      ],
    },
  },
  {
    id: "mnn07-reading-1",
    unitId: "mnn-7",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L7 · Reading",
    payload: buildReadingPayload(
      "わたしは日本語[にほんご]で友達[ともだち]に手紙[てがみ]を書[か]きました。きのう、母[はは]からきれいな花[はな]をもらいました。",
      "I wrote a letter to my friend in Japanese. Yesterday, I received pretty flowers from my mother.",
      "で marks the language or tool (日本語で), while から or に marks the giver with もらいます."
    ),
  },
  {
    id: "mnn07-speak-1",
    unitId: "mnn-7",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L7 · Speaking",
    payload: {
      cue: "Say aloud: Say that you received a watch from your father on your birthday.",
      targetText: "誕生日に父に時計をもらいました",
      readingHint: "たんじょうびに ちちに とけいを もらいました",
      englishGloss: "I received a watch from my father on my birthday.",
      acceptedKeywords: ["誕生日", "たんじょうび", "父", "ちち", "時計", "とけい", "もらいました"],
      askHint: "With もらいました, the giver takes に (or から).",
    },
  },
  {
    id: "mnn07-nuance-1",
    unitId: "mnn-7",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L7 · Nuance",
    payload: {
      prompt:
        "You want to tell a friend “I received this watch from my father.” Which verb expresses the right direction?",
      options: [
        {
          text: "父にこの時計をあげました。",
          correct: false,
          explanation: "あげました means 'gave to,' so this says you gave the watch to your father.",
        },
        {
          text: "父にこの時計をもらいました。",
          correct: true,
          explanation: "もらいました means 'received from,' with the giver marked by に (or から).",
        },
        {
          text: "父にこの時計を貸しました。",
          correct: false,
          explanation: "貸しました means 'lent to,' so this says you lent the watch to your father.",
        },
      ],
      askHint: "Giving outward: あげます / 貸します / 教えます. Receiving inward: もらいます / 借ります / 習います.",
    },
  },
  {
    id: "mnn07-cloze-1",
    unitId: "mnn-7",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L7 · Cloze",
    payload: {
      cue: "Fill in the past tense of “to borrow (from someone)”",
      before: "きのう、友達にCDを",
      baseVerb: "借ります (past)",
      after: "。",
      acceptedAnswers: ["借りました", "かりました"],
      answerDisplay: "借りました (かりました)",
      explanation: "Person に/から Object を 借ります means to borrow an item from someone.",
      askHint: "Watch the pair: 貸します (lend to) vs 借ります (borrow from).",
    },
  },
  {
    id: "mnn07-transform-1",
    unitId: "mnn-7",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L7 · Transform",
    payload: {
      cue: "Rewrite from Maria’s perspective using もらいました (“Maria received flowers from Mr. Miller”).",
      sourceSentence: "ミラーさんはマリアさんに花をあげました。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "マリアさんはミラーさんに花をもらいました。",
      requiredKeywords: ["もらいました"],
      explanation: "Make the receiver the topic (マリアさんは), mark the giver with に or から, and switch あげました to もらいました.",
      askHint: "Giver は Receiver に あげました ↔ Receiver は Giver に/から もらいました.",
    },
  },
  {
    id: "mnn07-produce-1",
    unitId: "mnn-7",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L7 · Produce",
    payload: {
      cue: "Write a sentence about doing something with a tool/language (で), or giving/receiving something (あげます・もらいます).",
      patternHint: "Pattern: [Tool/Lang] で [Obj] を V。 / [Person] に [Obj] を あげました/もらいました。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "わたしははしでごはんを食べます。",
      requiredKeywords: ["で", "あげ", "もらい"],
      explanation: "Use で for tools/languages (はしで, 日本語で) and に/から for giving and receiving verbs.",
      askHint: "Try using もう〜ました or まだです if you want to add whether it is finished.",
    },
  },

  // ==================== MNN I Lesson 8 ====================
  {
    id: "mnn08-listen-1",
    unitId: "mnn-8",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L8 · Listening",
    payload: {
      askHint:
        "Listen for い-adjectives, な-adjectives, とても (very), あまり + negative (not very), and 〜が、〜 (but).",
      variants: [
        {
          audioText:
            "日本の生活はどうですか。毎日忙しいですが、とても楽しいです。",
          question: "How does the speaker feel about life in Japan?",
          correctAnswer: "It is busy every day, but very enjoyable",
          distractors: [
            "It is quiet and not busy at all",
            "It is busy and not very enjoyable",
            "It is boring, though the work is easy",
          ],
          transcript:
            "日本の生活はどうですか。毎日忙しいですが、とても楽しいです。",
          english:
            "How is life in Japan? Every day is busy, but it’s very enjoyable.",
          note: "S1 が、S2 — connects two contrasting ideas ('…but…')",
        },
        {
          audioText:
            "奈良はどんな町ですか。古い町です。とても静かですが、あまりにぎやかじゃありません。",
          question: "How is Nara described?",
          correctAnswer: "Old and very quiet, not very lively",
          distractors: [
            "Modern, lively, and very noisy",
            "Old and very lively every evening",
            "Small, new, and not very quiet",
          ],
          transcript:
            "奈良はどんな町ですか。古い町です。とても静かですが、あまりにぎやかじゃありません。",
          english:
            "What kind of town is Nara? It’s an old town. It’s very quiet, and not very lively.",
          note: "どんな N — 'what kind of N?'; あまり + negative — 'not very'",
        },
      ],
    },
  },
  {
    id: "mnn08-reading-1",
    unitId: "mnn-8",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L8 · Reading",
    payload: buildReadingPayload(
      "この部屋[へや]は新[あたら]しいです。とても静[しず]かですが、あまり大[おお]きくないです。",
      "This room is new. It is very quiet, but it is not very big.",
      "Compare い-adjective negative (大きい → 大きくないです) with な-adjective (静か → 静かじゃありません)."
    ),
  },
  {
    id: "mnn08-speak-1",
    unitId: "mnn-8",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L8 · Speaking",
    payload: {
      cue: "Say aloud: Say that this job is busy, but very interesting.",
      targetText: "この仕事は忙しいですが、とてもおもしろいです",
      readingHint: "この しごとは いそがしいですが、とても おもしろいです",
      englishGloss: "This job is busy, but it is very interesting.",
      acceptedKeywords: ["仕事", "しごと", "忙しい", "いそがしい", "おもしろい"],
      askHint: "Link contrasting polite clauses with 〜ですが、〜.",
    },
  },
  {
    id: "mnn08-nuance-1",
    unitId: "mnn-8",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L8 · Nuance",
    payload: {
      prompt:
        "You want to say “My room is not very clean.” Watch how きれい conjugates!",
      options: [
        {
          text: "わたしの部屋はあまりきれくないです。",
          correct: false,
          explanation: "Even though きれい ends in い, it is a な-adjective and cannot take 〜くないです.",
        },
        {
          text: "わたしの部屋はとてもきれいじゃありません。",
          correct: false,
          explanation: "とても is used with affirmative statements; pair negatives with あまり.",
        },
        {
          text: "わたしの部屋はあまりきれいじゃありません。",
          correct: true,
          explanation: "きれい is a な-adjective (negates as きれいじゃありません) and pairs naturally with あまり.",
        },
      ],
      askHint: "Famous な-adjectives that end in い: きれい (clean/pretty) and 有名 (ゆうめい, famous).",
    },
  },
  {
    id: "mnn08-cloze-1",
    unitId: "mnn-8",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L8 · Cloze",
    payload: {
      cue: "Give the negative form of the irregular adjective いい (“not very good”)",
      before: "この辞書はあまり",
      baseVerb: "いい (negative)",
      after: "。",
      acceptedAnswers: ["よくないです", "良くないです"],
      answerDisplay: "よくないです",
      explanation: "いい conjugates from its original stem よ- (いい → よくないです, never いくないです).",
      askHint: "All inflected forms of いい use よ-: よくないです, よかったです, よくなかったです.",
    },
  },
  {
    id: "mnn08-transform-1",
    unitId: "mnn-8",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L8 · Transform",
    payload: {
      cue: "Join these two contrasting sentences with が (“but”).",
      sourceSentence: "このカメラは新しいです。あまり高くないです。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "このカメラは新しいですが、あまり高くないです。",
      requiredKeywords: ["ですが"],
      explanation: "Place が right after the first です to contrast two statements smoothly.",
      askHint: "Use そして when both qualities share the same tone, and が when they contrast.",
    },
  },
  {
    id: "mnn08-produce-1",
    unitId: "mnn-8",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L8 · Produce",
    payload: {
      cue: "Describe a town, room, or food using an い-adjective or な-adjective with とても or あまり.",
      patternHint: "Pattern: [Topic] はとても [Adj] です。 / あまり [Adj-neg] です。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "この町はとても静かですが、あまりにぎやかじゃありません。",
      requiredKeywords: ["とても", "あまり"],
      explanation: "Pair とても with affirmative adjectives and あまり with negative forms (〜くないです / 〜じゃありません).",
      askHint: "Before a noun: 高い山 (い-adj) vs 静かな町 (な-adj).",
    },
  },

  // ==================== MNN I Lesson 9 ====================
  {
    id: "mnn09-listen-1",
    unitId: "mnn-9",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L9 · Listening",
    payload: {
      askHint:
        "Listen for N が あります・わかります・好きです, degree adverbs (よく・あまり), and 〜から (because).",
      variants: [
        {
          audioText: "きょうは用事がありますから、いっしょに行きません。すみません。",
          question: "Why isn’t the speaker going together today?",
          correctAnswer: "Because they have errands/things to do today",
          distractors: [
            "Because they don’t have enough money today",
            "Because they dislike going out with coworkers",
            "Because they already went earlier this morning",
          ],
          transcript: "きょうは用事がありますから、いっしょに行きません。すみません。",
          english:
            "Because I have errands today, I won’t go together. Sorry.",
          note: "Reason から、Result — states a clear reason ('because')",
        },
        {
          audioText:
            "カリナさんは漢字がわかりますか。ひらがなとカタカナはよくわかりますが、漢字はあまりわかりません。",
          question: "How well can Karina read Japanese scripts?",
          correctAnswer: "She understands hiragana and katakana well, but not much kanji",
          distractors: [
            "She understands kanji well, but cannot read katakana",
            "She doesn’t understand hiragana, katakana, or kanji at all",
            "She understands all three scripts completely",
          ],
          transcript:
            "カリナさんは漢字がわかりますか。ひらがなとカタカナはよくわかりますが、漢字はあまりわかりません。",
          english:
            "Do you understand kanji, Karina? I understand hiragana and katakana well, but I don’t understand kanji very well.",
          note: "N が わかります — understanding takes が, not を",
        },
      ],
    },
  },
  {
    id: "mnn09-reading-1",
    unitId: "mnn-9",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L9 · Reading",
    payload: buildReadingPayload(
      "わたしは音楽[おんがく]が好[す]きですから、よくコンサートへ行[い]きます。きょうは時間[じかん]がありませんから、新聞[しんぶん]を読[よ]みません。",
      "Because I like music, I often go to concerts. Because I don’t have time today, I won’t read the newspaper.",
      "好きです and あります take が for their object, and から links each reason directly to its result."
    ),
  },
  {
    id: "mnn09-speak-1",
    unitId: "mnn-9",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L9 · Speaking",
    payload: {
      cue: "Say aloud: Explain that you don’t read the newspaper because you don’t have time.",
      targetText: "時間がありませんから、新聞を読みません",
      readingHint: "じかんが ありませんから、しんぶんを よみません",
      englishGloss: "Because I don’t have time, I don’t read the newspaper.",
      acceptedKeywords: ["時間", "じかん", "ありませんから", "新聞", "しんぶん", "読みません", "よみません"],
      askHint: "The reason clause always comes first, ending with から.",
    },
  },
  {
    id: "mnn09-nuance-1",
    unitId: "mnn-9",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L9 · Nuance",
    payload: {
      prompt:
        "You want to say “I understand a little Japanese.” Which sentence is grammatically accurate?",
      options: [
        {
          text: "わたしは日本語を少しわかります。",
          correct: false,
          explanation: "わかります takes the particle が (not を) for the thing understood.",
        },
        {
          text: "わたしは日本語が少しわかります。",
          correct: true,
          explanation: "わかります, あります, 好き, and 上手 all mark their object with が.",
        },
        {
          text: "わたしは日本語がぜんぜんわかります。",
          correct: false,
          explanation: "ぜんぜん ('not at all') must always pair with a negative verb (わかりません).",
        },
      ],
      askHint: "Degree scale: よく (well) > だいたい (mostly) > 少し (a little) > あまり〜ない > ぜんぜん〜ない.",
    },
  },
  {
    id: "mnn09-cloze-1",
    unitId: "mnn-9",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L9 · Cloze",
    payload: {
      cue: "Connect the reason to the result (“Because I have an exam tomorrow, I will study tonight”)",
      before: "あした試験があります",
      baseVerb: "because (conjunction)",
      after: "、今晩勉強します。",
      acceptedAnswers: ["から"],
      answerDisplay: "から",
      explanation: "Place から directly after the reason clause to mean 'because.'",
      askHint: "You can also answer どうしてですか with [Reason] からです.",
    },
  },
  {
    id: "mnn09-transform-1",
    unitId: "mnn-9",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L9 · Transform",
    payload: {
      cue: "Combine into one cause-and-effect sentence using から.",
      sourceSentence: "細かいお金がありません。コーヒーを買いません。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "細かいお金がありませんから、コーヒーを買いません。",
      requiredKeywords: ["ありませんから"],
      explanation: "Attach から directly after ありません to link the reason to the result.",
      askHint: "Structure: [Reason clause] から、[Result clause]。",
    },
  },
  {
    id: "mnn09-produce-1",
    unitId: "mnn-9",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L9 · Produce",
    payload: {
      cue: "Write about something you like, are good at, or understand (with が), or give a reason with から.",
      patternHint: "Pattern: わたしは [N] が 好きです/わかります。 / [Reason] から、[Result]。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "わたしはスポーツが好きですから、よくテニスをします。",
      requiredKeywords: ["が", "から"],
      explanation: "Remember to use が before 好き・きらい・上手・下手・わかります・あります.",
      askHint: "Pair よく/少し with affirmative verbs, and あまり/ぜんぜん with negative verbs.",
    },
  },

  // ==================== MNN I Lesson 10 (nuance skipped — exists) ====================
  {
    id: "mnn10-listen-1",
    unitId: "mnn-10",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L10 · Listening",
    payload: {
      askHint:
        "Listen for あります (inanimate) vs います (people/animals), position nouns, and N1 や N2 など.",
      variants: [
        {
          audioText:
            "すみません、ミラーさんはどこにいますか。ミラーさんは会議室にいますよ。山田さんもいます。",
          question: "Who is in the conference room?",
          correctAnswer: "Both Mr. Miller and Mr. Yamada",
          distractors: [
            "Only Mr. Miller is in the conference room",
            "Mr. Yamada is there, but Mr. Miller already left",
            "Neither of them is in the conference room",
          ],
          transcript:
            "すみません、ミラーさんはどこにいますか。ミラーさんは会議室にいますよ。山田さんもいます。",
          english:
            "Excuse me, where is Mr. Miller? Mr. Miller is in the conference room. Mr. Yamada is there too.",
          note: "Person は Place に います — states where a known person is",
        },
        {
          audioText:
            "箱の中に古い写真や手紙などがあります。でも、お金はありません。",
          question: "What is inside the box?",
          correctAnswer: "Things like old photos and letters, but no money",
          distractors: [
            "Old photos, letters, and some money",
            "Only one old letter and nothing else",
            "Nothing at all — the box is completely empty",
          ],
          transcript:
            "箱の中に古い写真や手紙などがあります。でも、お金はありません。",
          english:
            "Inside the box there are things like old photos and letters. However, there is no money.",
          note: "N1 や N2 など — lists representative examples ('things like A and B')",
        },
      ],
    },
  },
  {
    id: "mnn10-reading-1",
    unitId: "mnn-10",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L10 · Reading",
    payload: buildReadingPayload(
      "駅[えき]の近[ちか]くに大[おお]きいスーパーがあります。その隣[となり]に静[しず]かな喫茶店[きっさてん]があります。",
      "Near the station there is a big supermarket. Next to it there is a quiet coffee shop.",
      "Position words act like nouns linked with の (駅の近くに, その隣に) and take に before あります/います."
    ),
  },
  {
    id: "mnn10-speak-1",
    unitId: "mnn-10",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L10 · Speaking",
    payload: {
      cue: "Say aloud: Explain that the bank is between the post office and the bookstore.",
      targetText: "銀行は郵便局と本屋の間にあります",
      readingHint: "ぎんこうは ゆうびんきょくと ほんやの あいだに あります",
      englishGloss: "The bank is between the post office and the bookstore.",
      acceptedKeywords: ["銀行", "ぎんこう", "郵便局", "ゆうびんきょく", "本屋", "ほんや", "間", "あいだ"],
      askHint: "Pattern for 'between A and B': A と B の 間 (あいだ) に.",
    },
  },
  {
    id: "mnn10-cloze-1",
    unitId: "mnn-10",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L10 · Cloze",
    payload: {
      cue: "Insert the particle for a partial list of examples (“a wallet, keys, and so on”)",
      before: "かばんの中に財布",
      baseVerb: "non-exhaustive 'and'",
      after: "鍵などがあります。",
      acceptedAnswers: ["や"],
      answerDisplay: "や",
      explanation: "や connects representative examples (often paired with など), whereas と lists every item exhaustively.",
      askHint: "A と B = A and B (complete list); A や B など = A, B, and other things.",
    },
  },
  {
    id: "mnn10-transform-1",
    unitId: "mnn-10",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L10 · Transform",
    payload: {
      cue: "Shift the topic to the dictionary (“My dictionary is on the desk”).",
      sourceSentence: "机の上にわたしの辞書があります。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "わたしの辞書は机の上にあります。",
      requiredKeywords: ["辞書は", "じしょは", "上にあります", "うえにあります"],
      explanation: "Move the known item to the front with は, followed by [Location] に あります.",
      askHint: "Place に N が あります (introducing what’s there) ↔ N は Place に あります (telling where N is).",
    },
  },
  {
    id: "mnn10-produce-1",
    unitId: "mnn-10",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L10 · Produce",
    payload: {
      cue: "Describe where something or someone is using a position word (上・下・中・隣・近く・間) and あります/います.",
      patternHint: "Pattern: [Ref] の [Position] に [Item/Person] が あります/います。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "机の上にパソコンとノートがあります。",
      requiredKeywords: ["に", "あります", "います"],
      explanation: "Link the reference object to the position word with の, then mark the whole location with に.",
      askHint: "Remember: あります for inanimate things/plants; います for people and animals.",
    },
  },

  // ==================== MNN I Lesson 11 ====================
  {
    id: "mnn11-listen-1",
    unitId: "mnn-11",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L11 · Listening",
    payload: {
      askHint:
        "Listen for native counters (ひとつ・ふたつ…), 全部で (in total), どのくらい (how long), and かかります.",
      variants: [
        {
          audioText:
            "りんごを四つとみかんを二つください。はい、全部で六百円です。",
          question: "What did the customer order, and what is the total?",
          correctAnswer: "Four apples and two tangerines, totaling 600 yen",
          distractors: [
            "Two apples and four tangerines, totaling 600 yen",
            "Four apples and two tangerines, totaling 800 yen",
            "Six apples in total, costing 400 yen",
          ],
          transcript:
            "りんごを四つとみかんを二つください。はい、全部で六百円です。",
          english:
            "Four apples and two tangerines, please. Here you go, 600 yen in total.",
          note: "四つ (よっつ) / 二つ (ふたつ) — counters follow the object + を directly",
        },
        {
          audioText:
            "家から会社まで電車でどのくらいかかりますか。四十分ぐらいかかります。",
          question: "How long is the commute to work?",
          correctAnswer: "About 40 minutes by train",
          distractors: [
            "About 14 minutes by train",
            "About 40 minutes on foot",
            "About 4 hours by Shinkansen",
          ],
          transcript:
            "家から会社まで電車でどのくらいかかりますか。四十分ぐらいかかります。",
          english:
            "How long does it take from home to the office by train? It takes about 40 minutes.",
          note: "どのくらいかかりますか — asks duration or cost ('how long / how much does it take?')",
        },
      ],
    },
  },
  {
    id: "mnn11-reading-1",
    unitId: "mnn-11",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L11 · Reading",
    payload: buildReadingPayload(
      "わたしは一週間[いっしゅうかん]に二回[にかい]テニスをします。国[くに]から日本[にほん]まで飛行機[ひこうき]で十時間[じゅうじかん]ぐらいかかります。",
      "I play tennis twice a week. It takes about ten hours by plane from my country to Japan.",
      "Express frequency with [Period] に [Number] 回, and approximate duration with [Duration] ぐらいかかります."
    ),
  },
  {
    id: "mnn11-speak-1",
    unitId: "mnn-11",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L11 · Speaking",
    payload: {
      cue: "Say aloud: Say that you study Japanese twice a week.",
      targetText: "一週間に二回日本語を勉強します",
      readingHint: "いっしゅうかんに にかい にほんごを べんきょうします",
      englishGloss: "I study Japanese twice a week.",
      acceptedKeywords: ["一週間", "いっしゅうかん", "二回", "にかい", "勉強します", "べんきょうします"],
      askHint: "Frequency pattern: [Time period] に [Count] 回 (e.g., 一週間に二回).",
    },
  },
  {
    id: "mnn11-nuance-1",
    unitId: "mnn-11",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L11 · Nuance",
    payload: {
      prompt:
        "You want to say “I bought three apples.” Which sentence places the counter correctly?",
      options: [
        {
          text: "りんごを三つ買いました。",
          correct: true,
          explanation: "Quantifiers/counters sit right before the verb with no particle after them.",
        },
        {
          text: "りんごを三つを買いました。",
          correct: false,
          explanation: "Never add a second を after the counter.",
        },
        {
          text: "りんごを三枚買いました。",
          correct: false,
          explanation: "枚 (まい) counts flat, thin objects like paper or shirts—not round fruit.",
        },
      ],
      askHint: "Default order: [Object] を [Counter] [Verb].",
    },
  },
  {
    id: "mnn11-cloze-1",
    unitId: "mnn-11",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L11 · Cloze",
    payload: {
      cue: "Write the counter for “four people” (watch the reading!)",
      before: "わたしの家族は",
      baseVerb: "4 people",
      after: "です。",
      acceptedAnswers: ["四人", "よにん", "4人"],
      answerDisplay: "四人 (よにん)",
      explanation: "Four people is read よにん (never しにん). Remember 一人 (ひとり) and 二人 (ふたり) are also irregular.",
      askHint: "People counter: ひとり · ふたり · さんにん · よにん · ごにん.",
    },
  },
  {
    id: "mnn11-transform-1",
    unitId: "mnn-11",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L11 · Transform",
    payload: {
      cue: "Turn this statement into a question asking how long it takes.",
      sourceSentence: "家から駅まで歩いて十五分ぐらいかかります。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "家から駅まで歩いてどのくらいかかりますか。",
      requiredKeywords: ["どのくらい", "どれくらい", "かかりますか"],
      explanation: "Replace the duration (十五分ぐらい) with どのくらい and add か to the verb.",
      askHint: "Both どのくらい and どれくらい are natural for asking 'about how long.'",
    },
  },
  {
    id: "mnn11-produce-1",
    unitId: "mnn-11",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L11 · Produce",
    payload: {
      cue: "State how often you do an activity (Period に 〜回) or how long a trip takes (〜かかります).",
      patternHint: "Pattern: [Period] に [N] 回 [V]。 / [A] から [B] まで [Duration] かかります。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "一週間に三回ジムへ行きます。",
      requiredKeywords: ["回", "かい", "かかります"],
      explanation: "Place counters right before the verb with no trailing particle, and mark the period with に.",
      askHint: "Add ぐらい after a duration to mean 'approximately' (e.g., 三十分ぐらい).",
    },
  },

  // ==================== MNN I Lesson 12 ====================
  {
    id: "mnn12-listen-1",
    unitId: "mnn-12",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L12 · Listening",
    payload: {
      askHint:
        "Listen for past adjectives (〜かったです / 〜でした) and two-way comparisons (どちらが / のほうが).",
      variants: [
        {
          audioText:
            "きのうのパーティーはどうでしたか。とてもにぎやかでした。料理もおいしかったですよ。",
          question: "How was yesterday’s party?",
          correctAnswer: "Very lively, and the food was delicious too",
          distractors: [
            "Quiet and small, though the food was delicious",
            "Very lively, but the food was not very good",
            "Canceled because of the weather",
          ],
          transcript:
            "きのうのパーティーはどうでしたか。とてもにぎやかでした。料理もおいしかったですよ。",
          english:
            "How was yesterday’s party? It was very lively. The food was delicious too.",
          note: "な-adj past: 〜でした · い-adj past: 〜かったです",
        },
        {
          audioText:
            "テニスとサッカーとどちらがおもしろいですか。どちらも好きですが、サッカーのほうがおもしろいです。",
          question: "Which sport does the speaker find more interesting?",
          correctAnswer: "Soccer, although they like both",
          distractors: [
            "Tennis, because they dislike soccer",
            "Both equally — they cannot choose one",
            "Neither tennis nor soccer",
          ],
          transcript:
            "テニスとサッカーとどちらがおもしろいですか。どちらも好きですが、サッカーのほうがおもしろいです。",
          english:
            "Between tennis and soccer, which is more interesting? I like both, but soccer is more interesting.",
          note: "A と B と どちらが〜 / B のほうが〜 — comparing two choices",
        },
      ],
    },
  },
  {
    id: "mnn12-reading-1",
    unitId: "mnn-12",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L12 · Reading",
    payload: buildReadingPayload(
      "きのうの天気[てんき]はとてもよかったです。わたしは季節[きせつ]の中[なか]で秋[あき]がいちばん好[す]きです。",
      "Yesterday’s weather was very good. Among the seasons, I like autumn the best.",
      "Watch いい → よかったです in the past, and [Category] の中で [Winner] がいちばん for superlatives."
    ),
  },
  {
    id: "mnn12-speak-1",
    unitId: "mnn-12",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L12 · Speaking",
    payload: {
      cue: "Say aloud: Say that you like winter more than summer.",
      targetText: "夏より冬のほうが好きです",
      readingHint: "なつより ふゆのほうが すきです",
      englishGloss: "I like winter more than summer.",
      acceptedKeywords: ["夏", "なつ", "より", "冬", "ふゆ", "ほうが", "好き", "すき"],
      askHint: "Put the comparison baseline before より and the preferred item before のほうが.",
    },
  },
  {
    id: "mnn12-nuance-1",
    unitId: "mnn-12",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L12 · Nuance",
    payload: {
      prompt:
        "You want to say “Trains are faster than buses.” Which sentence has the comparison in the right direction?",
      options: [
        {
          text: "電車よりバスのほうが速いです。",
          correct: false,
          explanation: "This reverses the comparison and means 'Buses are faster than trains.'",
        },
        {
          text: "バスより電車のほうが速いです。",
          correct: true,
          explanation: "より marks the baseline ('than buses') and のほうが marks the faster option ('trains').",
        },
        {
          text: "バスより電車がいちばん速いです。",
          correct: false,
          explanation: "いちばん is for superlatives among 3+ items, not paired with より.",
        },
      ],
      askHint: "Think of より as 'compared to / than' and のほうが as 'is the more… one.'",
    },
  },
  {
    id: "mnn12-cloze-1",
    unitId: "mnn-12",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L12 · Cloze",
    payload: {
      cue: "Conjugate the い-adjective into polite past (“Last week’s trip was very fun”)",
      before: "先週の旅行はとても",
      baseVerb: "楽しい (past)",
      after: "。",
      acceptedAnswers: ["楽しかったです", "たのしかったです"],
      answerDisplay: "楽しかったです (たのしかったです)",
      explanation: "For い-adjectives, replace the final い with かったです to form the polite past.",
      askHint: "楽しい → 楽しかったです (past aff.) · 楽しくなかったです (past neg.).",
    },
  },
  {
    id: "mnn12-transform-1",
    unitId: "mnn-12",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L12 · Transform",
    payload: {
      cue: "Rewrite this past い-adjective sentence into the past negative (“was not busy”).",
      sourceSentence: "きのうは忙しかったです。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "きのうは忙しくなかったです。",
      requiredKeywords: ["忙しくなかったです", "いそがしくなかったです"],
      explanation: "Drop final い from 忙しい and add くなかったです for past negative.",
      askHint: "忙しい → 忙しくないです (present neg.) → 忙しくなかったです (past neg.).",
    },
  },
  {
    id: "mnn12-produce-1",
    unitId: "mnn-12",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L12 · Produce",
    payload: {
      cue: "Compare two items with より / のほうが, or name your #1 choice with 〜の中で〜がいちばん.",
      patternHint: "Pattern: A より B のほうが [Adj] です。 / [Group] の中で [X] がいちばん [Adj] です。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "日本料理の中でラーメンがいちばん好きです。",
      requiredKeywords: ["より", "ほうが", "いちばん", "一番"],
      explanation: "Use より/のほうが for two items and の中で + がいちばん for three or more.",
      askHint: "Question words for superlatives: 何 / どこ / いつ / だれ がいちばん〜ですか.",
    },
  },

  // ==================== MNN I Lesson 13 ====================
  {
    id: "mnn13-listen-1",
    unitId: "mnn-13",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L13 · Listening",
    payload: {
      askHint:
        "Listen for Place へ V-stem に 行きます (purpose of going), N が ほしいです, and V-たいです.",
      variants: [
        {
          audioText: "週末、どこへ行きますか。神戸へインド料理を食べに行きます。",
          question: "Why is the speaker going to Kobe this weekend?",
          correctAnswer: "To eat Indian food",
          distractors: [
            "To buy Indian spices at a market",
            "To visit a friend who lives in India",
            "To take a cooking class in Kobe",
          ],
          transcript: "週末、どこへ行きますか。神戸へインド料理を食べに行きます。",
          english:
            "Where are you going this weekend? I’m going to Kobe to eat Indian food.",
          note: "Place へ V-ます stem に 行きます — states the purpose of going",
        },
        {
          audioText:
            "今、何がいちばんほしいですか。新しいカメラがほしいです。そして、京都で写真をたくさん撮りたいです。",
          question: "What does the speaker want right now?",
          correctAnswer: "A new camera so they can take lots of photos in Kyoto",
          distractors: [
            "A trip to Kyoto to buy an old camera",
            "Photo albums of Kyoto from a friend",
            "A new phone to send photos to friends in Kyoto",
          ],
          transcript:
            "今、何がいちばんほしいですか。新しいカメラがほしいです。そして、京都で写真をたくさん撮りたいです。",
          english:
            "What do you want most right now? I want a new camera. And I want to take lots of photos in Kyoto.",
          note: "N が ほしいです (want a thing) · V-ます stem + たいです (want to do)",
        },
      ],
    },
  },
  {
    id: "mnn13-reading-1",
    unitId: "mnn-13",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L13 · Reading",
    payload: buildReadingPayload(
      "あした、友達[ともだち]とデパートへ靴[くつ]を買[か]いに行[い]きます。わたしは新[あたら]しいかばんもほしいです。",
      "Tomorrow, I am going to the department store with a friend to buy shoes. I also want a new bag.",
      "Attach に to the ます-stem (買います → 買いに行きます) to express purpose, and use ほしいです for wanting an object."
    ),
  },
  {
    id: "mnn13-speak-1",
    unitId: "mnn-13",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L13 · Speaking",
    payload: {
      cue: "Say aloud: Say that you want to go to Kyoto to see temples.",
      targetText: "京都へお寺を見に行きたいです",
      readingHint: "きょうとへ おてらを みに いきたいです",
      englishGloss: "I want to go to Kyoto to see temples.",
      acceptedKeywords: ["京都", "きょうと", "寺", "てら", "見に", "みに", "行きたい", "いきたい"],
      askHint: "Stack both L13 patterns cleanly: 見に行きます + たい → 見に行きたいです.",
    },
  },
  {
    id: "mnn13-nuance-1",
    unitId: "mnn-13",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L13 · Nuance",
    payload: {
      prompt:
        "It’s a hot afternoon and you want to say “I want to drink cold water.” Which sentence is natural?",
      options: [
        {
          text: "冷たい水をほしいです。",
          correct: false,
          explanation: "ほしい takes が (not を) and expresses wanting a noun, not doing an action.",
        },
        {
          text: "冷たい水が飲むたいです。",
          correct: false,
          explanation: "〜たい attaches to the ます-stem (飲み), never the dictionary form (飲む).",
        },
        {
          text: "冷たい水が飲みたいです。",
          correct: true,
          explanation: "Use V-ます stem + たいです (飲みたいです); the object can take が or を.",
        },
      ],
      askHint: "Want an object → N が ほしいです. Want to do an action → V-ます stem + たいです.",
    },
  },
  {
    id: "mnn13-cloze-1",
    unitId: "mnn-13",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L13 · Cloze",
    payload: {
      cue: "State the purpose of going to the museum (“to see paintings”)",
      before: "日曜日、美術館へ絵を",
      baseVerb: "見ます (purpose: to see)",
      after: "行きます。",
      acceptedAnswers: ["見に", "みに"],
      answerDisplay: "見に (みに)",
      explanation: "Drop ます from 見ます and add に before 行きます・来ます・帰ります to express purpose.",
      askHint: "If the purpose is an action noun (like 旅行 or 買い物), simply add に directly: 旅行に行きます.",
    },
  },
  {
    id: "mnn13-transform-1",
    unitId: "mnn-13",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L13 · Transform",
    payload: {
      cue: "Rewrite to express desire (“I want to go on a trip to Japan”).",
      sourceSentence: "日本へ旅行に行きます。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "日本へ旅行に行きたいです。",
      requiredKeywords: ["行きたいです", "いきたいです"],
      explanation: "Replace 〜ます with 〜たいです on the final verb to say you want to do it.",
      askHint: "〜たい conjugates just like an い-adjective: 行きたくないです · 行きたかったです.",
    },
  },
  {
    id: "mnn13-produce-1",
    unitId: "mnn-13",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L13 · Produce",
    payload: {
      cue: "Write something you want (ほしいです), want to do (〜たいです), or go somewhere to do (〜に行きます).",
      patternHint: "Pattern: [N] が ほしいです。 / [V-ます stem] たいです。 / [Place] へ [Purpose] に 行きます。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "週末、公園へ桜を見に行きたいです。",
      requiredKeywords: ["ほしい", "欲しい", "たいです", "に行きます", "にいきます"],
      explanation: "Use ほしいです for nouns, 〜たいです for actions, and ます-stem + に + 行きます for purpose.",
      askHint: "Remember that both ほしい and 〜たい express your own desires (or ask the listener’s).",
    },
  },

  // ==================== MNN I Lesson 14 ====================
  {
    id: "mnn14-listen-1",
    unitId: "mnn-14",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L14 · Listening",
    payload: {
      askHint:
        "Listen for V-ましょうか (offering help), V-てください (polite request), and V-ています (ongoing action).",
      variants: [
        {
          audioText: "大きい荷物ですね。持ちましょうか。すみません、お願いします。",
          question: "What does the first speaker offer to do?",
          correctAnswer: "Carry the listener’s large bag",
          distractors: [
            "Ask the listener to carry a large bag",
            "Buy a bigger suitcase together",
            "Check whether the bag is heavy",
          ],
          transcript: "大きい荷物ですね。持ちましょうか。すみません、お願いします。",
          english:
            "That’s a big bag. Shall I carry it for you? Thank you, yes please.",
          note: "V-ましょうか — politely offers to do something for the listener",
        },
        {
          audioText:
            "ミラーさんは今何をしていますか。会議室で電話をかけています。",
          question: "What is Mr. Miller doing right now?",
          correctAnswer: "Making a phone call in the conference room",
          distractors: [
            "Waiting for a call at his desk",
            "Finished a meeting in the conference room",
            "Writing a report in the conference room",
          ],
          transcript:
            "ミラーさんは今何をしていますか。会議室で電話をかけています。",
          english:
            "What is Mr. Miller doing right now? He is making a phone call in the conference room.",
          note: "V-ています — describes an action currently in progress",
        },
      ],
    },
  },
  {
    id: "mnn14-reading-1",
    unitId: "mnn-14",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L14 · Reading",
    payload: buildReadingPayload(
      "今[いま]、外[そと]で雨[あめ]が降[ふ]っています。すみませんが、窓[まど]を閉[し]めてください。",
      "It is raining outside right now. Excuse me, please close the window.",
      "Notice how て-form powers both ongoing actions (降っています) and polite requests (閉めてください)."
    ),
  },
  {
    id: "mnn14-speak-1",
    unitId: "mnn-14",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L14 · Speaking",
    payload: {
      cue: "Say aloud: Politely ask someone to speak a little more slowly.",
      targetText: "すみませんが、もう少しゆっくり話してください",
      readingHint: "すみませんが、もう すこし ゆっくり はなしてください",
      englishGloss: "Excuse me, please speak a little more slowly.",
      acceptedKeywords: ["すみません", "ゆっくり", "話して", "はなして", "ください"],
      askHint: "Lead in softly with すみませんが、 before a 〜てください request.",
    },
  },
  {
    id: "mnn14-nuance-1",
    unitId: "mnn-14",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L14 · Nuance",
    payload: {
      prompt:
        "You see a colleague struggling with heavy luggage and want to offer to carry it for them. Which should you say?",
      options: [
        {
          text: "荷物を持ってください。",
          correct: false,
          explanation: "〜てください asks the listener to hold/carry the luggage themselves.",
        },
        {
          text: "荷物を持ちましょうか。",
          correct: true,
          explanation: "V-ましょうか ('Shall I…?') is the natural way to offer your help.",
        },
        {
          text: "荷物を持っています。",
          correct: false,
          explanation: "〜ています just states that you are currently holding/having luggage.",
        },
      ],
      askHint: "Requesting help: 〜てください. Offering help: 〜ましょうか.",
    },
  },
  {
    id: "mnn14-cloze-1",
    unitId: "mnn-14",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L14 · Cloze",
    payload: {
      cue: "Use the て-form of 書きます to make a polite request (“Please write your name and address here”)",
      before: "ここに名前と住所を",
      baseVerb: "書きます (て-form)",
      after: "ください。",
      acceptedAnswers: ["書いて", "かいて"],
      answerDisplay: "書いて (かいて)",
      explanation: "Group 1 verbs ending in き change to いて for the て-form (書きます → 書いて; exception: 行きます → 行って).",
      askHint: "き → いて · ぎ → いで · し → して · い/ち/り → って · み/び/に → んで.",
    },
  },
  {
    id: "mnn14-transform-1",
    unitId: "mnn-14",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L14 · Transform",
    payload: {
      cue: "Rewrite as an action happening right now (“Sato is drinking coffee right now”).",
      sourceSentence: "佐藤さんはコーヒーを飲みます。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "佐藤さんは今コーヒーを飲んでいます。",
      requiredKeywords: ["飲んでいます", "のんでいます"],
      explanation: "Group 1 み changes to んで (飲みます → 飲んで), then add います for ongoing action.",
      askHint: "飲みます → 飲んで + います = 飲んでいます.",
    },
  },
  {
    id: "mnn14-produce-1",
    unitId: "mnn-14",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L14 · Produce",
    payload: {
      cue: "Make a polite request using V-てください or offer help using V-ましょうか.",
      patternHint: "Pattern: すみませんが、[V-て] ください。 / [V-ます stem] ましょうか。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "暑いですね。窓を開けましょうか。",
      requiredKeywords: ["ください", "ましょうか"],
      explanation: "Use て-form + ください for requests and ます-stem + ましょうか to offer help.",
      askHint: "Double-check your verb group before building the て-form!",
    },
  },

  // ==================== MNN I Lesson 15 (nuance skipped — exists) ====================
  {
    id: "mnn15-listen-1",
    unitId: "mnn-15",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L15 · Listening",
    payload: {
      askHint:
        "Listen for V-てもいいですか (asking permission), V-ています (ongoing states like 住んでいます), and 知りません.",
      variants: [
        {
          audioText:
            "すみません、このカタログをもらってもいいですか。ええ、いいですよ。どうぞ。",
          question: "What does the first speaker ask, and what is the reply?",
          correctAnswer: "Asks if they may take the catalog; the clerk says yes",
          distractors: [
            "Asks to borrow the catalog; the clerk says it is not allowed",
            "Asks the price of the catalog; the clerk gives a discount",
            "Offers to give a catalog to the clerk; the clerk declines",
          ],
          transcript:
            "すみません、このカタログをもらってもいいですか。ええ、いいですよ。どうぞ。",
          english:
            "Excuse me, may I have this catalog? Yes, sure. Go right ahead.",
          note: "V-てもいいですか — politely asking permission ('May I…?')",
        },
        {
          audioText:
            "山田さんの住所を知っていますか。いいえ、知りません。でも、大阪に住んでいますよ。",
          question: "What does the speaker know about Yamada?",
          correctAnswer: "They don’t know the exact address, only that Yamada lives in Osaka",
          distractors: [
            "They know Yamada’s full address in Tokyo",
            "They know Yamada used to live in Osaka but moved away",
            "They don’t know Yamada at all",
          ],
          transcript:
            "山田さんの住所を知っていますか。いいえ、知りません。でも、大阪に住んでいますよ。",
          english:
            "Do you know Yamada’s address? No, I don’t know. However, he lives in Osaka.",
          note: "知っています (know) negates to 知りません (never 知っていません)",
        },
      ],
    },
  },
  {
    id: "mnn15-reading-1",
    unitId: "mnn-15",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L15 · Reading",
    payload: buildReadingPayload(
      "この美術館[びじゅつかん]で写真[しゃしん]を撮[と]ってはいけません。でも、ロビーでコーヒーを飲[の]んでもいいです。",
      "You must not take photos in this art museum. However, you may drink coffee in the lobby.",
      "Compare 〜てはいけません (prohibition) with 〜てもいいです (permission)."
    ),
  },
  {
    id: "mnn15-speak-1",
    unitId: "mnn-15",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L15 · Speaking",
    payload: {
      cue: "Say aloud: Politely ask if you may sit here.",
      targetText: "すみません、ここに座ってもいいですか",
      readingHint: "すみません、ここに すわっても いいですか",
      englishGloss: "Excuse me, may I sit here?",
      acceptedKeywords: ["すみません", "座って", "すわって", "もいいですか"],
      askHint: "座ります (Group 1) → 座って + もいいですか; location of sitting takes に (ここに).",
    },
  },
  {
    id: "mnn15-cloze-1",
    unitId: "mnn-15",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L15 · Cloze",
    payload: {
      cue: "Give the natural negative reply to 知っていますか (“No, I don’t know”)",
      before: "田中さんの電話番号を知っていますか。— いいえ、",
      baseVerb: "知ります (negative)",
      after: "。",
      acceptedAnswers: ["知りません", "しりません"],
      answerDisplay: "知りません (しりません)",
      explanation: "Even though the affirmative is 知っています, the negative is always 知りません (never 知っていません).",
      askHint: "Memorize the pair: はい、知っています ↔ いいえ、知りません.",
    },
  },
  {
    id: "mnn15-transform-1",
    unitId: "mnn-15",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L15 · Transform",
    payload: {
      cue: "Turn this into a rule prohibiting smoking here (“You must not smoke here”).",
      sourceSentence: "ここでたばこを吸います。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "ここでたばこを吸ってはいけません。",
      requiredKeywords: ["吸ってはいけません", "すってはいけません"],
      explanation: "Build the て-form (吸います → 吸って) and add はいけません to state a prohibition.",
      askHint: "Note: The particle は in 〜てはいけません is pronounced 'wa'.",
    },
  },
  {
    id: "mnn15-produce-1",
    unitId: "mnn-15",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L15 · Produce",
    payload: {
      cue: "Ask permission (〜てもいいですか), state a rule (〜てはいけません), or describe where you live/work (〜ています).",
      patternHint: "Pattern: [V-て] もいいですか。 / [V-て] はいけません。 / [Place] に住んでいます。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "わたしは東京に住んでいます。",
      requiredKeywords: ["もいいですか", "はいけません", "ています", "でいます"],
      explanation: "L15 expands the て-form to permission, prohibition, and lasting states like 住んでいます or 結婚しています.",
      askHint: "Watch the voicing: 住みます → 住んで + います = 住んでいます.",
    },
  },

  // ==================== MNN I Lesson 16 ====================
  {
    id: "mnn16-listen-1",
    unitId: "mnn-16",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L16 · Listening",
    payload: {
      askHint:
        "Listen for chained actions (V1-て、V2-て、V3 / 〜てから) and chained adjectives (〜くて / 〜で).",
      variants: [
        {
          audioText:
            "毎晩、うちへ帰ってから、何をしますか。シャワーを浴びて、晩ごはんを食べて、少しテレビを見ます。",
          question: "In what order does the speaker do their evening routine?",
          correctAnswer: "Gets home, takes a shower, eats dinner, then watches a little TV",
          distractors: [
            "Eats dinner first, watches TV, then takes a shower",
            "Watches TV at work, goes home, then skips dinner",
            "Takes a shower in the morning before eating breakfast",
          ],
          transcript:
            "毎晩、うちへ帰ってから、何をしますか。シャワーを浴びて、晩ごはんを食べて、少しテレビを見ます。",
          english:
            "What do you do every night after getting home? I take a shower, eat dinner, and watch a little TV.",
          note: "V1-てから、V2 — 'after doing V1'; V-て、V-て — lists actions in time order",
        },
        {
          audioText:
            "奈良はどんな町ですか。静かできれいな町です。お寺が多くて、とてもいいですよ。",
          question: "How is Nara described?",
          correctAnswer: "Quiet and pretty, with many temples",
          distractors: [
            "Lively and modern, with very few temples",
            "Quiet and pretty, but too far to visit",
            "Big and noisy, with many department stores",
          ],
          transcript:
            "奈良はどんな町ですか。静かできれいな町です。お寺が多くて、とてもいいですよ。",
          english:
            "What kind of town is Nara? It’s a quiet and pretty town. It has many temples and is very nice.",
          note: "な-adj + で (静かで) · い-adj → くて (多くて) to connect descriptions",
        },
      ],
    },
  },
  {
    id: "mnn16-reading-1",
    unitId: "mnn-16",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L16 · Reading",
    payload: buildReadingPayload(
      "仕事[しごと]が終[お]わってから、駅[えき]のレストランで晩[ばん]ごはんを食[た]べました。その店[みせ]は安[やす]くて、料理[りょうり]がとてもおいしいです。",
      "After work finished, I ate dinner at a restaurant at the station. That place is inexpensive, and the food is very delicious.",
      "〜てから emphasizes completing the first action before starting the next; 安い changes to 安くて to chain into the next clause."
    ),
  },
  {
    id: "mnn16-speak-1",
    unitId: "mnn-16",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L16 · Speaking",
    payload: {
      cue: "Say aloud: Chain your morning routine — wake up, drink coffee, and go to work.",
      targetText: "朝起きて、コーヒーを飲んで、会社へ行きます",
      readingHint: "あさ おきて、こーひーを のんで、かいしゃへ いきます",
      englishGloss: "I wake up in the morning, drink coffee, and go to the office.",
      acceptedKeywords: ["起きて", "おきて", "飲んで", "のんで", "会社", "かいしゃ", "行きます", "いきます"],
      askHint: "Only the very last verb (行きます) carries the tense for the entire chain.",
    },
  },
  {
    id: "mnn16-nuance-1",
    unitId: "mnn-16",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L16 · Nuance",
    payload: {
      prompt:
        "You want to say “This park is quiet and spacious.” Watch how the な-adjective 静か chains into 広い!",
      options: [
        {
          text: "この公園は静かくて広いです。",
          correct: false,
          explanation: "〜くて is only for い-adjectives; な-adjectives never take くて.",
        },
        {
          text: "この公園は静かで広いです。",
          correct: true,
          explanation: "な-adjectives and nouns connect to the next clause with で (静かで).",
        },
        {
          text: "この公園は静かな広いです。",
          correct: false,
          explanation: "な connects a な-adjective directly to a noun (静かな公園), not to another adjective.",
        },
      ],
      askHint: "Chaining rule: い-adj → くて (広くて明るい) · な-adj / Noun → で (静かできれい).",
    },
  },
  {
    id: "mnn16-cloze-1",
    unitId: "mnn-16",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN I L16 · Cloze",
    payload: {
      cue: "Use V-てから to mean “after washing your hands”",
      before: "手を",
      baseVerb: "洗います (after doing)",
      after: "、ごはんを食べましょう。",
      acceptedAnswers: ["洗ってから", "あらってから"],
      answerDisplay: "洗ってから (あらってから)",
      explanation: "Form the て-form (洗います → 洗って) and add から to highlight completing the first action first.",
      askHint: "V1-てから、V2 stresses sequence: 'once V1 is done, then V2.'",
    },
  },
  {
    id: "mnn16-transform-1",
    unitId: "mnn-16",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L16 · Transform",
    payload: {
      cue: "Combine these two sentences into one by chaining the first い-adjective.",
      sourceSentence: "このホテルは新しいです。きれいです。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "このホテルは新しくて、きれいです。",
      requiredKeywords: ["新しくて", "あたらしくて"],
      explanation: "Drop the final い from 新しい and add くて to join smoothly into きれいです.",
      askHint: "Remember: いい chains as よくて (e.g., 頭がよくて親切です).",
    },
  },
  {
    id: "mnn16-produce-1",
    unitId: "mnn-16",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L16 · Produce",
    payload: {
      cue: "Chain two sequential actions (〜て、〜 / 〜てから、〜) or chain two adjectives (〜くて / 〜で).",
      patternHint: "Pattern: [V1-て]、[V2]。 / [V1-てから]、[V2]。 / [い-adj くて / な-adj で]、[Adj2]。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "昼ごはんを食べてから、図書館で勉強します。",
      requiredKeywords: ["て、", "で、", "てから", "でから", "くて"],
      explanation: "Use て-form to sequence actions in order and くて/で to connect compatible descriptions.",
      askHint: "Avoid chaining opposite-tone adjectives with くて/で — use が ('but') for contrast.",
    },
  },

  // ==================== MNN I Lesson 17 (cloze skipped — exists) ====================
  {
    id: "mnn17-listen-1",
    unitId: "mnn-17",
    language: "JP",
    exerciseType: "listen",
    isQuickEligible: true,
    sourceRef: "MNN I L17 · Listening",
    payload: {
      askHint:
        "Listen for V-ないでください (please don’t), V-なければなりません (must), V-なくてもいいです (don’t have to), and までに (by).",
      variants: [
        {
          audioText:
            "熱がありますから、きょうはお風呂に入らないでください。そして、この薬を飲まなければなりません。",
          question: "What does the doctor tell the patient?",
          correctAnswer: "Don’t take a bath today, and you must take this medicine",
          distractors: [
            "Take a hot bath today, and you don’t need to take medicine",
            "Don’t take this medicine today because you have a fever",
            "You must take a bath before taking the medicine",
          ],
          transcript:
            "熱がありますから、きょうはお風呂に入らないでください。そして、この薬を飲まなければなりません。",
          english:
            "Because you have a fever, please don’t take a bath today. And you must take this medicine.",
          note: "V-ないでください (please don’t) · V-なければなりません (must do)",
        },
        {
          audioText:
            "レポートはあしたまでに出さなければなりませんか。いいえ、あした出さなくてもいいです。金曜日までに出してください。",
          question: "When is the report due?",
          correctAnswer: "By Friday — it doesn’t have to be submitted tomorrow",
          distractors: [
            "It must be submitted by tomorrow morning",
            "It does not need to be submitted at all",
            "It must be submitted every day until Friday",
          ],
          transcript:
            "レポートはあしたまでに出さなければなりませんか。いいえ、あした出さなくてもいいです。金曜日までに出してください。",
          english:
            "Do I have to submit the report by tomorrow? No, you don’t have to submit it tomorrow. Please submit it by Friday.",
          note: "Time までに — deadline ('by'); V-なくてもいいです — 'don’t have to'",
        },
      ],
    },
  },
  {
    id: "mnn17-reading-1",
    unitId: "mnn-17",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "MNN I L17 · Reading",
    payload: buildReadingPayload(
      "土曜日[どようび]は会社[かいしゃ]へ行[い]かなくてもいいです。でも、月曜日[げつようび]までにこのレポートを書[か]かなければなりません。",
      "I don’t have to go to the office on Saturday. However, I must write this report by Monday.",
      "Compare 〜なくてもいいです (not necessary) with 〜なければなりません (required), and note までに for a deadline."
    ),
  },
  {
    id: "mnn17-speak-1",
    unitId: "mnn-17",
    language: "JP",
    exerciseType: "speak",
    isQuickEligible: true,
    sourceRef: "MNN I L17 · Speaking",
    payload: {
      cue: "Say aloud: Reassure a friend by saying “Please don’t worry. It’s fine.”",
      targetText: "心配しないでください。大丈夫ですよ",
      readingHint: "しんぱい しないでください。だいじょうぶ ですよ",
      englishGloss: "Please don’t worry. It’s all right.",
      acceptedKeywords: ["心配", "しんぱい", "しないで", "ください", "大丈夫", "だいじょうぶ"],
      askHint: "Group 3 します → しない + でください = しないでください.",
    },
  },
  {
    id: "mnn17-nuance-1",
    unitId: "mnn-17",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN I L17 · Nuance",
    payload: {
      prompt:
        "You want to tell a visitor “You don’t have to take off your shoes” (it’s optional, not forbidden). Which sentence is right?",
      options: [
        {
          text: "靴を脱いではいけません。",
          correct: false,
          explanation: "〜てはいけません means 'you must not take off your shoes' (strict prohibition).",
        },
        {
          text: "靴を脱がなければなりません。",
          correct: false,
          explanation: "〜なければなりません means 'you must take off your shoes' (obligation).",
        },
        {
          text: "靴を脱がなくてもいいです。",
          correct: true,
          explanation: "〜なくてもいいです removes the obligation ('you don’t have to').",
        },
      ],
      askHint: "Must: 〜なければなりません · Don’t have to: 〜なくてもいいです · Must not: 〜てはいけません.",
    },
  },
  {
    id: "mnn17-transform-1",
    unitId: "mnn-17",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN I L17 · Transform",
    payload: {
      cue: "Turn this into a polite negative request (“Please don’t forget your passport”).",
      sourceSentence: "パスポートを忘れます。",
      placeholder: "Type the rewritten Japanese sentence...",
      sampleAnswer: "パスポートを忘れないでください。",
      requiredKeywords: ["忘れないでください", "わすれないでください"],
      explanation: "忘れます is Group 2: drop ます, add ない (忘れない), then attach でください.",
      askHint: "Pattern: V-ない + でください ('Please don’t do V').",
    },
  },
  {
    id: "mnn17-produce-1",
    unitId: "mnn-17",
    language: "JP",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "MNN I L17 · Produce",
    payload: {
      cue: "Write a sentence using V-ないでください, V-なければなりません, or V-なくてもいいです.",
      patternHint: "Pattern: [V-ない] でください / [V-な] ければなりません / [V-な] くてもいいです。",
      placeholder: "Write your own Japanese sentence...",
      sampleAnswer: "あしたは早く起きなければなりません。",
      requiredKeywords: ["ないでください", "なければなりません", "なくてもいいです"],
      explanation: "All three L17 patterns are built directly on the ない-form stem.",
      askHint: "Watch Group 1 verbs ending in い (買います → 買わない, not 買あない) and 来ます → 来ない (こない).",
    },
  },
];
