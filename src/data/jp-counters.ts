export interface JpCounterForm {
  /** Number label: "1".."10", "14", "20", "24", "100".."9000", or "?" for 何〜 */
  num: string;
  /** Kana reading spoken & displayed */
  reading: string;
  /** True when the number triggers gemination (っ), rendaku (ば/ぱ/が/ぼ/ぽ), or a special native reading */
  irregular?: boolean;
  /** Optional alternate accepted kana readings (e.g. じっこ alongside じゅっこ) */
  altReadings?: string[];
  /** Optional explicit kanji display (e.g. "三百" instead of "300百") */
  displayKanji?: string;
}

export interface JpCounterClozePrompt {
  before: string;
  after: string;
  objectEn: string;
  objectPt: string;
  singularEn?: string;
  singularPt?: string;
  questionEn?: string;
  questionPt?: string;
  formatNumEn?: (num: string) => string;
  formatNumPt?: (num: string) => string;
}

export interface JpCounterGuide {
  /** Counter kanji/kana suffix (e.g. "個", "本", "か月") */
  counterKanji: string;
  /** Everyday example objects / uses (EN) */
  examplesEn: string;
  /** Everyday example objects / uses (PT-BR) */
  examplesPt: string;
  /** Fixed ordered list of numbers tested in Cloze progression */
  testNums: string[];
  /** Natural Japanese sentence frame for Cloze typing */
  clozePrompt: JpCounterClozePrompt;
  /** Counting forms shown in the tappable Counter Guide */
  forms: JpCounterForm[];
}

export interface CounterClozeStep {
  num: string;
  reading: string;
  displayKanji: string;
  acceptedAnswers: string[];
  before: string;
  after: string;
  hintEn: string;
  hintPt: string;
  stepIndex: number;
  stepNumber: number;
  totalSteps: number;
  irregular: boolean;
}

export interface CounterClozeProgress {
  stepIndex: number;
  cycledOnce: boolean;
  cycleCount?: number;
}

/**
 * Fixed test set covering 1 to 10 plus ? across all standard counters (and 20
 * for ー歳, 14/20/24 for ー日) so learners drill every number including regular
 * anchors and sound-change / native-reading irregulars.
 */
const STANDARD_TEST_NUMS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "?"];
const SAI_TEST_NUMS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "20", "?"];
const NICHI_TEST_NUMS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "14", "20", "24", "?"];

const KO_GUIDE: JpCounterGuide = {
  counterKanji: "個",
  examplesEn: "eggs, apples, tomatoes, candy, stones, small boxes",
  examplesPt: "ovos, maçãs, tomates, balas, pedras, caixinhas",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "卵を",
    after: "買いました。",
    objectEn: "eggs",
    objectPt: "ovos",
  },
  forms: [
    { num: "1", reading: "いっこ", irregular: true },
    { num: "2", reading: "にこ" },
    { num: "3", reading: "さんこ" },
    { num: "4", reading: "よんこ" },
    { num: "5", reading: "ごこ" },
    { num: "6", reading: "ろっこ", irregular: true },
    { num: "7", reading: "ななこ" },
    { num: "8", reading: "はっこ", irregular: true },
    { num: "9", reading: "きゅうこ" },
    { num: "10", reading: "じゅっこ", altReadings: ["じっこ"], irregular: true },
    { num: "?", reading: "なんこ" },
  ],
};

const HON_GUIDE: JpCounterGuide = {
  counterKanji: "本",
  examplesEn: "umbrellas, bottles, pens, bananas, trees, trains",
  examplesPt: "guarda-chuvas, garrafas, canetas, bananas, árvores, trens",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "傘を",
    after: "持っています。",
    objectEn: "umbrellas",
    objectPt: "guarda-chuvas",
  },
  forms: [
    { num: "1", reading: "いっぽん", irregular: true },
    { num: "2", reading: "にほん" },
    { num: "3", reading: "さんぼん", irregular: true },
    { num: "4", reading: "よんほん" },
    { num: "5", reading: "ごほん" },
    { num: "6", reading: "ろっぽん", irregular: true },
    { num: "7", reading: "ななほん" },
    { num: "8", reading: "はっぽん", irregular: true },
    { num: "9", reading: "きゅうほん" },
    { num: "10", reading: "じゅっぽん", altReadings: ["じっぽん"], irregular: true },
    { num: "?", reading: "なんぼん", irregular: true },
  ],
};

const HAI_GUIDE: JpCounterGuide = {
  counterKanji: "杯",
  examplesEn: "coffee, water, beer, tea, bowls of ramen or rice",
  examplesPt: "café, água, cerveja, chá, tigelas de lámen ou arroz",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "コーヒーを",
    after: "ください。",
    objectEn: "cups of coffee",
    objectPt: "xícaras de café",
  },
  forms: [
    { num: "1", reading: "いっぱい", irregular: true },
    { num: "2", reading: "にはい" },
    { num: "3", reading: "さんばい", irregular: true },
    { num: "4", reading: "よんはい" },
    { num: "5", reading: "ごはい" },
    { num: "6", reading: "ろっぱい", irregular: true },
    { num: "7", reading: "ななはい" },
    { num: "8", reading: "はっぱい", irregular: true },
    { num: "9", reading: "きゅうはい" },
    { num: "10", reading: "じゅっぱい", altReadings: ["じっぱい"], irregular: true },
    { num: "?", reading: "なんばい", irregular: true },
  ],
};

const SATSU_GUIDE: JpCounterGuide = {
  counterKanji: "冊",
  examplesEn: "books, notebooks, magazines, dictionaries, manga",
  examplesPt: "livros, cadernos, revistas, dicionários, mangás",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "小説を",
    after: "読みました。",
    objectEn: "novels",
    objectPt: "romances",
  },
  forms: [
    { num: "1", reading: "いっさつ", irregular: true },
    { num: "2", reading: "にさつ" },
    { num: "3", reading: "さんさつ" },
    { num: "4", reading: "よんさつ" },
    { num: "5", reading: "ごさつ" },
    { num: "6", reading: "ろくさつ" },
    { num: "7", reading: "ななさつ" },
    { num: "8", reading: "はっさつ", irregular: true },
    { num: "9", reading: "きゅうさつ" },
    { num: "10", reading: "じゅっさつ", altReadings: ["じっさつ"], irregular: true },
    { num: "?", reading: "なんさつ" },
  ],
};

const MAI_GUIDE: JpCounterGuide = {
  counterKanji: "枚",
  examplesEn: "stamps, paper, shirts, plates, tickets, photos",
  examplesPt: "selos, folhas, camisas, pratos, bilhetes, fotos",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "切手を",
    after: "買いました。",
    objectEn: "stamps",
    objectPt: "selos",
  },
  forms: [
    { num: "1", reading: "いちまい" },
    { num: "2", reading: "にまい" },
    { num: "3", reading: "さんまい" },
    { num: "4", reading: "よんまい" },
    { num: "5", reading: "ごまい" },
    { num: "6", reading: "ろくまい" },
    { num: "7", reading: "ななまい" },
    { num: "8", reading: "はちまい" },
    { num: "9", reading: "きゅうまい" },
    { num: "10", reading: "じゅうまい" },
    { num: "?", reading: "なんまい" },
  ],
};

const DAI_GUIDE: JpCounterGuide = {
  counterKanji: "台",
  examplesEn: "computers, cars, bicycles, TVs, appliances",
  examplesPt: "computadores, carros, bicicletas, TVs, eletrodomésticos",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "パソコンが",
    after: "あります。",
    objectEn: "computers",
    objectPt: "computadores",
  },
  forms: [
    { num: "1", reading: "いちだい" },
    { num: "2", reading: "にだい" },
    { num: "3", reading: "さんだい" },
    { num: "4", reading: "よんだい" },
    { num: "5", reading: "ごだい" },
    { num: "6", reading: "ろくだい" },
    { num: "7", reading: "ななだい" },
    { num: "8", reading: "はちだい" },
    { num: "9", reading: "きゅうだい" },
    { num: "10", reading: "じゅうだい" },
    { num: "?", reading: "なんだい" },
  ],
};

const NIN_GUIDE: JpCounterGuide = {
  counterKanji: "人",
  examplesEn: "people, family members, friends, guests",
  examplesPt: "pessoas, familiares, amigos, convidados",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "友達が",
    after: "来ました。",
    objectEn: "friends",
    objectPt: "amigos",
  },
  forms: [
    { num: "1", reading: "ひとり", irregular: true },
    { num: "2", reading: "ふたり", irregular: true },
    { num: "3", reading: "さんにん" },
    { num: "4", reading: "よにん", irregular: true },
    { num: "5", reading: "ごにん" },
    { num: "6", reading: "ろくにん" },
    { num: "7", reading: "ななにん", altReadings: ["しちにん"] },
    { num: "8", reading: "はちにん" },
    { num: "9", reading: "きゅうにん", altReadings: ["くにん"] },
    { num: "10", reading: "じゅうにん" },
    { num: "?", reading: "なんにん" },
  ],
};

