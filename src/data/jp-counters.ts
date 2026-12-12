export interface JpCounterForm {
  /** Number label: "1".."10" or "?" for 何〜 */
  num: string;
  /** Kana reading spoken & displayed */
  reading: string;
  /** True when the number triggers gemination (っ), rendaku (ば/ぱ/が/ぼ/ぽ), or a special native reading */
  irregular?: boolean;
}

export interface JpCounterGuide {
  /** Everyday example objects / uses (EN) */
  examplesEn: string;
  /** Everyday example objects / uses (PT-BR) */
  examplesPt: string;
  /** 1 to 10 plus ? (何〜) counting forms */
  forms: JpCounterForm[];
}

const KO_GUIDE: JpCounterGuide = {
  examplesEn: "eggs, apples, tomatoes, candy, stones, small boxes",
  examplesPt: "ovos, maçãs, tomates, balas, pedras, caixinhas",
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
    { num: "10", reading: "じゅっこ", irregular: true },
    { num: "?", reading: "なんこ" },
  ],
};

const HON_GUIDE: JpCounterGuide = {
  examplesEn: "umbrellas, bottles, pens, bananas, trees, trains",
  examplesPt: "guarda-chuvas, garrafas, canetas, bananas, árvores, trens",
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
    { num: "10", reading: "じゅっぽん", irregular: true },
    { num: "?", reading: "なんぼん", irregular: true },
  ],
};

const HAI_GUIDE: JpCounterGuide = {
  examplesEn: "coffee, water, beer, tea, bowls of ramen or rice",
  examplesPt: "café, água, cerveja, chá, tigelas de lámen ou arroz",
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
    { num: "10", reading: "じゅっぱい", irregular: true },
    { num: "?", reading: "なんばい", irregular: true },
  ],
};

const SATSU_GUIDE: JpCounterGuide = {
  examplesEn: "books, notebooks, magazines, dictionaries, manga",
  examplesPt: "livros, cadernos, revistas, dicionários, mangás",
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
    { num: "10", reading: "じゅっさつ", irregular: true },
    { num: "?", reading: "なんさつ" },
  ],
};

const MAI_GUIDE: JpCounterGuide = {
  examplesEn: "stamps, paper, shirts, plates, tickets, photos",
  examplesPt: "selos, folhas, camisas, pratos, bilhetes, fotos",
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
  examplesEn: "computers, cars, bicycles, TVs, appliances",
  examplesPt: "computadores, carros, bicicletas, TVs, eletrodomésticos",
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
  examplesEn: "people, family members, friends, guests",
  examplesPt: "pessoas, familiares, amigos, convidados",
  forms: [
    { num: "1", reading: "ひとり", irregular: true },
    { num: "2", reading: "ふたり", irregular: true },
    { num: "3", reading: "さんにん" },
    { num: "4", reading: "よにん", irregular: true },
    { num: "5", reading: "ごにん" },
    { num: "6", reading: "ろくにん" },
    { num: "7", reading: "ななにん" },
    { num: "8", reading: "はちにん" },
    { num: "9", reading: "きゅうにん" },
    { num: "10", reading: "じゅうにん" },
    { num: "?", reading: "なんにん" },
  ],
};

const KAI_TIMES_GUIDE: JpCounterGuide = {
  examplesEn: "times, occurrences, rounds, visits",
  examplesPt: "vezes, ocorrências, rodadas, visitas",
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
    { num: "10", reading: "じゅっかい", irregular: true },
    { num: "?", reading: "なんかい" },
  ],
};

const KAI_FLOOR_GUIDE: JpCounterGuide = {
  examplesEn: "floors, stories of a building",
  examplesPt: "andares de um prédio",
  forms: [
    { num: "1", reading: "いっかい", irregular: true },
    { num: "2", reading: "にかい" },
    { num: "3", reading: "さんがい", irregular: true },
    { num: "4", reading: "よんかい" },
    { num: "5", reading: "ごかい" },
    { num: "6", reading: "ろっかい", irregular: true },
    { num: "7", reading: "ななかい" },
    { num: "8", reading: "はっかい", irregular: true },
    { num: "9", reading: "きゅうかい" },
    { num: "10", reading: "じゅっかい", irregular: true },
    { num: "?", reading: "なんがい", irregular: true },
  ],
};

