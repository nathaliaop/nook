import type { GrammarNudgeLink } from "@/lib/curriculum-context";

export type JpPromptToken =
  | { text: string }
  | { word: string; reading: string; meaning: string; meaningPt: string };

export type GrammarNudge = GrammarNudgeLink;

export interface StructuredJpEssayPrompt {
  tokens: JpPromptToken[];
  nudges: GrammarNudge[];
}

export interface StructuredFrEssayPrompt {
  text: string;
  nudges: GrammarNudge[];
}

export const JP_ESSAY_PROMPTS: StructuredJpEssayPrompt[] = [
  // 1. Original — recent small trouble & resolution
  {
    tokens: [
      { word: "最近", reading: "さいきん", meaning: "recently, lately", meaningPt: "recentemente, ultimamente" },
      { text: "あった" },
      { word: "少し", reading: "すこし", meaning: "a little, slightly", meaningPt: "um pouco" },
      { word: "困った", reading: "こまった", meaning: "troubling, difficult (from 困る)", meaningPt: "difícil, que deu trabalho (de 困る)" },
      { word: "出来事", reading: "できごと", meaning: "incident, event, happening", meaningPt: "acontecimento, episódio" },
      { text: "と、どう" },
      { word: "解決", reading: "かいけつ", meaning: "solution, resolution (〜する: to solve)", meaningPt: "solução, resolução (〜する: resolver)" },
      { text: "したかについて" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜てしまいました", unitId: "mnn-29", unitCode: "MNN L29" },
      { label: "〜たほうがいいです", unitId: "mnn-32", unitCode: "MNN L32" },
    ],
  },
  // 2. Original — day off plans with friends/family
  {
    tokens: [
      { word: "休み", reading: "やすみ", meaning: "holiday, day off", meaningPt: "folga, feriado, descanso" },
      { text: "の" },
      { word: "日", reading: "ひ", meaning: "day", meaningPt: "dia" },
      { text: "に" },
      { word: "友達", reading: "ともだち", meaning: "friend", meaningPt: "amigo(a)" },
      { text: "や" },
      { word: "家族", reading: "かぞく", meaning: "family", meaningPt: "família" },
      { text: "とどこへ" },
      { word: "行きたい", reading: "いきたい", meaning: "want to go (from 行く)", meaningPt: "quer ir (de 行く)" },
      { text: "ですか。" },
      { word: "予定", reading: "よてい", meaning: "plan, schedule", meaningPt: "plano, programação" },
      { text: "や" },
      { word: "理由", reading: "りゆう", meaning: "reason", meaningPt: "motivo, razão" },
      { text: "を" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜ようと思っています", unitId: "mnn-31", unitCode: "MNN L31" },
      { label: "もし〜たら", unitId: "mnn-25", unitCode: "MNN L25" },
    ],
  },
  // 3. Original — small daily habit
  {
    tokens: [
      { word: "毎日", reading: "まいにち", meaning: "every day", meaningPt: "todos os dias" },
      { word: "続けている", reading: "つづけている", meaning: "continuing, keeping up (from 続ける)", meaningPt: "mantendo, continuando (de 続ける)" },
      { word: "小さな", reading: "ちいさな", meaning: "small, little", meaningPt: "pequeno(a)" },
      { word: "習慣", reading: "しゅうかん", meaning: "habit, custom", meaningPt: "hábito, costume" },
      { text: "について" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜ようにしています", unitId: "mnn-36", unitCode: "MNN L36" },
      { label: "〜ながら", unitId: "mnn-28", unitCode: "MNN L28" },
    ],
  },
  // 4. Original — recent movie or book
  {
    tokens: [
      { word: "最近", reading: "さいきん", meaning: "recently, lately", meaningPt: "recentemente, ultimamente" },
      { word: "見た", reading: "みた", meaning: "watched, saw (from 見る)", meaningPt: "assistiu, viu (de 見る)" },
      { word: "映画", reading: "えいが", meaning: "movie, film", meaningPt: "filme" },
      { text: "や" },
      { word: "読んだ", reading: "よんだ", meaning: "read (past of 読む)", meaningPt: "leu (passado de 読む)" },
      { word: "本", reading: "ほん", meaning: "book", meaningPt: "livro" },
      { text: "について" },
      { word: "紹介", reading: "しょうかい", meaning: "introduction (〜する: to introduce)", meaningPt: "apresentação (〜する: apresentar, indicar)" },
      { text: "してください。" },
    ],
    nudges: [
      { label: "〜と思います", unitId: "mnn-21", unitCode: "MNN L21" },
      { label: "〜ので", unitId: "mnn-39", unitCode: "MNN L39" },
    ],
  },
  // 5. Original — future dream or challenge
  {
    tokens: [
      { word: "将来", reading: "しょうらい", meaning: "future", meaningPt: "futuro" },
      { text: "の" },
      { word: "夢", reading: "ゆめ", meaning: "dream", meaningPt: "sonho" },
      { text: "や、これから" },
      { word: "挑戦", reading: "ちょうせん", meaning: "challenge (〜する: to try / take on)", meaningPt: "desafio (〜する: tentar, encarar um desafio)" },
      { text: "したいことについて" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜つもりです・予定です", unitId: "mnn-31", unitCode: "MNN L31" },
      { label: "〜ために", unitId: "mnn-42", unitCode: "MNN L42" },
    ],
  },
  // 6. Food & memorable dish
  {
    tokens: [
      { text: "あなたにとって" },
      { word: "一番", reading: "いちばん", meaning: "most, number one", meaningPt: "mais, em primeiro lugar" },
      { word: "思い出", reading: "おもいで", meaning: "memory, recollection", meaningPt: "lembrança, memória afetiva" },
      { text: "に" },
      { word: "残っている", reading: "のこっている", meaning: "remaining, staying (from 残る)", meaningPt: "que ficou marcado, que permanece (de 残る)" },
      { word: "料理", reading: "りょうり", meaning: "dish, cooking, cuisine", meaningPt: "prato, comida, culinária" },
      { text: "は" },
      { word: "何", reading: "なん", meaning: "what", meaningPt: "o quê, qual" },
      { text: "ですか。" },
      { word: "誰", reading: "だれ", meaning: "who", meaningPt: "quem" },
      { text: "と" },
      { word: "食べた", reading: "たべた", meaning: "ate (past of 食べる)", meaningPt: "comeu (passado de 食べる)" },
      { text: "か、どんな" },
      { word: "味", reading: "あじ", meaning: "taste, flavor", meaningPt: "sabor, gosto" },
      { text: "だったかも" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜たことがあります", unitId: "mnn-19", unitCode: "MNN L19" },
      { label: "〜とき", unitId: "mnn-23", unitCode: "MNN L23" },
    ],
  },
  // 7. Favorite season
  {
    tokens: [
      { word: "一年", reading: "いちねん", meaning: "one year, the whole year", meaningPt: "um ano, o ano inteiro" },
      { text: "の" },
      { word: "中", reading: "なか", meaning: "inside, among", meaningPt: "dentro, entre" },
      { text: "で" },
      { word: "一番", reading: "いちばん", meaning: "most, best", meaningPt: "mais, preferido(a)" },
      { word: "好きな", reading: "すきな", meaning: "favorite, liked", meaningPt: "favorito(a), de que mais gosta" },
      { word: "季節", reading: "きせつ", meaning: "season of the year", meaningPt: "estação do ano" },
      { text: "はいつですか。その" },
      { word: "季節", reading: "きせつ", meaning: "season of the year", meaningPt: "estação do ano" },
      { text: "にすることや、" },
      { word: "好きな", reading: "すきな", meaning: "liked, favorite", meaningPt: "de que gosta" },
      { word: "理由", reading: "りゆう", meaning: "reason", meaningPt: "motivo, razão" },
      { text: "を" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜より・いちばん", unitId: "mnn-12", unitCode: "MNN L12" },
      { label: "〜たり〜たりする", unitId: "mnn-19", unitCode: "MNN L19" },
    ],
  },
  // 8. Memorable trip
  {
    tokens: [
      { word: "今まで", reading: "いままで", meaning: "until now, so far", meaningPt: "até hoje, até agora" },
      { word: "行った", reading: "いった", meaning: "went (past of 行く)", meaningPt: "foi (passado de 行く)" },
      { word: "中", reading: "なか", meaning: "among, out of", meaningPt: "entre, dentre" },
      { text: "で" },
      { word: "一番", reading: "いちばん", meaning: "most, number one", meaningPt: "mais" },
      { word: "印象", reading: "いんしょう", meaning: "impression", meaningPt: "impressão, marca" },
      { text: "に" },
      { word: "残っている", reading: "のこっている", meaning: "remaining, memorable (from 残る)", meaningPt: "que ficou marcado (de 残る)" },
      { word: "旅行", reading: "りょこう", meaning: "trip, travel", meaningPt: "viagem" },
      { text: "について" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
      { word: "次", reading: "つぎ", meaning: "next", meaningPt: "próxima vez" },
      { text: "に" },
      { word: "行く", reading: "いく", meaning: "to go", meaningPt: "ir" },
      { text: "なら、" },
      { word: "何", reading: "なに", meaning: "what", meaningPt: "o quê" },
      { text: "をしたいですか。" },
    ],
    nudges: [
      { label: "〜たことがあります", unitId: "mnn-19", unitCode: "MNN L19" },
      { label: "〜なら", unitId: "mnn-35", unitCode: "MNN L35" },
    ],
  },
  // 9. Language learning strategies
  {
    tokens: [
      { word: "外国語", reading: "がいこくご", meaning: "foreign language", meaningPt: "idioma estrangeiro" },
      { text: "を" },
      { word: "勉強", reading: "べんきょう", meaning: "study (〜する: to study)", meaningPt: "estudo (〜する: estudar)" },
      { text: "するとき、" },
      { word: "一番", reading: "いちばん", meaning: "most", meaningPt: "mais" },
      { word: "大変", reading: "たいへん", meaning: "hard, tough, challenging", meaningPt: "difícil, trabalhoso, desafiador" },
      { text: "だと" },
      { word: "感じる", reading: "かんじる", meaning: "to feel, to sense", meaningPt: "sentir, perceber" },
      { text: "ことは" },
      { word: "何", reading: "なん", meaning: "what", meaningPt: "o quê" },
      { text: "ですか。うまく" },
      { word: "続ける", reading: "つづける", meaning: "to continue, to keep up", meaningPt: "continuar, manter constância" },
      { text: "ための" },
      { word: "工夫", reading: "くふう", meaning: "creative strategy, trick, ingenuity", meaningPt: "estratégia, truque, jeito prático" },
      { text: "も" },
      { word: "教えて", reading: "おしえて", meaning: "tell, teach (て-form of 教える)", meaningPt: "conte, ensine (forma て de 教える)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜とき", unitId: "mnn-23", unitCode: "MNN L23" },
      { label: "〜ために", unitId: "mnn-42", unitCode: "MNN L42" },
    ],
  },
  // 10. Childhood memories & how you've changed
  {
    tokens: [
      { word: "子ども", reading: "こども", meaning: "child, childhood", meaningPt: "criança, infância" },
      { text: "のころ、よく" },
      { word: "遊んだ", reading: "あそんだ", meaning: "played (past of 遊ぶ)", meaningPt: "brincava, se divertia (passado de 遊ぶ)" },
      { word: "場所", reading: "ばしょ", meaning: "place, spot", meaningPt: "lugar, cantinho" },
      { text: "や" },
      { word: "夢中", reading: "むちゅう", meaning: "absorbed in, passionate about", meaningPt: "vidrado(a), mergulhado(a) em algo" },
      { text: "になっていたことはありますか。" },
      { word: "今", reading: "いま", meaning: "now, the present", meaningPt: "agora, hoje em dia" },
      { text: "と" },
      { word: "比べて", reading: "くらべて", meaning: "comparing (from 比べる)", meaningPt: "comparando (de 比べる)" },
      { word: "変わった", reading: "かわった", meaning: "changed (from 変わる)", meaningPt: "mudou (de 変わる)" },
      { text: "ことも" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜より・のほうが", unitId: "mnn-12", unitCode: "MNN L12" },
      { label: "〜ようになりました", unitId: "mnn-36", unitCode: "MNN L36" },
    ],
  },
  // 11. Tech & AI in daily life (JLPT N4-N3 opinion)
  {
    tokens: [
      { word: "最近", reading: "さいきん", meaning: "recently, these days", meaningPt: "recentemente, hoje em dia" },
      { text: "、AIや" },
      { word: "スマートフォン", reading: "すまーとふぉん", meaning: "smartphone", meaningPt: "smartphone, celular" },
      { text: "が" },
      { word: "生活", reading: "せいかつ", meaning: "daily life, living", meaningPt: "dia a dia, cotidiano" },
      { text: "に" },
      { word: "欠かせなく", reading: "かかせなく", meaning: "indispensable, essential (from 欠かす)", meaningPt: "indispensável, essencial (de 欠かす)" },
      { text: "なりました。" },
      { word: "便利", reading: "べんり", meaning: "convenient, useful", meaningPt: "prático, conveniente" },
      { text: "になった" },
      { word: "点", reading: "てん", meaning: "point, aspect", meaningPt: "ponto, aspecto" },
      { text: "と、" },
      { word: "少し", reading: "すこし", meaning: "a little, somewhat", meaningPt: "um pouco" },
      { word: "心配", reading: "しんぱい", meaning: "worry, concern", meaningPt: "preocupação, receio" },
      { text: "な" },
      { word: "点", reading: "てん", meaning: "point, aspect", meaningPt: "ponto, aspecto" },
      { text: "について" },
      { word: "意見", reading: "いけん", meaning: "opinion, view", meaningPt: "opinião, ponto de vista" },
      { text: "を" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜し、〜し", unitId: "mnn-28", unitCode: "MNN L28" },
      { label: "〜かもしれません", unitId: "mnn-32", unitCode: "MNN L32" },
    ],
  },
  // 12. Work-life balance & remote work (JLPT N3 opinion)
  {
    tokens: [
      { word: "家", reading: "いえ", meaning: "home, house", meaningPt: "casa" },
      { text: "で" },
      { word: "働く", reading: "はたらく", meaning: "to work", meaningPt: "trabalhar" },
      { text: "のと、" },
      { word: "会社", reading: "かいしゃ", meaning: "company, office", meaningPt: "empresa, escritório" },
      { text: "へ" },
      { word: "通って", reading: "かよって", meaning: "commuting (て-form of 通う)", meaningPt: "indo regularmente, se deslocando (de 通う)" },
      { word: "働く", reading: "はたらく", meaning: "to work", meaningPt: "trabalhar" },
      { text: "のと、どちらがいいと" },
      { word: "思います", reading: "おもいます", meaning: "think (from 思う)", meaningPt: "acha, pensa (de 思う)" },
      { text: "か。" },
      { word: "仕事", reading: "しごと", meaning: "work, job", meaningPt: "trabalho" },
      { text: "と" },
      { word: "休み", reading: "やすみ", meaning: "rest, time off", meaningPt: "descanso, tempo livre" },
      { text: "の" },
      { word: "バランス", reading: "ばらんす", meaning: "balance", meaningPt: "equilíbrio" },
      { text: "の" },
      { word: "取り方", reading: "とりかた", meaning: "how to maintain / strike (a balance)", meaningPt: "forma de manter / encontrar (equilíbrio)" },
      { text: "も" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜のは・〜のが", unitId: "mnn-38", unitCode: "MNN L38" },
      { label: "〜と思います", unitId: "mnn-21", unitCode: "MNN L21" },
    ],
  },
  // 13. Friendship & trust
  {
    tokens: [
      { text: "あなたにとって「" },
      { word: "本当", reading: "ほんとう", meaning: "true, real", meaningPt: "verdadeiro(a), de verdade" },
      { text: "の" },
      { word: "友達", reading: "ともだち", meaning: "friend", meaningPt: "amigo(a)" },
      { text: "」とはどんな" },
      { word: "人", reading: "ひと", meaning: "person", meaningPt: "pessoa" },
      { text: "ですか。" },
      { word: "友達", reading: "ともだち", meaning: "friend", meaningPt: "amigo(a)" },
      { text: "に" },
      { word: "助けられた", reading: "たすけられた", meaning: "was helped (passive of 助ける)", meaningPt: "foi ajudado(a) (passiva de 助ける)" },
      { word: "経験", reading: "けいけん", meaning: "experience", meaningPt: "experiência, vivência" },
      { text: "があれば、" },
      { word: "一緒", reading: "いっしょ", meaning: "together", meaningPt: "junto, também" },
      { text: "に" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜てくれました", unitId: "mnn-24", unitCode: "MNN L24" },
      {
        label: "名詞修飾 (noun-modifying clauses)",
        labelPt: "名詞修飾 (orações que modificam substantivos)",
        unitId: "mnn-22",
        unitCode: "MNN L22",
      },
    ],
  },
  // 14. Morning vs night person & daily rhythm
  {
    tokens: [
      { text: "あなたは" },
      { word: "朝型", reading: "あさがた", meaning: "morning person", meaningPt: "pessoa matutina (da manhã)" },
      { text: "ですか、" },
      { word: "夜型", reading: "よるがた", meaning: "night owl, night person", meaningPt: "pessoa noturna (da noite)" },
      { text: "ですか。" },
      { word: "理想", reading: "りそう", meaning: "ideal", meaningPt: "ideal" },
      { text: "の" },
      { word: "一日", reading: "いちにち", meaning: "a day, one full day", meaningPt: "um dia inteiro" },
      { text: "の" },
      { word: "過ごし方", reading: "すごしかた", meaning: "way of spending time", meaningPt: "jeito de passar o tempo" },
      { text: "と、" },
      { word: "現実", reading: "げんじつ", meaning: "reality", meaningPt: "realidade" },
      { text: "の" },
      { word: "生活", reading: "せいかつ", meaning: "daily life, routine", meaningPt: "rotina, vida real" },
      { text: "の" },
      { word: "違い", reading: "ちがい", meaning: "difference", meaningPt: "diferença" },
      { text: "を" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜まえに", unitId: "mnn-18", unitCode: "MNN L18" },
      { label: "〜てから", unitId: "mnn-16", unitCode: "MNN L16" },
    ],
  },
  // 15. Music & unwinding
  {
    tokens: [
      { word: "疲れた", reading: "つかれた", meaning: "got tired (from 疲れる)", meaningPt: "ficou cansado(a) (de 疲れる)" },
      { text: "ときや" },
      { word: "元気", reading: "げんき", meaning: "energy, good spirits", meaningPt: "ânimo, disposição, energia" },
      { text: "を" },
      { word: "出したい", reading: "だしたい", meaning: "want to bring out / regain (from 出す)", meaningPt: "quer recuperar / ganhar (de 出す)" },
      { text: "とき、どんな" },
      { word: "音楽", reading: "おんがく", meaning: "music", meaningPt: "música" },
      { text: "を" },
      { word: "聞いたり", reading: "きいたり", meaning: "listening to (〜たり form of 聞く)", meaningPt: "ouvir (forma 〜たり de 聞く)" },
      { text: "、どんなことをしたりしますか。" },
      { word: "理由", reading: "りゆう", meaning: "reason", meaningPt: "motivo, razão" },
      { text: "も" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜たり〜たりする", unitId: "mnn-19", unitCode: "MNN L19" },
      {
        label: "〜と (automatic result)",
        labelPt: "〜と (resultado automático)",
        unitId: "mnn-23",
        unitCode: "MNN L23",
      },
    ],
  },
  // 16. Kindness received & gratitude
  {
    tokens: [
      { text: "これまでの" },
      { word: "人生", reading: "じんせい", meaning: "life (one's whole life)", meaningPt: "vida, trajetória de vida" },
      { text: "で、" },
      { word: "誰か", reading: "だれか", meaning: "someone", meaningPt: "alguém" },
      { text: "の" },
      { word: "親切", reading: "しんせつ", meaning: "kindness, thoughtfulness", meaningPt: "gentileza, carinho" },
      { text: "に" },
      { word: "感動", reading: "かんどう", meaning: "deeply moved (〜する: to be moved)", meaningPt: "emoção, comoção (〜する: se emocionar)" },
      { text: "したことはありますか。そのとき" },
      { word: "何", reading: "なに", meaning: "what", meaningPt: "o quê" },
      { text: "があったか、どう" },
      { word: "感じた", reading: "かんじた", meaning: "felt (past of 感じる)", meaningPt: "sentiu (passado de 感じる)" },
      { text: "か" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜てもらいました", unitId: "mnn-24", unitCode: "MNN L24" },
      {
        label: "〜て (cause and emotion)",
        labelPt: "〜て (causa e emoção)",
        unitId: "mnn-39",
        unitCode: "MNN L39",
      },
    ],
  },
  // 17. Cultural differences & discoveries
  {
    tokens: [
      { word: "自分", reading: "じぶん", meaning: "oneself, one's own", meaningPt: "próprio(a), si mesmo(a)" },
      { text: "の" },
      { word: "国", reading: "くに", meaning: "country", meaningPt: "país" },
      { text: "と" },
      { word: "外国", reading: "がいこく", meaning: "foreign country", meaningPt: "outro país, exterior" },
      { text: "の" },
      { word: "文化", reading: "ぶんか", meaning: "culture", meaningPt: "cultura" },
      { text: "の" },
      { word: "違い", reading: "ちがい", meaning: "difference", meaningPt: "diferença" },
      { text: "に" },
      { word: "驚いた", reading: "おどろいた", meaning: "was surprised (past of 驚く)", meaningPt: "ficou surpreso(a) (passado de 驚く)" },
      { word: "経験", reading: "けいけん", meaning: "experience", meaningPt: "experiência" },
      { text: "はありますか。" },
      { word: "テレビ", reading: "てれび", meaning: "television, TV", meaningPt: "televisão, TV" },
      { text: "や" },
      { word: "本", reading: "ほん", meaning: "book", meaningPt: "livro" },
      { text: "で" },
      { word: "知って", reading: "しって", meaning: "learned, came to know (from 知る)", meaningPt: "descobriu, ficou sabendo (de 知る)" },
      { word: "面白い", reading: "おもしろい", meaning: "interesting, fascinating", meaningPt: "interessante, curioso" },
      { text: "と" },
      { word: "思った", reading: "おもった", meaning: "thought (past of 思う)", meaningPt: "achou, pensou (passado de 思う)" },
      { text: "ことでも" },
      { word: "構いません", reading: "かまいません", meaning: "it doesn't matter / it's fine (from 構う)", meaningPt: "não tem problema / pode ser também (de 構う)" },
      { text: "。" },
    ],
    nudges: [
      { label: "〜ても", unitId: "mnn-25", unitCode: "MNN L25" },
      {
        label: "〜そうです (hearsay)",
        labelPt: "〜そうです (ouvir dizer)",
        unitId: "mnn-47",
        unitCode: "MNN L47",
      },
    ],
  },
  // 18. Dilemma: time vs money (JLPT N3 opinion)
  {
    tokens: [
      { text: "もし「たくさんの" },
      { word: "お金", reading: "おかね", meaning: "money", meaningPt: "dinheiro" },
      { text: "」か「" },
      { word: "自由", reading: "じゆう", meaning: "free, freedom", meaningPt: "livre, liberdade" },
      { text: "な" },
      { word: "時間", reading: "じかん", meaning: "time", meaningPt: "tempo" },
      { text: "」のどちらか" },
      { word: "一つ", reading: "ひとつ", meaning: "one (thing)", meaningPt: "um (só)" },
      { text: "しか" },
      { word: "選べない", reading: "えらべない", meaning: "cannot choose (potential neg. of 選ぶ)", meaningPt: "não puder escolher (potencial neg. de 選ぶ)" },
      { text: "としたら、どちらを" },
      { word: "選びます", reading: "えらびます", meaning: "choose (from 選ぶ)", meaningPt: "escolhe (de 選ぶ)" },
      { text: "か。" },
      { word: "理由", reading: "りゆう", meaning: "reason", meaningPt: "motivo, razão" },
      { text: "を" },
      { word: "説明", reading: "せつめい", meaning: "explanation (〜する: to explain)", meaningPt: "explicação (〜する: explicar)" },
      { text: "してください。" },
    ],
    nudges: [
      { label: "もし〜たら", unitId: "mnn-25", unitCode: "MNN L25" },
      { label: "〜しか〜ません", unitId: "mnn-27", unitCode: "MNN L27" },
    ],
  },
  // 19. Learning from a mistake
  {
    tokens: [
      { word: "今まで", reading: "いままで", meaning: "so far, until now", meaningPt: "até hoje, até agora" },
      { text: "にした" },
      { word: "失敗", reading: "しっぱい", meaning: "mistake, failure", meaningPt: "erro, tropeço, falha" },
      { text: "の" },
      { word: "中", reading: "なか", meaning: "among", meaningPt: "entre" },
      { text: "で、" },
      { word: "後", reading: "あと", meaning: "later, afterward", meaningPt: "depois, mais tarde" },
      { text: "から" },
      { word: "役に立った", reading: "やくにたった", meaning: "turned out useful (from 役に立つ)", meaningPt: "acabou sendo útil, valeu a pena (de 役に立つ)" },
      { text: "ことはありますか。その" },
      { word: "経験", reading: "けいけん", meaning: "experience", meaningPt: "experiência" },
      { text: "から" },
      { word: "何", reading: "なに", meaning: "what", meaningPt: "o quê" },
      { text: "を" },
      { word: "学びました", reading: "まなびました", meaning: "learned (past of 学ぶ)", meaningPt: "aprendeu (passado de 学ぶ)" },
      { text: "か。" },
    ],
    nudges: [
      { label: "〜てしまいました", unitId: "mnn-29", unitCode: "MNN L29" },
      { label: "〜んです", unitId: "mnn-26", unitCode: "MNN L26" },
    ],
  },
  // 20. Ideal home & neighborhood
  {
    tokens: [
      { word: "将来", reading: "しょうらい", meaning: "future", meaningPt: "futuro" },
      { text: "、どんな" },
      { word: "街", reading: "まち", meaning: "town, city, neighborhood", meaningPt: "cidade, bairro" },
      { text: "のどんな" },
      { word: "家", reading: "いえ", meaning: "house, home", meaningPt: "casa, lar" },
      { text: "に" },
      { word: "住みたい", reading: "すみたい", meaning: "want to live (from 住む)", meaningPt: "quer morar (de 住む)" },
      { text: "ですか。" },
      { word: "近く", reading: "ちかく", meaning: "nearby, neighborhood", meaningPt: "por perto, nas redondezas" },
      { text: "にあってほしいお" },
      { word: "店", reading: "みせ", meaning: "shop, store, café", meaningPt: "loja, comércio, café" },
      { text: "や" },
      { word: "場所", reading: "ばしょ", meaning: "place, spot", meaningPt: "lugar, espaço" },
      { text: "も" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜たいです・ほしい", unitId: "mnn-13", unitCode: "MNN L13" },
      { label: "〜ば", unitId: "mnn-35", unitCode: "MNN L35" },
    ],
  },
  // 21. Social media & boundaries (JLPT N3 opinion)
  {
    tokens: [
      { text: "SNSは" },
      { word: "人", reading: "ひと", meaning: "people, person", meaningPt: "pessoas" },
      { text: "とのつながりを" },
      { word: "広げて", reading: "ひろげて", meaning: "expanding, broadening (from 広げる)", meaningPt: "ampliando, aproximando (de 広げる)" },
      { text: "くれますが、" },
      { word: "疲れて", reading: "つかれて", meaning: "getting tired (from 疲れる)", meaningPt: "ficando cansado(a) (de 疲れる)" },
      { text: "しまうこともあります。SNSとどう" },
      { word: "付き合う", reading: "つきあう", meaning: "to interact with, to deal with", meaningPt: "lidar com, conviver com" },
      { text: "のがいいと" },
      { word: "思います", reading: "おもいます", meaning: "think (from 思う)", meaningPt: "acha, pensa (de 思う)" },
      { text: "か。" },
    ],
    nudges: [
      { label: "〜すぎます", unitId: "mnn-44", unitCode: "MNN L44" },
      { label: "〜たほうがいいです", unitId: "mnn-32", unitCode: "MNN L32" },
    ],
  },
  // 22. Home cooking vs eating out
  {
    tokens: [
      { word: "自分", reading: "じぶん", meaning: "oneself", meaningPt: "si mesmo(a), por conta própria" },
      { text: "で" },
      { word: "料理", reading: "りょうり", meaning: "cooking, meal", meaningPt: "comida, refeição" },
      { text: "を" },
      { word: "作る", reading: "つくる", meaning: "to make, to cook", meaningPt: "fazer, preparar" },
      { text: "のと、" },
      { word: "外食", reading: "がいしょく", meaning: "eating out (〜する: to dine out)", meaningPt: "comer fora (〜する: ir a restaurante)" },
      { text: "するのと、" },
      { word: "普段", reading: "ふだん", meaning: "usually, normally", meaningPt: "normalmente, no dia a dia" },
      { text: "はどちらが" },
      { word: "多い", reading: "おおい", meaning: "more frequent, many", meaningPt: "mais frequente" },
      { text: "ですか。" },
      { word: "最近", reading: "さいきん", meaning: "recently", meaningPt: "recentemente" },
      { word: "作って", reading: "つくって", meaning: "make (て-form of 作る)", meaningPt: "fazer, cozinhar (forma て de 作る)" },
      { text: "みたい" },
      { word: "料理", reading: "りょうり", meaning: "dish, recipe", meaningPt: "prato, receita" },
      { text: "や" },
      { word: "行って", reading: "いって", meaning: "go (て-form of 行く)", meaningPt: "ir (forma て de 行く)" },
      { text: "みたいお" },
      { word: "店", reading: "みせ", meaning: "restaurant, shop", meaningPt: "restaurante, lugar" },
      { text: "も" },
      { word: "教えて", reading: "おしえて", meaning: "tell (て-form of 教える)", meaningPt: "conte (forma て de 教える)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜てみます", unitId: "mnn-40", unitCode: "MNN L40" },
      { label: "〜やすい・にくい", unitId: "mnn-44", unitCode: "MNN L44" },
    ],
  },
  // 23. Treasured object & keepsake
  {
    tokens: [
      { text: "ずっと" },
      { word: "大切", reading: "たいせつ", meaning: "precious, cherished", meaningPt: "querido, especial, importante" },
      { text: "にしている" },
      { word: "物", reading: "もの", meaning: "thing, object", meaningPt: "objeto, coisa" },
      { text: "や、" },
      { word: "捨てられない", reading: "すてられない", meaning: "cannot throw away (potential neg. of 捨てる)", meaningPt: "não consegue jogar fora (de 捨てる)" },
      { word: "思い出", reading: "おもいで", meaning: "memory, keepsake", meaningPt: "lembrança, recordação" },
      { text: "の" },
      { word: "品", reading: "しな", meaning: "item, article", meaningPt: "item, peça" },
      { text: "はありますか。いつ" },
      { word: "手に入れた", reading: "てにいれた", meaning: "obtained, got (from 手に入れる)", meaningPt: "conseguiu, ganhou (de 手に入れる)" },
      { text: "のか、なぜ" },
      { word: "大切", reading: "たいせつ", meaning: "precious, important", meaningPt: "especial, importante" },
      { text: "なのか" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜ておきます", unitId: "mnn-30", unitCode: "MNN L30" },
      { label: "〜ので", unitId: "mnn-39", unitCode: "MNN L39" },
    ],
  },
  // 24. Environment & everyday habits (JLPT N3 opinion)
  {
    tokens: [
      { word: "環境", reading: "かんきょう", meaning: "environment", meaningPt: "meio ambiente" },
      { text: "を" },
      { word: "守る", reading: "まもる", meaning: "to protect, to preserve", meaningPt: "proteger, preservar" },
      { text: "ために、" },
      { word: "私たち", reading: "わたしたち", meaning: "we, us", meaningPt: "nós" },
      { word: "一人ひとり", reading: "ひとりひとり", meaning: "each and every person", meaningPt: "cada um de nós" },
      { text: "が" },
      { word: "毎日", reading: "まいにち", meaning: "every day", meaningPt: "todos os dias" },
      { text: "の" },
      { word: "生活", reading: "せいかつ", meaning: "daily life", meaningPt: "rotina, cotidiano" },
      { text: "でできることは" },
      { word: "何", reading: "なん", meaning: "what", meaningPt: "o quê" },
      { text: "だと" },
      { word: "思います", reading: "おもいます", meaning: "think (from 思う)", meaningPt: "acha, pensa (de 思う)" },
      { text: "か。あなたが" },
      { word: "気をつけて", reading: "きをつけて", meaning: "being careful about, paying attention to (from 気をつける)", meaningPt: "cuidando, prestando atenção em (de 気をつける)" },
      { text: "いることも" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      { label: "〜ようにしています", unitId: "mnn-36", unitCode: "MNN L36" },
      { label: "〜なければなりません", unitId: "mnn-17", unitCode: "MNN L17" },
    ],
  },
  // 25. Letter to your past self
  {
    tokens: [
      { word: "五年前", reading: "ごねんまえ", meaning: "five years ago", meaningPt: "cinco anos atrás" },
      { text: "の" },
      { word: "自分", reading: "じぶん", meaning: "oneself", meaningPt: "si mesmo(a), você mesmo(a)" },
      { text: "に" },
      { word: "手紙", reading: "てがみ", meaning: "letter", meaningPt: "carta" },
      { text: "を" },
      { word: "書ける", reading: "かける", meaning: "can write (potential of 書く)", meaningPt: "pudesse escrever (potencial de 書く)" },
      { text: "としたら、どんな" },
      { word: "言葉", reading: "ことば", meaning: "words, message", meaningPt: "palavras, recado" },
      { text: "を" },
      { word: "伝えたい", reading: "つたえたい", meaning: "want to convey / tell (from 伝える)", meaningPt: "gostaria de dizer / transmitir (de 伝える)" },
      { text: "ですか。" },
      { word: "当時", reading: "とうじ", meaning: "at that time, back then", meaningPt: "naquela época" },
      { text: "の" },
      { word: "悩み", reading: "なやみ", meaning: "worry, trouble", meaningPt: "preocupação, angústia" },
      { text: "や、" },
      { word: "今", reading: "いま", meaning: "now", meaningPt: "agora, hoje" },
      { text: "だから" },
      { word: "言える", reading: "いえる", meaning: "can say (potential of 言う)", meaningPt: "pode dizer (potencial de 言う)" },
      { text: "ことを" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      {
        label: "可能形 (potential form)",
        labelPt: "可能形 (forma potencial)",
        unitId: "mnn-27",
        unitCode: "MNN L27",
      },
      { label: "〜てもいいです", unitId: "mnn-15", unitCode: "MNN L15" },
    ],
  },
  // 26. Unexpected change of plans that turned out great
  {
    tokens: [
      { word: "準備", reading: "じゅんび", meaning: "preparation (〜する: to prepare)", meaningPt: "preparação (〜する: preparar)" },
      { text: "していた" },
      { word: "予定", reading: "よてい", meaning: "plan, schedule", meaningPt: "plano, programação" },
      { text: "が" },
      { word: "急", reading: "きゅう", meaning: "sudden (〜に: suddenly)", meaningPt: "repentino (〜に: de repente)" },
      { text: "に" },
      { word: "変わって", reading: "かわって", meaning: "changed (て-form of 変わる)", meaningPt: "mudou (forma て de 変わる)" },
      { text: "しまったのに、かえって" },
      { word: "良い", reading: "よい", meaning: "good, wonderful", meaningPt: "bom, ótimo" },
      { word: "一日", reading: "いちにち", meaning: "a day", meaningPt: "um dia" },
      { text: "になった" },
      { word: "経験", reading: "けいけん", meaning: "experience", meaningPt: "experiência" },
      { text: "はありますか。" },
      { word: "何", reading: "なに", meaning: "what", meaningPt: "o quê" },
      { text: "が" },
      { word: "起きた", reading: "おきた", meaning: "happened (past of 起きる)", meaningPt: "aconteceu (passado de 起きる)" },
      { text: "か" },
      { word: "書いて", reading: "かいて", meaning: "write (て-form of 書く)", meaningPt: "escreva (forma て de 書く)" },
      { text: "ください。" },
    ],
    nudges: [
      {
        label: "〜のに (unexpected contrast)",
        labelPt: "〜のに (contraste inesperado)",
        unitId: "mnn-45",
        unitCode: "MNN L45",
      },
      { label: "〜てあります", unitId: "mnn-30", unitCode: "MNN L30" },
    ],
  },
];

export const FR_ESSAY_PROMPTS: StructuredFrEssayPrompt[] = [
  // 0. Défi 3 U7 L3 — formal letter of concern (environment / local issue)
  {
    text: "Écrivez une lettre formelle au maire de votre ville ou au rédacteur en chef d’un journal pour lui faire part de votre inquiétude face à un problème environnemental dans votre quartier. Incluez une formule d’appel, l’objet de votre courrier, l’explication du problème (ses causes et conséquences), vos propositions ou souhaits, ainsi qu’une formule de politesse finale et une signature.",
    nudges: [
      { label: "inquiétude et peur (craindre que + subjonctif)", unitId: "defi-3-7", unitCode: "Défi 3 U7" },
      { label: "cause et conséquence", unitId: "defi-3-7", unitCode: "Défi 3 U7" },
    ],
  },
  // 1. Original — slow journalism / digital disconnection
  {
    text: "Le journalisme lent ou la déconnexion numérique : qu’en pensez-vous ?",
    nudges: [
      { label: "bien que + subjonctif", unitId: "defi-3-5", unitCode: "Défi 3 U5" },
      { label: "en + gérondif", unitId: "defi-2-8", unitCode: "Défi 2 U8" },
    ],
  },
  // 2. Original — recent routine change
  {
    text: "Racontez un changement récent dans votre routine et ce qu’il vous a apporté.",
    nudges: [
      { label: "imparfait vs passé composé", unitId: "defi-3-1", unitCode: "Défi 3 U1" },
      { label: "plus-que-parfait", unitId: "defi-3-4", unitCode: "Défi 3 U4" },
    ],
  },
  // 3. Original — big city vs nature
  {
    text: "Pensez-vous qu’il vaut mieux vivre dans une grande ville ou près de la nature ? Nuancez votre réponse.",
    nudges: [
      { label: "la mise en relief", unitId: "defi-3-2", unitCode: "Défi 3 U2" },
      { label: "si + imparfait → conditionnel", unitId: "defi-3-3", unitCode: "Défi 3 U3" },
    ],
  },
  // 4. Food & culinary memory
  {
    text: "Décrivez un plat qui vous rappelle un moment heureux ou un lieu précis. Qu’est-ce qui le rend si particulier à vos yeux ?",
    nudges: [
      { label: "pronom en et progression", unitId: "defi-2-3", unitCode: "Défi 2 U3" },
      { label: "imparfait de description", unitId: "defi-2-7", unitCode: "Défi 2 U7" },
    ],
  },
  // 5. Travel style & spontaneity
  {
    text: "Préférez-vous voyager avec un itinéraire bien préparé ou vous laisser porter par l’imprévu ? Illustrez avec un souvenir de voyage.",
    nudges: [
      { label: "pronoms y / en", unitId: "defi-2-8", unitCode: "Défi 2 U8" },
      { label: "passé composé et accords", unitId: "defi-2-1", unitCode: "Défi 2 U1" },
    ],
  },
  // 6. Books, cinema & art
  {
    text: "Parlez d’un film, d’un livre ou d’une chanson qui a marqué votre façon de voir le monde. Pourquoi le recommanderiez-vous ?",
    nudges: [
      { label: "pronom relatif dont", unitId: "defi-3-4", unitCode: "Défi 3 U4" },
      { label: "conditionnel de conseil", unitId: "defi-2-4", unitCode: "Défi 2 U4" },
    ],
  },
  // 7. Remote work & work-life balance (DELF B1/B2)
  {
    text: "Le télétravail améliore-t-il vraiment la qualité de vie ou finit-il par effacer la frontière entre vie professionnelle et vie personnelle ?",
    nudges: [
      { label: "cause et conséquence", unitId: "defi-3-7", unitCode: "Défi 3 U7" },
      { label: "ce qui / ce que / ce dont", unitId: "defi-3-8", unitCode: "Défi 3 U8" },
    ],
  },
  // 8. AI & human creativity (DELF B2)
  {
    text: "L’intelligence artificielle menace-t-elle la créativité humaine ou peut-elle devenir un véritable outil d’inspiration ? Défendez votre point de vue.",
    nudges: [
      { label: "concession (bien que / même si)", unitId: "defi-3-5", unitCode: "Défi 3 U5" },
      { label: "voix passive", unitId: "defi-3-6", unitCode: "Défi 3 U6" },
    ],
  },
  // 9. Seasons & personal rituals
  {
    text: "Quelle saison de l’année correspond le mieux à votre tempérament ? Décrivez vos petits rituels pendant cette période.",
    nudges: [
      { label: "comparatif", unitId: "defi-2-1", unitCode: "Défi 2 U1" },
      { label: "superlatif", unitId: "defi-2-2", unitCode: "Défi 2 U2" },
    ],
  },
  // 10. Friendship & lasting bonds
  {
    text: "Comment les amitiés évoluent-elles avec le temps et la distance ? Expliquez ce qui fait, selon vous, la solidité d’un lien.",
    nudges: [
      { label: "pronoms COI", unitId: "defi-2-2", unitCode: "Défi 2 U2" },
      { label: "pronoms relatifs qui / que / où", unitId: "defi-2-1", unitCode: "Défi 2 U1" },
    ],
  },
  // 11. Foreign languages & identity
  {
    text: "On dit souvent que parler une autre langue, c’est découvrir une nouvelle personnalité. Êtes-vous d’accord avec cette idée ?",
    nudges: [
      { label: "pronoms relatifs composés", unitId: "defi-3-3", unitCode: "Défi 3 U3" },
      { label: "en + gérondif", unitId: "defi-2-8", unitCode: "Défi 2 U8" },
    ],
  },
  // 12. Mindful consumption & minimalism (DELF B1/B2)
  {
    text: "Acheter moins mais mieux : est-ce un choix accessible à tout le monde aujourd’hui ? Partagez votre expérience et vos réflexions.",
    nudges: [
      { label: "comparatif et consommation", unitId: "defi-2-1", unitCode: "Défi 2 U1" },
      { label: "discours rapporté", unitId: "defi-3-6", unitCode: "Défi 3 U6" },
    ],
  },
  // 13. Childhood place & memory
  {
    text: "Évoquez un lieu de votre enfance qui n’existe plus ou qui a beaucoup changé. Quelles images et sensations vous reviennent d’abord ?",
    nudges: [
      { label: "imparfait vs passé composé", unitId: "defi-3-1", unitCode: "Défi 3 U1" },
      { label: "plus-que-parfait", unitId: "defi-3-4", unitCode: "Défi 3 U4" },
    ],
  },
  // 14. Everyday ethical dilemma (DELF B1)
  {
    text: "Faut-il toujours dire la vérité à un ami proche, même quand on risque de le blesser ? Expliquez où vous placez la limite.",
    nudges: [
      { label: "subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" },
      { label: "expression de la condition", unitId: "defi-3-7", unitCode: "Défi 3 U7" },
    ],
  },
  // 15. Stress, habits & well-being
  {
    text: "Quels petits gestes vous aident à garder votre calme lors d’une semaine chargée ? Donnez des conseils à quelqu’un qui se sent débordé.",
    nudges: [
      { label: "impératif + pronoms", unitId: "defi-2-3", unitCode: "Défi 2 U3" },
      { label: "adverbes en -ment", unitId: "defi-2-8", unitCode: "Défi 2 U8" },
    ],
  },
  // 16. Traditions & cultural transmission
  {
    text: "Y a-t-il une fête ou une tradition familiale à laquelle vous tenez particulièrement ? Expliquez pourquoi il importe de la transmettre.",
    nudges: [
      { label: "subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" },
      { label: "le but (pour que + subjonctif)", unitId: "defi-3-5", unitCode: "Défi 3 U5" },
    ],
  },
  // 17. Climate: individual vs collective action (DELF B2)
  {
    text: "Face aux défis climatiques, les gestes individuels suffisent-ils encore ou faut-il surtout transformer nos institutions ? Argumentez.",
    nudges: [
      { label: "cause et conséquence", unitId: "defi-3-7", unitCode: "Défi 3 U7" },
      { label: "la restriction (ne… que)", unitId: "defi-2-7", unitCode: "Défi 2 U7" },
    ],
  },
  // 18. Ideal neighborhood & home
  {
    text: "À quoi ressemble votre quartier idéal ? Décrivez son atmosphère, ses commerces et ce qui y rendrait la vie quotidienne agréable.",
    nudges: [
      { label: "situer dans l’espace", unitId: "defi-2-7", unitCode: "Défi 2 U7" },
      { label: "comparatif", unitId: "defi-2-1", unitCode: "Défi 2 U1" },
    ],
  },
  // 19. Future projects & five-year dreams
  {
    text: "Imaginez votre vie dans cinq ans : quels projets aimeriez-vous avoir réalisés et quelles habitudes espérez-vous conserver ?",
    nudges: [
      { label: "futur simple", unitId: "defi-2-4", unitCode: "Défi 2 U4" },
      { label: "souhait et quand + futur", unitId: "defi-2-5", unitCode: "Défi 2 U5" },
    ],
  },
  // 20. Mistake that turned into a good surprise
  {
    text: "Racontez une erreur ou un contretemps qui s’est finalement transformé en bonne surprise. Qu’avez-vous appris de cette situation ?",
    nudges: [
      { label: "passé composé (être / avoir)", unitId: "defi-2-1", unitCode: "Défi 2 U1" },
      { label: "subjonctif passé", unitId: "defi-3-5", unitCode: "Défi 3 U5" },
    ],
  },
  // 21. Social media & comparison (DELF B1/B2)
  {
    text: "Les réseaux sociaux nous rapprochent-ils réellement des autres ou encouragent-ils surtout la comparaison permanente ? Donnez votre avis.",
    nudges: [
      { label: "voix passive", unitId: "defi-3-6", unitCode: "Défi 3 U6" },
      { label: "mise en relief (ce qui / ce que)", unitId: "defi-3-8", unitCode: "Défi 3 U8" },
    ],
  },
  // 22. School vs lifelong learning (DELF B2)
  {
    text: "L’école prépare-t-elle suffisamment les jeunes à la vie adulte, ou apprend-on l’essentiel en dehors des salles de classe ?",
    nudges: [
      { label: "pronoms indéfinis", unitId: "defi-3-3", unitCode: "Défi 3 U3" },
      { label: "négation complexe", unitId: "defi-2-7", unitCode: "Défi 2 U7" },
    ],
  },
  // 23. A weekend offline
  {
    text: "Si vous deviez passer tout un week-end sans téléphone ni ordinateur, comment organiseriez-vous votre temps ? Qu’est-ce qui vous manquerait le plus ?",
    nudges: [
      { label: "si + imparfait → conditionnel", unitId: "defi-3-3", unitCode: "Défi 3 U3" },
      { label: "pronom relatif dont", unitId: "defi-3-4", unitCode: "Défi 3 U4" },
    ],
  },
  // 24. Intergenerational exchange
  {
    text: "Qu’est-ce que les plus jeunes et les plus âgés peuvent s’apprendre mutuellement aujourd’hui ? Appuyez-vous sur un exemple concret.",
    nudges: [
      { label: "expression de la volonté", unitId: "defi-3-8", unitCode: "Défi 3 U8" },
      { label: "imparfait vs passé composé", unitId: "defi-3-1", unitCode: "Défi 3 U1" },
    ],
  },
  // 25. Everyday object & personal taste
  {
    text: "Choisissez un objet banal de votre quotidien dont vous auriez du mal à vous passer. Expliquez son histoire et son utilité.",
    nudges: [
      { label: "pronoms démonstratifs", unitId: "defi-2-1", unitCode: "Défi 2 U1" },
      { label: "pronoms COI", unitId: "defi-2-2", unitCode: "Défi 2 U2" },
    ],
  },
  // 26. Portrait of someone inspiring
  {
    text: "Faites le portrait d’une personne (proche ou figure publique) dont le parcours vous inspire. Quelles qualités admirez-vous chez elle ?",
    nudges: [
      { label: "passé composé et accords", unitId: "defi-2-1", unitCode: "Défi 2 U1" },
      { label: "imparfait vs passé composé", unitId: "defi-3-1", unitCode: "Défi 3 U1" },
    ],
  },
];