const KAI_TIMES_GUIDE: JpCounterGuide = {
  counterKanji: "回",
  examplesEn: "times, occurrences, rounds, visits",
  examplesPt: "vezes, ocorrências, rodadas, visitas",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "映画を",
    after: "見ました。",
    objectEn: "times",
    objectPt: "vezes",
  },
  forms: [
    { num: "1", reading: "いっかい", irregular: true },
    { num: "2", reading: "にかい" },
    { num: "3", reading: "さんかい" },
    { num: "4", reading: "よんかい" },
    { num: "5", reading: "ごかい" },
    { num: "6", reading: "ろっかい", irregular: true },
    { num: "7", reading: "ななかい" },
    { num: "8", reading: "はっかい", irregular: true },
    { num: "9", reading: "きゅうかい" },
    { num: "10", reading: "じゅっかい", altReadings: ["じっかい"], irregular: true },
    { num: "?", reading: "なんかい" },
  ],
};

const KAI_FLOOR_GUIDE: JpCounterGuide = {
  counterKanji: "階",
  examplesEn: "floors, stories of a building",
  examplesPt: "andares de um prédio",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "会議室は",
    after: "です。",
    objectEn: "floor",
    objectPt: "andar",
  },
  forms: [
    { num: "1", reading: "いっかい", irregular: true },
    { num: "2", reading: "にかい" },
    { num: "3", reading: "さんがい", altReadings: ["さんかい"], irregular: true },
    { num: "4", reading: "よんかい" },
    { num: "5", reading: "ごかい" },
    { num: "6", reading: "ろっかい", irregular: true },
    { num: "7", reading: "ななかい" },
    { num: "8", reading: "はっかい", irregular: true },
    { num: "9", reading: "きゅうかい" },
    { num: "10", reading: "じゅっかい", altReadings: ["じっかい"], irregular: true },
    { num: "?", reading: "なんがい", altReadings: ["なんかい"], irregular: true },
  ],
};

const SAI_GUIDE: JpCounterGuide = {
  counterKanji: "歳",
  examplesEn: "age in years (20 years old is はたち)",
  examplesPt: "idade em anos (20 anos é はたち)",
  testNums: SAI_TEST_NUMS,
  clozePrompt: {
    before: "妹は",
    after: "です。",
    objectEn: "years old",
    objectPt: "anos de idade",
  },
  forms: [
    { num: "1", reading: "いっさい", irregular: true },
    { num: "2", reading: "にさい" },
    { num: "3", reading: "さんさい" },
    { num: "4", reading: "よんさい" },
    { num: "5", reading: "ごさい" },
    { num: "6", reading: "ろくさい" },
    { num: "7", reading: "ななさい" },
    { num: "8", reading: "はっさい", irregular: true },
    { num: "9", reading: "きゅうさい" },
    { num: "10", reading: "じゅっさい", altReadings: ["じっさい"], irregular: true },
    { num: "20", reading: "はたち", irregular: true },
    { num: "?", reading: "なんさい" },
  ],
};

const FUN_GUIDE: JpCounterGuide = {
  counterKanji: "分",
  examplesEn: "minutes on the clock or duration",
  examplesPt: "minutos no relógio ou duração",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "駅まで",
    after: "かかります。",
    objectEn: "minutes",
    objectPt: "minutos",
  },
  forms: [
    { num: "1", reading: "いっぷん", irregular: true },
    { num: "2", reading: "にふん" },
    { num: "3", reading: "さんぷん", irregular: true },
    { num: "4", reading: "よんぷん", irregular: true },
    { num: "5", reading: "ごふん" },
    { num: "6", reading: "ろっぷん", irregular: true },
    { num: "7", reading: "ななふん" },
    { num: "8", reading: "はっぷん", irregular: true },
    { num: "9", reading: "きゅうふん" },
    { num: "10", reading: "じゅっぷん", altReadings: ["じっぷん"], irregular: true },
    { num: "?", reading: "なんぷん", irregular: true },
  ],
};

const JI_GUIDE: JpCounterGuide = {
  counterKanji: "時",
  examplesEn: "o'clock, hour of the day",
  examplesPt: "horas do relógio",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "毎朝",
    after: "に起きます。",
    objectEn: "o'clock",
    objectPt: "horas (relógio)",
  },
  forms: [
    { num: "1", reading: "いちじ" },
    { num: "2", reading: "にじ" },
    { num: "3", reading: "さんじ" },
    { num: "4", reading: "よじ", irregular: true },
    { num: "5", reading: "ごじ" },
    { num: "6", reading: "ろくじ" },
    { num: "7", reading: "しちじ", altReadings: ["ななじ"], irregular: true },
    { num: "8", reading: "はちじ" },
    { num: "9", reading: "くじ", irregular: true },
    { num: "10", reading: "じゅうじ" },
    { num: "?", reading: "なんじ" },
  ],
};

const JIKAN_GUIDE: JpCounterGuide = {
  counterKanji: "時間",
  examplesEn: "duration in hours",
  examplesPt: "duração em horas",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "毎日",
    after: "勉強します。",
    objectEn: "hours (duration)",
    objectPt: "horas (duração)",
  },
  forms: [
    { num: "1", reading: "いちじかん" },
    { num: "2", reading: "にじかん" },
    { num: "3", reading: "さんじかん" },
    { num: "4", reading: "よじかん", irregular: true },
    { num: "5", reading: "ごじかん" },
    { num: "6", reading: "ろくじかん" },
    { num: "7", reading: "ななじかん", altReadings: ["しちじかん"] },
    { num: "8", reading: "はちじかん" },
    { num: "9", reading: "くじかん", irregular: true },
    { num: "10", reading: "じゅうじかん" },
    { num: "?", reading: "なんじかん" },
  ],
};

const SHUUKAN_GUIDE: JpCounterGuide = {
  counterKanji: "週間",
  examplesEn: "duration in weeks",
  examplesPt: "duração em semanas",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "日本に",
    after: "います。",
    objectEn: "weeks (duration)",
    objectPt: "semanas (duração)",
  },
  forms: [
    { num: "1", reading: "いっしゅうかん", irregular: true },
    { num: "2", reading: "にしゅうかん" },
    { num: "3", reading: "さんしゅうかん" },
    { num: "4", reading: "よんしゅうかん" },
    { num: "5", reading: "ごしゅうかん" },
    { num: "6", reading: "ろくしゅうかん" },
    { num: "7", reading: "ななしゅうかん" },
    { num: "8", reading: "はっしゅうかん", irregular: true },
    { num: "9", reading: "きゅうしゅうかん" },
    { num: "10", reading: "じゅっしゅうかん", altReadings: ["じっしゅうかん"], irregular: true },
    { num: "?", reading: "なんしゅうかん" },
  ],
};

const KAGETSU_GUIDE: JpCounterGuide = {
  counterKanji: "か月",
  examplesEn: "duration in months",
  examplesPt: "duração em meses",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "日本語を",
    after: "勉強しました。",
    objectEn: "months (duration)",
    objectPt: "meses (duração)",
  },
  forms: [
    { num: "1", reading: "いっかげつ", irregular: true },
    { num: "2", reading: "にかげつ" },
    { num: "3", reading: "さんかげつ" },
    { num: "4", reading: "よんかげつ" },
    { num: "5", reading: "ごかげつ" },
    { num: "6", reading: "ろっかげつ", irregular: true },
    { num: "7", reading: "ななかげつ" },
    { num: "8", reading: "はっかげつ", irregular: true },
    { num: "9", reading: "きゅうかげつ" },
    { num: "10", reading: "じゅっかげつ", altReadings: ["じっかげつ"], irregular: true },
    { num: "?", reading: "なんかげつ" },
  ],
};

const NEN_GUIDE: JpCounterGuide = {
  counterKanji: "年",
  examplesEn: "years (duration or calendar year)",
  examplesPt: "anos (duração ou ano calendário)",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "日本に",
    after: "住んでいます。",
    objectEn: "years (duration)",
    objectPt: "anos (duração)",
  },
  forms: [
    { num: "1", reading: "いちねん" },
    { num: "2", reading: "にねん" },
    { num: "3", reading: "さんねん" },
    { num: "4", reading: "よねん", irregular: true },
    { num: "5", reading: "ごねん" },
    { num: "6", reading: "ろくねん" },
    { num: "7", reading: "ななねん", altReadings: ["しちねん"] },
    { num: "8", reading: "はちねん" },
    { num: "9", reading: "きゅうねん", altReadings: ["くねん"] },
    { num: "10", reading: "じゅうねん" },
    { num: "?", reading: "なんねん" },
  ],
};