const SAI_GUIDE: JpCounterGuide = {
  examplesEn: "age in years (20 years old is はたち)",
  examplesPt: "idade em anos (20 anos é はたち)",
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
    { num: "10", reading: "じゅっさい", irregular: true },
    { num: "?", reading: "なんさい" },
  ],
};

const FUN_GUIDE: JpCounterGuide = {
  examplesEn: "minutes on the clock or duration",
  examplesPt: "minutos no relógio ou duração",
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
    { num: "10", reading: "じゅっぷん", irregular: true },
    { num: "?", reading: "なんぷん", irregular: true },
  ],
};

const JI_GUIDE: JpCounterGuide = {
  examplesEn: "o'clock, hour of the day",
  examplesPt: "horas do relógio",
  forms: [
    { num: "1", reading: "いちじ" },
    { num: "2", reading: "にじ" },
    { num: "3", reading: "さんじ" },
    { num: "4", reading: "よじ", irregular: true },
    { num: "5", reading: "ごじ" },
    { num: "6", reading: "ろくじ" },
    { num: "7", reading: "しちじ", irregular: true },
    { num: "8", reading: "はちじ" },
    { num: "9", reading: "くじ", irregular: true },
    { num: "10", reading: "じゅうじ" },
    { num: "?", reading: "なんじ" },
  ],
};

const JIKAN_GUIDE: JpCounterGuide = {
  examplesEn: "duration in hours",
  examplesPt: "duração em horas",
  forms: [
    { num: "1", reading: "いちじかん" },
    { num: "2", reading: "にじかん" },
    { num: "3", reading: "さんじかん" },
    { num: "4", reading: "よじかん", irregular: true },
    { num: "5", reading: "ごじかん" },
    { num: "6", reading: "ろくじかん" },
    { num: "7", reading: "ななじかん" },
    { num: "8", reading: "はちじかん" },
    { num: "9", reading: "くじかん", irregular: true },
    { num: "10", reading: "じゅうじかん" },
    { num: "?", reading: "なんじかん" },
  ],
};

const SHUUKAN_GUIDE: JpCounterGuide = {
  examplesEn: "duration in weeks",
  examplesPt: "duração em semanas",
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
    { num: "10", reading: "じゅっしゅうかん", irregular: true },
    { num: "?", reading: "なんしゅうかん" },
  ],
};

const KAGETSU_GUIDE: JpCounterGuide = {
  examplesEn: "duration in months",
  examplesPt: "duração em meses",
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
    { num: "10", reading: "じゅっかげつ", irregular: true },
    { num: "?", reading: "なんかげつ" },
  ],
};

const NEN_GUIDE: JpCounterGuide = {
  examplesEn: "years (duration or calendar year)",
  examplesPt: "anos (duração ou ano calendário)",
  forms: [
    { num: "1", reading: "いちねん" },
    { num: "2", reading: "にねん" },
    { num: "3", reading: "さんねん" },
    { num: "4", reading: "よねん", irregular: true },
    { num: "5", reading: "ごねん" },
    { num: "6", reading: "ろくねん" },
    { num: "7", reading: "ななねん" },
    { num: "8", reading: "はちねん" },
    { num: "9", reading: "きゅうねん" },
    { num: "10", reading: "じゅうねん" },
    { num: "?", reading: "なんねん" },
  ],
};

const GATSU_GUIDE: JpCounterGuide = {
  examplesEn: "calendar months (January to December)",
  examplesPt: "meses do ano (janeiro a dezembro)",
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
  examplesEn: "days of the month (1 to 10 use native readings)",
  examplesPt: "dias do mês (1 a 10 usam leituras nativas)",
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
    { num: "?", reading: "なんにち" },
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
};