const GATSU_GUIDE: JpCounterGuide = {
  counterKanji: "月",
  examplesEn: "calendar months (January to December)",
  examplesPt: "meses do ano (janeiro a dezembro)",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "誕生日は",
    after: "です。",
    objectEn: "month",
    objectPt: "mês",
  },
  forms: [
    { num: "1", reading: "いちがつ" },
    { num: "2", reading: "にがつ" },
    { num: "3", reading: "さんがつ" },
    { num: "4", reading: "しがつ", irregular: true },
    { num: "5", reading: "ごがつ" },
    { num: "6", reading: "ろくがつ" },
    { num: "7", reading: "しちがつ", irregular: true },
    { num: "8", reading: "はちがつ" },
    { num: "9", reading: "くがつ", irregular: true },
    { num: "10", reading: "じゅうがつ" },
    { num: "?", reading: "なんがつ" },
  ],
};

const NICHI_GUIDE: JpCounterGuide = {
  counterKanji: "日",
  examplesEn: "days of the month (1 to 10, 14, 20, 24 are special)",
  examplesPt: "dias do mês (1 a 10, 14, 20, 24 são especiais)",
  testNums: NICHI_TEST_NUMS,
  clozePrompt: {
    before: "試験は",
    after: "です。",
    objectEn: "day",
    objectPt: "dia",
  },
  forms: [
    { num: "1", reading: "ついたち", irregular: true },
    { num: "2", reading: "ふつか", irregular: true },
    { num: "3", reading: "みっか", irregular: true },
    { num: "4", reading: "よっか", irregular: true },
    { num: "5", reading: "いつか", irregular: true },
    { num: "6", reading: "むいか", irregular: true },
    { num: "7", reading: "なのか", irregular: true },
    { num: "8", reading: "ようか", irregular: true },
    { num: "9", reading: "ここのか", irregular: true },
    { num: "10", reading: "とおか", irregular: true },
    { num: "14", reading: "じゅうよっか", irregular: true },
    { num: "20", reading: "はつか", irregular: true },
    { num: "24", reading: "にじゅうよっか", irregular: true },
    { num: "?", reading: "なんにち" },
  ],
};

const HYAKU_TEST_NUMS = ["100", "200", "300", "400", "500", "600", "700", "800", "900"];
const SEN_TEST_NUMS = ["1000", "2000", "3000", "4000", "5000", "6000", "7000", "8000", "9000"];

const HYAKU_GUIDE: JpCounterGuide = {
  counterKanji: "百",
  examplesEn: "hundreds (watch 300 さんびゃく, 600 ろっぴゃく, 800 はっぴゃく)",
  examplesPt: "centenas (atenção a 300 さんびゃく, 600 ろっぴゃく, 800 はっぴゃく)",
  testNums: HYAKU_TEST_NUMS,
  clozePrompt: {
    before: "このパンは",
    after: "円です。",
    objectEn: "yen",
    objectPt: "ienes",
  },
  forms: [
    { num: "100", reading: "ひゃく", displayKanji: "百" },
    { num: "200", reading: "にひゃく", displayKanji: "二百" },
    { num: "300", reading: "さんびゃく", displayKanji: "三百", irregular: true },
    { num: "400", reading: "よんひゃく", displayKanji: "四百" },
    { num: "500", reading: "ごひゃく", displayKanji: "五百" },
    { num: "600", reading: "ろっぴゃく", displayKanji: "六百", irregular: true },
    { num: "700", reading: "ななひゃく", displayKanji: "七百" },
    { num: "800", reading: "はっぴゃく", displayKanji: "八百", irregular: true },
    { num: "900", reading: "きゅうひゃく", displayKanji: "九百" },
  ],
};

const SEN_GUIDE: JpCounterGuide = {
  counterKanji: "千",
  examplesEn: "thousands (watch 3,000 さんぜん and 8,000 はっせん)",
  examplesPt: "milhares (atenção a 3.000 さんぜん e 8.000 はっせん)",
  testNums: SEN_TEST_NUMS,
  clozePrompt: {
    before: "その本は",
    after: "円です。",
    objectEn: "yen",
    objectPt: "ienes",
  },
  forms: [
    { num: "1000", reading: "せん", altReadings: ["いっせん"], displayKanji: "千" },
    { num: "2000", reading: "にせん", displayKanji: "二千" },
    { num: "3000", reading: "さんぜん", displayKanji: "三千", irregular: true },
    { num: "4000", reading: "よんせん", displayKanji: "四千" },
    { num: "5000", reading: "ごせん", displayKanji: "五千" },
    { num: "6000", reading: "ろくせん", displayKanji: "六千" },
    { num: "7000", reading: "ななせん", displayKanji: "七千" },
    { num: "8000", reading: "はっせん", displayKanji: "八千", irregular: true },
    { num: "9000", reading: "きゅうせん", displayKanji: "九千" },
  ],
};

const HIKI_GUIDE: JpCounterGuide = {
  counterKanji: "匹",
  examplesEn: "cats, dogs, fish, insects, small animals",
  examplesPt: "gatos, cachorros, peixes, insetos, animais pequenos",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "猫が",
    after: "います。",
    objectEn: "cats",
    objectPt: "gatos",
  },
  forms: [
    { num: "1", reading: "いっぴき", irregular: true },
    { num: "2", reading: "にひき" },
    { num: "3", reading: "さんびき", irregular: true },
    { num: "4", reading: "よんひき" },
    { num: "5", reading: "ごひき" },
    { num: "6", reading: "ろっぴき", irregular: true },
    { num: "7", reading: "ななひき" },
    { num: "8", reading: "はっぴき", irregular: true },
    { num: "9", reading: "きゅうひき" },
    { num: "10", reading: "じゅっぴき", altReadings: ["じっぴき"], irregular: true },
    { num: "?", reading: "なんびき", irregular: true },
  ],
};

const KEN_GUIDE: JpCounterGuide = {
  counterKanji: "軒",
  examplesEn: "houses, shops, restaurants, buildings",
  examplesPt: "casas, lojas, restaurantes, construções",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "この通りに店が",
    after: "あります。",
    objectEn: "shops",
    objectPt: "lojas",
  },
  forms: [
    { num: "1", reading: "いっけん", irregular: true },
    { num: "2", reading: "にけん" },
    { num: "3", reading: "さんげん", irregular: true },
    { num: "4", reading: "よんけん" },
    { num: "5", reading: "ごけん" },
    { num: "6", reading: "ろっけん", irregular: true },
    { num: "7", reading: "ななけん" },
    { num: "8", reading: "はっけん", irregular: true },
    { num: "9", reading: "きゅうけん" },
    { num: "10", reading: "じゅっけん", altReadings: ["じっけん"], irregular: true },
    { num: "?", reading: "なんげん", irregular: true },
  ],
};

const SOKU_GUIDE: JpCounterGuide = {
  counterKanji: "足",
  examplesEn: "pairs of shoes, sneakers, socks, boots",
  examplesPt: "pares de sapatos, tênis, meias, botas",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "靴を",
    after: "買いました。",
    objectEn: "pairs of shoes",
    objectPt: "pares de sapatos",
  },
  forms: [
    { num: "1", reading: "いっそく", irregular: true },
    { num: "2", reading: "にそく" },
    { num: "3", reading: "さんぞく", irregular: true },
    { num: "4", reading: "よんそく" },
    { num: "5", reading: "ごそく" },
    { num: "6", reading: "ろくそく" },
    { num: "7", reading: "ななそく" },
    { num: "8", reading: "はっそく", irregular: true },
    { num: "9", reading: "きゅうそく" },
    { num: "10", reading: "じゅっそく", altReadings: ["じっそく"], irregular: true },
    { num: "?", reading: "なんぞく", irregular: true },
  ],
};

const CHAKU_GUIDE: JpCounterGuide = {
  counterKanji: "着",
  examplesEn: "suits, coats, dresses, jackets",
  examplesPt: "ternos, casacos, vestidos, jaquetas",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "コートを",
    after: "持っています。",
    objectEn: "coats",
    objectPt: "casacos",
  },
  forms: [
    { num: "1", reading: "いっちゃく", irregular: true },
    { num: "2", reading: "にちゃく" },
    { num: "3", reading: "さんちゃく" },
    { num: "4", reading: "よんちゃく" },
    { num: "5", reading: "ごちゃく" },
    { num: "6", reading: "ろくちゃく" },
    { num: "7", reading: "ななちゃく" },
    { num: "8", reading: "はっちゃく", irregular: true },
    { num: "9", reading: "きゅうちゃく" },
    { num: "10", reading: "じゅっちゃく", altReadings: ["じっちゃく"], irregular: true },
    { num: "?", reading: "なんちゃく" },
  ],
};

const GOU_GUIDE: JpCounterGuide = {
  counterKanji: "号",
  examplesEn: "numbered trains (Shinkansen), typhoons, issues, rooms/cars",
  examplesPt: "trens numerados (Shinkansen), tufões, edições, salas/vagões",
  testNums: STANDARD_TEST_NUMS,
  clozePrompt: {
    before: "台風",
    after: "が明日九州に近づくそうです。",
    objectEn: "number (typhoon)",
    objectPt: "número (tufão)",
    questionEn: "which typhoon number",
    questionPt: "qual número (tufão)",
    formatNumEn: (num) => `Typhoon No. ${num}`,
    formatNumPt: (num) => `tufão nº ${num}`,
  },
  forms: [
    { num: "1", reading: "いちごう" },
    { num: "2", reading: "にごう" },
    { num: "3", reading: "さんごう" },
    { num: "4", reading: "よんごう" },
    { num: "5", reading: "ごごう" },
    { num: "6", reading: "ろくごう" },
    { num: "7", reading: "ななごう", altReadings: ["しちごう"] },
    { num: "8", reading: "はちごう" },
    { num: "9", reading: "きゅうごう" },
    { num: "10", reading: "じゅうごう" },
    { num: "?", reading: "なんごう" },
  ],
};

export const JP_COUNTER_GUIDES: Record<string, JpCounterGuide> = {
  "mnn-34-v-counter-ko-2ed": KO_GUIDE,
  "mnn-40-v-counter-for-small-obje-28": KO_GUIDE,
  "mnn-40-v-counter-for-long-cylin-29": HON_GUIDE,
  "mnn-40-v-counter-for-cups-glass-30": HAI_GUIDE,
  "mnn-38-v-counter-for-books-and-26": SATSU_GUIDE,
  "mnn-11-v-counter-for-flat-obj-19": MAI_GUIDE,
  "mnn-11-v-counter-for-machines-18": DAI_GUIDE,
  "mnn-11-v-people-counter-17": NIN_GUIDE,
  "mnn-11-v-times-counter-20": KAI_TIMES_GUIDE,
  "mnn-11-v-counter-hiki-appendix": HIKI_GUIDE,
  "mnn-11-v-counter-ken-appendix": KEN_GUIDE,
  "mnn-11-v-counter-soku-appendix": SOKU_GUIDE,
  "mnn-11-v-counter-chaku-appendix": CHAKU_GUIDE,
  "mnn-31-v-number-for-trains-ty-22": GOU_GUIDE,
  "mnn-3-v-th-floor-30": KAI_FLOOR_GUIDE,
  "mnn-1-v-years-old-18": SAI_GUIDE,
  "mnn-4-v-minute-s-14": FUN_GUIDE,
  "mnn-4-v-o-clock-13": JI_GUIDE,
  "mnn-11-v-hour-s-42": JIKAN_GUIDE,
  "mnn-11-v-week-s-43": SHUUKAN_GUIDE,
  "mnn-11-v-month-s-44": KAGETSU_GUIDE,
  "mnn-11-v-year-s-45": NEN_GUIDE,
  "mnn-5-v-year-31": NEN_GUIDE,
  "mnn-5-v-th-month-of-the-year-33": GATSU_GUIDE,
  "mnn-5-v-th-day-of-the-month--48": NICHI_GUIDE,
  "mnn-3-v-hundred-34": HYAKU_GUIDE,
  "mnn-3-v-thousand-35": SEN_GUIDE,
};

const COUNTER_CLOZE_PROGRESS_KEY = "nook_counter_cloze_progress_v1";

export function isCounterClozeItem(itemId: string | undefined): boolean {
  return Boolean(itemId && Object.hasOwn(JP_COUNTER_GUIDES, itemId));
}

/**
 * Deterministic Fisher-Yates shuffle keyed by `(itemId, cycleCount)` so each
 * counter drills all numbers in its set in a shuffled order without repeats,
 * and automatically reshuffles on each new cycle.
 */
export function getShuffledCounterOrder(
  itemId: string,
  testNums: string[],
  cycleCount = 0
): string[] {
  const result = [...testNums];
  if (result.length <= 1) return result;

  const seedInput = `${itemId}#${Math.max(0, Math.floor(cycleCount))}`;
  let h = 2166136261;
  for (let i = 0; i < seedInput.length; i += 1) {
    h ^= seedInput.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let state = h >>> 0;
  const nextRand = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const UNSAFE_COUNTER_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function getCounterGuide(itemId: string) {
  return Object.hasOwn(JP_COUNTER_GUIDES, itemId) ? JP_COUNTER_GUIDES[itemId] : undefined;
}

function formatEnglishOrdinal(num: string): string {
  const n = Number(num);
  if (!Number.isInteger(n)) return num;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

const MONTH_NAMES_EN: Record<string, string> = {
  "1": "January",
  "2": "February",
  "3": "March",
  "4": "April",
  "5": "May",
  "6": "June",
  "7": "July",
  "8": "August",
  "9": "September",
  "10": "October",
  "11": "November",
  "12": "December",
};

const MONTH_NAMES_PT: Record<string, string> = {
  "1": "janeiro",
  "2": "fevereiro",
  "3": "março",
  "4": "abril",
  "5": "maio",
  "6": "junho",
  "7": "julho",
  "8": "agosto",
  "9": "setembro",
  "10": "outubro",
  "11": "novembro",
  "12": "dezembro",
};

const COUNTER_HINT_OVERRIDES: Record<
  string,
  Pick<
    JpCounterClozePrompt,
    "singularEn" | "singularPt" | "questionEn" | "questionPt" | "formatNumEn" | "formatNumPt"
  >
> = {
  個: { singularEn: "egg", singularPt: "ovo" },
  本: { singularEn: "umbrella", singularPt: "guarda-chuva" },
  杯: {
    singularEn: "cup of coffee",
    singularPt: "xícara de café",
    questionPt: "quantas (xícaras de café)",
  },
  冊: { singularEn: "novel", singularPt: "romance" },
  枚: { singularEn: "stamp", singularPt: "selo" },
  台: { singularEn: "computer", singularPt: "computador" },
  人: { singularEn: "friend", singularPt: "amigo" },
  回: { singularEn: "time", singularPt: "vez", questionPt: "quantas (vezes)" },
  階: {
    questionEn: "which floor",
    questionPt: "qual andar",
    formatNumEn: (num) => `${formatEnglishOrdinal(num)} floor`,
    formatNumPt: (num) => `${num}º andar`,
  },
  歳: {
    singularEn: "year old",
    singularPt: "ano de idade",
    questionEn: "how old",
    questionPt: "quantos anos (idade)",
  },
  分: { singularEn: "minute", singularPt: "minuto" },
  時: {
    singularEn: "o'clock",
    singularPt: "hora (relógio)",
    questionEn: "what time",
    questionPt: "que horas",
  },
  時間: {
    singularEn: "hour (duration)",
    singularPt: "hora (duração)",
    questionEn: "how many hours (duration)",
    questionPt: "quantas horas (duração)",
  },
  週間: {
    singularEn: "week (duration)",
    singularPt: "semana (duração)",
    questionEn: "how many weeks (duration)",
    questionPt: "quantas semanas (duração)",
  },
  か月: {
    singularEn: "month (duration)",
    singularPt: "mês (duração)",
    questionEn: "how many months (duration)",
    questionPt: "quantos meses (duração)",
  },
  年: {
    singularEn: "year (duration)",
    singularPt: "ano (duração)",
    questionEn: "how many years (duration)",
    questionPt: "quantos anos (duração)",
  },
  月: {
    questionEn: "which month",
    questionPt: "qual mês",
    formatNumEn: (num) =>
      MONTH_NAMES_EN[num] ? `${MONTH_NAMES_EN[num]} (month ${num})` : `month ${num}`,
    formatNumPt: (num) =>
      MONTH_NAMES_PT[num] ? `${MONTH_NAMES_PT[num]} (mês ${num})` : `mês ${num}`,
  },
  日: {
    questionEn: "which day",
    questionPt: "qual dia",
    formatNumEn: (num) => `day ${num}`,
    formatNumPt: (num) => `dia ${num}`,
  },
  匹: { singularEn: "cat", singularPt: "gato" },
  軒: { singularEn: "shop", singularPt: "loja", questionPt: "quantas (lojas)" },
  足: { singularEn: "pair of shoes", singularPt: "par de sapatos" },
  着: { singularEn: "coat", singularPt: "casaco" },
};

const COUNTER_CLOZE_PROMPT_POOLS: Record<string, JpCounterClozePrompt[]> = {
  個: [
    { before: "卵を", after: "買いました。", objectEn: "eggs", objectPt: "ovos", singularEn: "egg", singularPt: "ovo" },
    { before: "りんごを", after: "買いました。", objectEn: "apples", objectPt: "maçãs", singularEn: "apple", singularPt: "maçã", questionPt: "quantas (maçãs)" },
    { before: "トマトを", after: "切りました。", objectEn: "tomatoes", objectPt: "tomates", singularEn: "tomato", singularPt: "tomate" },
    { before: "みかんを", after: "食べました。", objectEn: "tangerines", objectPt: "tangerinas", singularEn: "tangerine", singularPt: "tangerina", questionPt: "quantas (tangerinas)" },
    { before: "おにぎりを", after: "作りました。", objectEn: "rice balls", objectPt: "onigiris", singularEn: "rice ball", singularPt: "onigiri" },
    { before: "いちごを", after: "食べました。", objectEn: "strawberries", objectPt: "morangos", singularEn: "strawberry", singularPt: "morango" },
    { before: "あめを", after: "もらいました。", objectEn: "candies", objectPt: "balas", singularEn: "candy", singularPt: "bala", questionPt: "quantas (balas)" },
    { before: "クッキーを", after: "食べました。", objectEn: "cookies", objectPt: "biscoitos", singularEn: "cookie", singularPt: "biscoito" },
    { before: "消しゴムを", after: "買いました。", objectEn: "erasers", objectPt: "borrachas", singularEn: "eraser", singularPt: "borracha", questionPt: "quantas (borrachas)" },
    { before: "小さい箱が", after: "あります。", objectEn: "small boxes", objectPt: "caixinhas", singularEn: "small box", singularPt: "caixinha", questionPt: "quantas (caixinhas)" },
    { before: "ケーキを", after: "買いました。", objectEn: "cakes", objectPt: "bolos", singularEn: "cake", singularPt: "bolo" },
  ],
  本: [
    { before: "傘を", after: "持っています。", objectEn: "umbrellas", objectPt: "guarda-chuvas", singularEn: "umbrella", singularPt: "guarda-chuva" },
    { before: "ペンを", after: "買いました。", objectEn: "pens", objectPt: "canetas", singularEn: "pen", singularPt: "caneta", questionPt: "quantas (canetas)" },
    { before: "バナナを", after: "食べました。", objectEn: "bananas", objectPt: "bananas", singularEn: "banana", singularPt: "banana", questionPt: "quantas (bananas)" },
    { before: "鉛筆が", after: "あります。", objectEn: "pencils", objectPt: "lápis", singularEn: "pencil", singularPt: "lápis" },
    { before: "ペットボトルを", after: "買いました。", objectEn: "bottles", objectPt: "garrafas", singularEn: "bottle", singularPt: "garrafa", questionPt: "quantas (garrafas)" },
    { before: "にんじんを", after: "切りました。", objectEn: "carrots", objectPt: "cenouras", singularEn: "carrot", singularPt: "cenoura", questionPt: "quantas (cenouras)" },
    { before: "ネクタイを", after: "持っています。", objectEn: "neckties", objectPt: "gravatas", singularEn: "necktie", singularPt: "gravata", questionPt: "quantas (gravatas)" },
    { before: "映画を", after: "見ました。", objectEn: "movies", objectPt: "filmes", singularEn: "movie", singularPt: "filme" },
    { before: "バラを", after: "もらいました。", objectEn: "roses", objectPt: "rosas", singularEn: "rose", singularPt: "rosa", questionPt: "quantas (rosas)" },
    { before: "きゅうりを", after: "買いました。", objectEn: "cucumbers", objectPt: "pepinos", singularEn: "cucumber", singularPt: "pepino" },
    { before: "公園に木が", after: "あります。", objectEn: "trees", objectPt: "árvores", singularEn: "tree", singularPt: "árvore", questionPt: "quantas (árvores)" },
  ],
  杯: [
    { before: "コーヒーを", after: "ください。", objectEn: "cups of coffee", objectPt: "xícaras de café", singularEn: "cup of coffee", singularPt: "xícara de café", questionPt: "quantas (xícaras de café)" },
    { before: "水を", after: "飲みました。", objectEn: "glasses of water", objectPt: "copos de água", singularEn: "glass of water", singularPt: "copo de água" },
    { before: "ビールを", after: "飲みました。", objectEn: "glasses of beer", objectPt: "copos de cerveja", singularEn: "glass of beer", singularPt: "copo de cerveja" },
    { before: "お茶を", after: "飲みました。", objectEn: "cups of tea", objectPt: "xícaras de chá", singularEn: "cup of tea", singularPt: "xícara de chá", questionPt: "quantas (xícaras de chá)" },
    { before: "ラーメンを", after: "食べました。", objectEn: "bowls of ramen", objectPt: "tigelas de lámen", singularEn: "bowl of ramen", singularPt: "tigela de lámen", questionPt: "quantas (tigelas de lámen)" },
    { before: "ご飯を", after: "食べました。", objectEn: "bowls of rice", objectPt: "tigelas de arroz", singularEn: "bowl of rice", singularPt: "tigela de arroz", questionPt: "quantas (tigelas de arroz)" },
    { before: "ジュースを", after: "飲みました。", objectEn: "glasses of juice", objectPt: "copos de suco", singularEn: "glass of juice", singularPt: "copo de suco" },
    { before: "みそ汁を", after: "飲みました。", objectEn: "bowls of miso soup", objectPt: "tigelas de missoshiru", singularEn: "bowl of miso soup", singularPt: "tigela de missoshiru", questionPt: "quantas (tigelas de missoshiru)" },
    { before: "ワインを", after: "飲みました。", objectEn: "glasses of wine", objectPt: "taças de vinho", singularEn: "glass of wine", singularPt: "taça de vinho", questionPt: "quantas (taças de vinho)" },
    { before: "牛乳を", after: "飲みました。", objectEn: "glasses of milk", objectPt: "copos de leite", singularEn: "glass of milk", singularPt: "copo de leite" },
    { before: "スープを", after: "飲みました。", objectEn: "bowls of soup", objectPt: "tigelas de sopa", singularEn: "bowl of soup", singularPt: "tigela de sopa", questionPt: "quantas (tigelas de sopa)" },
  ],
  冊: [
    { before: "小説を", after: "読みました。", objectEn: "novels", objectPt: "romances", singularEn: "novel", singularPt: "romance" },
    { before: "本を", after: "借りました。", objectEn: "books", objectPt: "livros", singularEn: "book", singularPt: "livro" },
    { before: "ノートを", after: "買いました。", objectEn: "notebooks", objectPt: "cadernos", singularEn: "notebook", singularPt: "caderno" },
    { before: "雑誌を", after: "買いました。", objectEn: "magazines", objectPt: "revistas", singularEn: "magazine", singularPt: "revista", questionPt: "quantas (revistas)" },
    { before: "辞書を", after: "持っています。", objectEn: "dictionaries", objectPt: "dicionários", singularEn: "dictionary", singularPt: "dicionário" },
    { before: "マンガを", after: "読みました。", objectEn: "manga", objectPt: "mangás", singularEn: "manga", singularPt: "mangá" },
    { before: "教科書を", after: "買いました。", objectEn: "textbooks", objectPt: "livros didáticos", singularEn: "textbook", singularPt: "livro didático" },
    { before: "絵本を", after: "読みました。", objectEn: "picture books", objectPt: "livros ilustrados", singularEn: "picture book", singularPt: "livro ilustrado" },
    { before: "ガイドブックを", after: "買いました。", objectEn: "guidebooks", objectPt: "guias de viagem", singularEn: "guidebook", singularPt: "guia de viagem" },
    { before: "アルバムを", after: "作りました。", objectEn: "photo albums", objectPt: "álbuns", singularEn: "photo album", singularPt: "álbum" },
    { before: "手帳を", after: "持っています。", objectEn: "planners", objectPt: "agendas", singularEn: "planner", singularPt: "agenda", questionPt: "quantas (agendas)" },
  ],
  枚: [
    { before: "切手を", after: "買いました。", objectEn: "stamps", objectPt: "selos", singularEn: "stamp", singularPt: "selo" },
    { before: "シャツを", after: "買いました。", objectEn: "shirts", objectPt: "camisas", singularEn: "shirt", singularPt: "camisa", questionPt: "quantas (camisas)" },
    { before: "紙を", after: "ください。", objectEn: "sheets of paper", objectPt: "folhas de papel", singularEn: "sheet of paper", singularPt: "folha de papel", questionPt: "quantas (folhas de papel)" },
    { before: "お皿を", after: "洗いました。", objectEn: "plates", objectPt: "pratos", singularEn: "plate", singularPt: "prato" },
    { before: "写真を", after: "撮りました。", objectEn: "photos", objectPt: "fotos", singularEn: "photo", singularPt: "foto", questionPt: "quantas (fotos)" },
    { before: "チケットを", after: "予約しました。", objectEn: "tickets", objectPt: "ingressos", singularEn: "ticket", singularPt: "ingresso" },
    { before: "タオルを", after: "持ってきました。", objectEn: "towels", objectPt: "toalhas", singularEn: "towel", singularPt: "toalha", questionPt: "quantas (toalhas)" },
    { before: "はがきを", after: "書きました。", objectEn: "postcards", objectPt: "cartões-postais", singularEn: "postcard", singularPt: "cartão-postal" },
    { before: "Tシャツを", after: "持っています。", objectEn: "T-shirts", objectPt: "camisetas", singularEn: "T-shirt", singularPt: "camiseta", questionPt: "quantas (camisetas)" },
    { before: "パンを", after: "食べました。", objectEn: "slices of bread", objectPt: "fatias de pão", singularEn: "slice of bread", singularPt: "fatia de pão", questionPt: "quantas (fatias de pão)" },
    { before: "セーターを", after: "買いました。", objectEn: "sweaters", objectPt: "suéteres", singularEn: "sweater", singularPt: "suéter" },
  ],
  台: [
    { before: "パソコンが", after: "あります。", objectEn: "computers", objectPt: "computadores", singularEn: "computer", singularPt: "computador" },
    { before: "車を", after: "持っています。", objectEn: "cars", objectPt: "carros", singularEn: "car", singularPt: "carro" },
    { before: "自転車が", after: "あります。", objectEn: "bicycles", objectPt: "bicicletas", singularEn: "bicycle", singularPt: "bicicleta", questionPt: "quantas (bicicletas)" },
    { before: "テレビが", after: "あります。", objectEn: "TVs", objectPt: "TVs", singularEn: "TV", singularPt: "TV", questionPt: "quantas (TVs)" },
    { before: "カメラを", after: "持っています。", objectEn: "cameras", objectPt: "câmeras", singularEn: "camera", singularPt: "câmera", questionPt: "quantas (câmeras)" },
    { before: "ピアノが", after: "あります。", objectEn: "pianos", objectPt: "pianos", singularEn: "piano", singularPt: "piano" },
    { before: "エアコンが", after: "あります。", objectEn: "air conditioners", objectPt: "ares-condicionados", singularEn: "air conditioner", singularPt: "ar-condicionado" },
    { before: "プリンターが", after: "あります。", objectEn: "printers", objectPt: "impressoras", singularEn: "printer", singularPt: "impressora", questionPt: "quantas (impressoras)" },
    { before: "冷蔵庫が", after: "あります。", objectEn: "refrigerators", objectPt: "geladeiras", singularEn: "refrigerator", singularPt: "geladeira", questionPt: "quantas (geladeiras)" },
    { before: "洗濯機が", after: "あります。", objectEn: "washing machines", objectPt: "máquinas de lavar", singularEn: "washing machine", singularPt: "máquina de lavar", questionPt: "quantas (máquinas de lavar)" },
    { before: "スマホを", after: "持っています。", objectEn: "smartphones", objectPt: "celulares", singularEn: "smartphone", singularPt: "celular" },
  ],
  人: [
    { before: "友達が", after: "来ました。", objectEn: "friends", objectPt: "amigos", singularEn: "friend", singularPt: "amigo" },
    { before: "家族は", after: "です。", objectEn: "people", objectPt: "pessoas", singularEn: "person", singularPt: "pessoa", questionPt: "quantas (pessoas)" },
    { before: "学生が", after: "います。", objectEn: "students", objectPt: "estudantes", singularEn: "student", singularPt: "estudante" },
    { before: "子どもが", after: "います。", objectEn: "children", objectPt: "crianças", singularEn: "child", singularPt: "criança", questionPt: "quantas (crianças)" },
    { before: "先生が", after: "います。", objectEn: "teachers", objectPt: "professores", singularEn: "teacher", singularPt: "professor" },
    { before: "お客さんが", after: "来ました。", objectEn: "guests", objectPt: "convidados", singularEn: "guest", singularPt: "convidado" },
    { before: "兄弟が", after: "います。", objectEn: "siblings", objectPt: "irmãos", singularEn: "sibling", singularPt: "irmão" },
    { before: "社員が", after: "います。", objectEn: "employees", objectPt: "funcionários", singularEn: "employee", singularPt: "funcionário" },
    { before: "姉が", after: "います。", objectEn: "older sisters", objectPt: "irmãs mais velhas", singularEn: "older sister", singularPt: "irmã mais velha", questionPt: "quantas (irmãs mais velhas)" },
    { before: "医者が", after: "います。", objectEn: "doctors", objectPt: "médicos", singularEn: "doctor", singularPt: "médico" },
    { before: "店員が", after: "います。", objectEn: "shop clerks", objectPt: "atendentes", singularEn: "shop clerk", singularPt: "atendente" },
  ],
  回: [
    { before: "映画を", after: "見ました。", objectEn: "times", objectPt: "vezes", singularEn: "time", singularPt: "vez", questionPt: "quantas (vezes)" },
    { before: "日本へ", after: "行きました。", objectEn: "times", objectPt: "vezes", singularEn: "time", singularPt: "vez", questionPt: "quantas (vezes)" },
    { before: "この本を", after: "読みました。", objectEn: "times", objectPt: "vezes", singularEn: "time", singularPt: "vez", questionPt: "quantas (vezes)" },
    { before: "週に", after: "運動します。", objectEn: "times", objectPt: "vezes", singularEn: "time", singularPt: "vez", questionPt: "quantas (vezes)" },
    { before: "テストを", after: "受けました。", objectEn: "times", objectPt: "vezes", singularEn: "time", singularPt: "vez", questionPt: "quantas (vezes)" },
    { before: "パリへ", after: "行ったことがあります。", objectEn: "times", objectPt: "vezes", singularEn: "time", singularPt: "vez", questionPt: "quantas (vezes)" },
    { before: "京都へ", after: "行ったことがあります。", objectEn: "times", objectPt: "vezes", singularEn: "time", singularPt: "vez", questionPt: "quantas (vezes)" },
    { before: "月に", after: "図書館へ行きます。", objectEn: "times", objectPt: "vezes", singularEn: "time", singularPt: "vez", questionPt: "quantas (vezes)" },
    { before: "この曲を", after: "聞きました。", objectEn: "times", objectPt: "vezes", singularEn: "time", singularPt: "vez", questionPt: "quantas (vezes)" },
    { before: "日に", after: "薬を飲みます。", objectEn: "times", objectPt: "vezes", singularEn: "time", singularPt: "vez", questionPt: "quantas (vezes)" },
    { before: "電話を", after: "かけました。", objectEn: "times", objectPt: "vezes", singularEn: "time", singularPt: "vez", questionPt: "quantas (vezes)" },
  ],
  匹: [
    { before: "猫を", after: "飼っています。", objectEn: "cats", objectPt: "gatos", singularEn: "cat", singularPt: "gato" },
    { before: "犬が", after: "います。", objectEn: "dogs", objectPt: "cachorros", singularEn: "dog", singularPt: "cachorro" },
    { before: "魚を", after: "買いました。", objectEn: "fish", objectPt: "peixes", singularEn: "fish", singularPt: "peixe" },
    { before: "金魚が", after: "います。", objectEn: "goldfish", objectPt: "peixinhos dourados", singularEn: "goldfish", singularPt: "peixinho dourado" },
    { before: "虫が", after: "いました。", objectEn: "insects", objectPt: "insetos", singularEn: "insect", singularPt: "inseto" },
    { before: "ハムスターを", after: "飼っています。", objectEn: "hamsters", objectPt: "hamsters", singularEn: "hamster", singularPt: "hamster" },
    { before: "かえるが", after: "います。", objectEn: "frogs", objectPt: "sapos", singularEn: "frog", singularPt: "sapo" },
    { before: "ねずみが", after: "います。", objectEn: "mice", objectPt: "ratos", singularEn: "mouse", singularPt: "rato" },
    { before: "うさぎが", after: "います。", objectEn: "rabbits", objectPt: "coelhos", singularEn: "rabbit", singularPt: "coelho" },
    { before: "かめを", after: "飼っています。", objectEn: "turtles", objectPt: "tartarugas", singularEn: "turtle", singularPt: "tartaruga", questionPt: "quantas (tartarugas)" },
    { before: "子犬が", after: "います。", objectEn: "puppies", objectPt: "filhotes de cachorro", singularEn: "puppy", singularPt: "filhote de cachorro" },
  ],
  軒: [
    { before: "近くに店が", after: "あります。", objectEn: "shops", objectPt: "lojas", singularEn: "shop", singularPt: "loja", questionPt: "quantas (lojas)" },
    { before: "この通りにカフェが", after: "あります。", objectEn: "cafés", objectPt: "cafés", singularEn: "café", singularPt: "café" },
    { before: "駅の前にレストランが", after: "あります。", objectEn: "restaurants", objectPt: "restaurantes", singularEn: "restaurant", singularPt: "restaurante" },
    { before: "あそこに家が", after: "あります。", objectEn: "houses", objectPt: "casas", singularEn: "house", singularPt: "casa", questionPt: "quantas (casas)" },
    { before: "角にパン屋が", after: "あります。", objectEn: "bakeries", objectPt: "padarias", singularEn: "bakery", singularPt: "padaria", questionPt: "quantas (padarias)" },
    { before: "近くに本屋が", after: "あります。", objectEn: "bookstores", objectPt: "livrarias", singularEn: "bookstore", singularPt: "livraria", questionPt: "quantas (livrarias)" },
    { before: "近くにスーパーが", after: "あります。", objectEn: "supermarkets", objectPt: "supermercados", singularEn: "supermarket", singularPt: "supermercado" },
    { before: "この町にホテルが", after: "あります。", objectEn: "hotels", objectPt: "hotéis", singularEn: "hotel", singularPt: "hotel" },
    { before: "駅の近くに銀行が", after: "あります。", objectEn: "banks", objectPt: "bancos", singularEn: "bank", singularPt: "banco" },
    { before: "近くに薬局が", after: "あります。", objectEn: "pharmacies", objectPt: "farmácias", singularEn: "pharmacy", singularPt: "farmácia", questionPt: "quantas (farmácias)" },
    { before: "通りに花屋が", after: "あります。", objectEn: "flower shops", objectPt: "floriculturas", singularEn: "flower shop", singularPt: "floricultura", questionPt: "quantas (floriculturas)" },
  ],
  足: [
    { before: "靴を", after: "買いました。", objectEn: "pairs of shoes", objectPt: "pares de sapatos", singularEn: "pair of shoes", singularPt: "par de sapatos" },
    { before: "靴下を", after: "買いました。", objectEn: "pairs of socks", objectPt: "pares de meias", singularEn: "pair of socks", singularPt: "par de meias" },
    { before: "スニーカーを", after: "持っています。", objectEn: "pairs of sneakers", objectPt: "pares de tênis", singularEn: "pair of sneakers", singularPt: "par de tênis" },
    { before: "ブーツを", after: "持っています。", objectEn: "pairs of boots", objectPt: "pares de botas", singularEn: "pair of boots", singularPt: "par de botas" },
    { before: "スリッパが", after: "あります。", objectEn: "pairs of slippers", objectPt: "pares de chinelos", singularEn: "pair of slippers", singularPt: "par de chinelos" },
    { before: "サンダルを", after: "買いました。", objectEn: "pairs of sandals", objectPt: "pares de sandálias", singularEn: "pair of sandals", singularPt: "par de sandálias" },
    { before: "運動靴を", after: "持っています。", objectEn: "pairs of running shoes", objectPt: "pares de tênis de corrida", singularEn: "pair of running shoes", singularPt: "par de tênis de corrida" },
    { before: "長靴を", after: "買いました。", objectEn: "pairs of rain boots", objectPt: "pares de galochas", singularEn: "pair of rain boots", singularPt: "par de galochas" },
    { before: "革靴を", after: "持っています。", objectEn: "pairs of leather shoes", objectPt: "pares de sapatos de couro", singularEn: "pair of leather shoes", singularPt: "par de sapatos de couro" },
    { before: "ハイヒールを", after: "持っています。", objectEn: "pairs of high heels", objectPt: "pares de salto alto", singularEn: "pair of high heels", singularPt: "par de salto alto" },
    { before: "ルームシューズを", after: "買いました。", objectEn: "pairs of house shoes", objectPt: "pares de pantufas", singularEn: "pair of house shoes", singularPt: "par de pantufas" },
  ],
  着: [
    { before: "コートを", after: "持っています。", objectEn: "coats", objectPt: "casacos", singularEn: "coat", singularPt: "casaco" },
    { before: "スーツを", after: "買いました。", objectEn: "suits", objectPt: "ternos", singularEn: "suit", singularPt: "terno" },
    { before: "ワンピースを", after: "買いました。", objectEn: "dresses", objectPt: "vestidos", singularEn: "dress", singularPt: "vestido" },
    { before: "ジャケットを", after: "持っています。", objectEn: "jackets", objectPt: "jaquetas", singularEn: "jacket", singularPt: "jaqueta", questionPt: "quantas (jaquetas)" },
    { before: "着物を", after: "持っています。", objectEn: "kimonos", objectPt: "quimonos", singularEn: "kimono", singularPt: "quimono" },
    { before: "パジャマを", after: "買いました。", objectEn: "sets of pajamas", objectPt: "pijamas", singularEn: "set of pajamas", singularPt: "pijama" },
    { before: "ドレスを", after: "持っています。", objectEn: "dresses", objectPt: "vestidos de festa", singularEn: "dress", singularPt: "vestido de festa" },
    { before: "ジャンパーを", after: "買いました。", objectEn: "windbreakers", objectPt: "corta-ventos", singularEn: "windbreaker", singularPt: "corta-vento" },
    { before: "浴衣を", after: "持っています。", objectEn: "yukatas", objectPt: "yukatas", singularEn: "yukata", singularPt: "yukata" },
    { before: "水着を", after: "買いました。", objectEn: "swimsuits", objectPt: "trajes de banho", singularEn: "swimsuit", singularPt: "traje de banho" },
    { before: "制服を", after: "持っています。", objectEn: "uniforms", objectPt: "uniformes", singularEn: "uniform", singularPt: "uniforme" },
  ],
  号: [
    {
      before: "台風",
      after: "が明日九州に近づくそうです。",
      objectEn: "number (typhoon)",
      objectPt: "número (tufão)",
      questionEn: "which typhoon number",
      questionPt: "qual número (tufão)",
      formatNumEn: (num) => `Typhoon No. ${num}`,
      formatNumPt: (num) => `tufão nº ${num}`,
    },
    {
      before: "のぞみ",
      after: "で大阪へ行きます。",
      objectEn: "number (train)",
      objectPt: "número (trem)",
      questionEn: "which train number",
      questionPt: "qual número (trem)",
      formatNumEn: (num) => `Nozomi No. ${num}`,
      formatNumPt: (num) => `Nozomi nº ${num}`,
    },
    {
      before: "ひかり",
      after: "はもうすぐ出発します。",
      objectEn: "number (train)",
      objectPt: "número (trem)",
      questionEn: "which train number",
      questionPt: "qual número (trem)",
      formatNumEn: (num) => `Hikari No. ${num}`,
      formatNumPt: (num) => `Hikari nº ${num}`,
    },
    {
      before: "こだま",
      after: "に乗りました。",
      objectEn: "number (train)",
      objectPt: "número (trem)",
      questionEn: "which train number",
      questionPt: "qual número (trem)",
      formatNumEn: (num) => `Kodama No. ${num}`,
      formatNumPt: (num) => `Kodama nº ${num}`,
    },
    {
      before: "はやぶさ",
      after: "の切符を予約しました。",
      objectEn: "number (train)",
      objectPt: "número (trem)",
      questionEn: "which train number",
      questionPt: "qual número (trem)",
      formatNumEn: (num) => `Hayabusa No. ${num}`,
      formatNumPt: (num) => `Hayabusa nº ${num}`,
    },
    {
      before: "台風",
      after: "で電車が止まりました。",
      objectEn: "number (typhoon)",
      objectPt: "número (tufão)",
      questionEn: "which typhoon number",
      questionPt: "qual número (tufão)",
      formatNumEn: (num) => `Typhoon No. ${num}`,
      formatNumPt: (num) => `tufão nº ${num}`,
    },
    {
      before: "さくら",
      after: "は京都に止まります。",
      objectEn: "number (train)",
      objectPt: "número (trem)",
      questionEn: "which train number",
      questionPt: "qual número (trem)",
      formatNumEn: (num) => `Sakura No. ${num}`,
      formatNumPt: (num) => `Sakura nº ${num}`,
    },
    {
      before: "あずさ",
      after: "は新宿から出ます。",
      objectEn: "number (train)",
      objectPt: "número (trem)",
      questionEn: "which train number",
      questionPt: "qual número (trem)",
      formatNumEn: (num) => `Azusa No. ${num}`,
      formatNumPt: (num) => `Azusa nº ${num}`,
    },
    {
      before: "台風",
      after: "はとても強いらしいです。",
      objectEn: "number (typhoon)",
      objectPt: "número (tufão)",
      questionEn: "which typhoon number",
      questionPt: "qual número (tufão)",
      formatNumEn: (num) => `Typhoon No. ${num}`,
      formatNumPt: (num) => `tufão nº ${num}`,
    },
    {
      before: "かがやき",
      after: "で金沢へ行きます。",
      objectEn: "number (train)",
      objectPt: "número (trem)",
      questionEn: "which train number",
      questionPt: "qual número (trem)",
      formatNumEn: (num) => `Kagayaki No. ${num}`,
      formatNumPt: (num) => `Kagayaki nº ${num}`,
    },
    {
      before: "今夜、台風",
      after: "が来るかもしれません。",
      objectEn: "number (typhoon)",
      objectPt: "número (tufão)",
      questionEn: "which typhoon number",
      questionPt: "qual número (tufão)",
      formatNumEn: (num) => `Typhoon No. ${num}`,
      formatNumPt: (num) => `tufão nº ${num}`,
    },
  ],
};

function selectCounterClozePrompt(
  itemId: string,
  guide: JpCounterGuide,
  stepIndex: number,
  cycleCount: number
): JpCounterClozePrompt {
  const pool = Object.hasOwn(COUNTER_CLOZE_PROMPT_POOLS, guide.counterKanji)
    ? COUNTER_CLOZE_PROMPT_POOLS[guide.counterKanji]
    : undefined;
  if (!pool || pool.length <= 1) return guide.clozePrompt;
  const indices = pool.map((_, idx) => String(idx));
  const shuffledIndices = getShuffledCounterOrder(`${itemId}:prompt`, indices, cycleCount);
  const pickedIdx = Number(shuffledIndices[stepIndex % shuffledIndices.length]);
  return pool[pickedIdx] ?? guide.clozePrompt;
}

export function getCounterClozeStep(
  itemId: string,
  stepIndex: number,
  cycleCount = 0
): CounterClozeStep | null {
  const guide = getCounterGuide(itemId);
  if (!guide || guide.testNums.length === 0) return null;
  const order = getShuffledCounterOrder(itemId, guide.testNums, cycleCount);
  const safeIdx = ((Math.floor(stepIndex) % order.length) + order.length) % order.length;
  const num = order[safeIdx];
  const form = guide.forms.find((f) => f.num === num);
  if (!form) return null;

  const displayKanji =
    form.displayKanji ?? (num === "?" ? `何${guide.counterKanji}` : `${num}${guide.counterKanji}`);
  const acceptedAnswers = Array.from(
    new Set([form.reading, ...(form.altReadings ?? []), displayKanji])
  );
  const hasPromptPool = Object.hasOwn(COUNTER_CLOZE_PROMPT_POOLS, guide.counterKanji);
  const basePrompt = selectCounterClozePrompt(itemId, guide, safeIdx, cycleCount);
  const override =
    !hasPromptPool && Object.hasOwn(COUNTER_HINT_OVERRIDES, guide.counterKanji)
      ? COUNTER_HINT_OVERRIDES[guide.counterKanji]
      : undefined;
  const prompt = override ? { ...override, ...basePrompt } : basePrompt;
  const hintEn =
    num === "?"
      ? (prompt.questionEn ?? `how many (${prompt.objectEn})`)
      : prompt.formatNumEn
        ? prompt.formatNumEn(num)
        : num === "1" && prompt.singularEn
          ? `1 ${prompt.singularEn}`
          : `${num} ${prompt.objectEn}`;
  const hintPt =
    num === "?"
      ? (prompt.questionPt ?? `quantos (${prompt.objectPt})`)
      : prompt.formatNumPt
        ? prompt.formatNumPt(num)
        : num === "1" && prompt.singularPt
          ? `1 ${prompt.singularPt}`
          : `${num} ${prompt.objectPt}`;

  return {
    num,
    reading: form.reading,
    displayKanji,
    acceptedAnswers,
    before: basePrompt.before,
    after: basePrompt.after,
    hintEn,
    hintPt,
    stepIndex: safeIdx,
    stepNumber: safeIdx + 1,
    totalSteps: order.length,
    irregular: Boolean(form.irregular),
  };
}

export function readCounterClozeProgress(itemId: string): CounterClozeProgress {
  if (typeof window === "undefined") {
    return { stepIndex: 0, cycledOnce: false, cycleCount: 0 };
  }
  try {
    const raw = window.localStorage.getItem(COUNTER_CLOZE_PROGRESS_KEY);
    if (!raw) return { stepIndex: 0, cycledOnce: false, cycleCount: 0 };
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { stepIndex: 0, cycledOnce: false, cycleCount: 0 };
    }
    const record = parsed as Record<string, unknown>;
    const entry = (Object.hasOwn(record, itemId) ? record[itemId] : undefined) as
      | { stepIndex?: unknown; cycledOnce?: unknown; cycleCount?: unknown }
      | undefined;
    const stepIndex =
      typeof entry?.stepIndex === "number" && Number.isInteger(entry.stepIndex) && entry.stepIndex >= 0
        ? entry.stepIndex
        : 0;
    const cycleCount =
      typeof entry?.cycleCount === "number" && Number.isInteger(entry.cycleCount) && entry.cycleCount >= 0
        ? entry.cycleCount
        : 0;
    return {
      stepIndex,
      cycledOnce: Boolean(entry?.cycledOnce),
      cycleCount,
    };
  } catch {
    return { stepIndex: 0, cycledOnce: false, cycleCount: 0 };
  }
}

export function writeCounterClozeProgress(
  itemId: string,
  progress: CounterClozeProgress
): void {
  if (typeof window === "undefined" || UNSAFE_COUNTER_KEYS.has(itemId)) return;
  try {
    const raw = window.localStorage.getItem(COUNTER_CLOZE_PROGRESS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : {};
    const map: Record<string, CounterClozeProgress> =
      parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Record<string, CounterClozeProgress>)
        : {};
    map[itemId] = progress;
    window.localStorage.setItem(COUNTER_CLOZE_PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export function resolveCounterClozeProgress(
  itemId: string,
  reviewState?: { fsrsCard?: { reps?: number }; lapseCount?: number } | null
): CounterClozeProgress {
  const local = readCounterClozeProgress(itemId);
  const guide = getCounterGuide(itemId);
  if (!guide || guide.testNums.length === 0 || !reviewState) return local;
  const totalNums = guide.testNums.length;
  const localTotal = (local.cycleCount ?? 0) * totalNums + local.stepIndex;
  const syncedRights = Math.max(
    0,
    (reviewState.fsrsCard?.reps ?? 0) - (reviewState.lapseCount ?? 0)
  );
  if (syncedRights <= localTotal) return local;
  return {
    stepIndex: syncedRights % totalNums,
    cycledOnce: local.cycledOnce || syncedRights >= totalNums,
    cycleCount: Math.floor(syncedRights / totalNums),
  };
}

export function advanceCounterClozeProgress(
  itemId: string,
  reviewState?: { fsrsCard?: { reps?: number }; lapseCount?: number } | null
): CounterClozeProgress {
  const guide = getCounterGuide(itemId);
  if (!guide || guide.testNums.length === 0) {
    return { stepIndex: 0, cycledOnce: true, cycleCount: 0 };
  }
  const current = resolveCounterClozeProgress(itemId, reviewState);
  const nextRaw = current.stepIndex + 1;
  const wrapped = nextRaw >= guide.testNums.length;
  const next: CounterClozeProgress = {
    stepIndex: wrapped ? 0 : nextRaw,
    cycledOnce: current.cycledOnce || wrapped,
    cycleCount: (current.cycleCount ?? 0) + (wrapped ? 1 : 0),
  };
  writeCounterClozeProgress(itemId, next);
  return next;
}
