import type { CurriculumUnit, UnitStatus } from "@/types/nook";

export const CURRICULUM_UNITS: CurriculumUnit[] = [
  // ==================== Minna no Nihongo 1 & 2 (L1–L50; L34–L50 locked) ====================
  { id: "mnn-50", track: "mnn", language: "JP", sortOrder: 50, code: "M-L50", title: "Humble expressions (けんじょうご)" },
  { id: "mnn-49", track: "mnn", language: "JP", sortOrder: 49, code: "M-L49", title: "Respectful expressions (そんけいご)" },
  { id: "mnn-48", track: "mnn", language: "JP", sortOrder: 48, code: "M-L48", title: "Causative form (しえきけい)" },
  { id: "mnn-47", track: "mnn", language: "JP", sortOrder: 47, code: "M-L47", title: "Hearsay (〜そうです) and appearance (〜ようです)" },
  { id: "mnn-46", track: "mnn", language: "JP", sortOrder: 46, code: "M-L46", title: "〜ところです, 〜ばかり, 〜はずです" },
  { id: "mnn-45", track: "mnn", language: "JP", sortOrder: 45, code: "M-L45", title: "〜ばあいは and 〜のに (unexpected contrast)" },
  { id: "mnn-44", track: "mnn", language: "JP", sortOrder: 44, code: "M-L44", title: "〜すぎます, 〜やすい・にくい, 〜にします" },
  { id: "mnn-43", track: "mnn", language: "JP", sortOrder: 43, code: "M-L43", title: "Appearance (〜そうです) and 〜てきます" },
  { id: "mnn-42", track: "mnn", language: "JP", sortOrder: 42, code: "M-L42", title: "Purpose (〜ために, 〜のに)" },
  { id: "mnn-41", track: "mnn", language: "JP", sortOrder: 41, code: "M-L41", title: "Polite giving and receiving (いただきます・くださいます・やります)" },
  { id: "mnn-40", track: "mnn", language: "JP", sortOrder: 40, code: "M-L40", title: "Embedded questions (〜か, 〜かどうか) and 〜てみます" },
  { id: "mnn-39", track: "mnn", language: "JP", sortOrder: 39, code: "M-L39", title: "Cause and emotion (〜て, 〜ので)" },
  { id: "mnn-38", track: "mnn", language: "JP", sortOrder: 38, code: "M-L38", title: "Nominalizer の (〜のは・〜のが・〜のを)" },
  { id: "mnn-37", track: "mnn", language: "JP", sortOrder: 37, code: "M-L37", title: "Passive form (うけみけい)" },
  { id: "mnn-36", track: "mnn", language: "JP", sortOrder: 36, code: "M-L36", title: "Goal and habit (〜ように, 〜ようになります・しています)" },
  { id: "mnn-35", track: "mnn", language: "JP", sortOrder: 35, code: "M-L35", title: "Conditional form (〜ば, 〜なら)" },
  { id: "mnn-34", track: "mnn", language: "JP", sortOrder: 34, code: "M-L34", title: "〜とおりに, 〜あとで, 〜ないで" },
  { id: "mnn-33", track: "mnn", language: "JP", sortOrder: 33, code: "M-L33", title: "Imperative, prohibitive and reported speech" },
  { id: "mnn-32", track: "mnn", language: "JP", sortOrder: 32, code: "M-L32", title: "Advice (ほうがいい), probability (でしょう / かもしれません)" },
  { id: "mnn-31", track: "mnn", language: "JP", sortOrder: 31, code: "M-L31", title: "Volitional form, つもりです, 予定です" },
  { id: "mnn-30", track: "mnn", language: "JP", sortOrder: 30, code: "M-L30", title: "Transitive result (〜てあります), preparation (〜ておきます)" },
  { id: "mnn-29", track: "mnn", language: "JP", sortOrder: 29, code: "M-L29", title: "Intransitive state (〜ています), completion/regret (〜てしまいます)" },
  { id: "mnn-28", track: "mnn", language: "JP", sortOrder: 28, code: "M-L28", title: "Simultaneous actions (〜ながら), listing reasons (〜し、〜し)" },
  { id: "mnn-27", track: "mnn", language: "JP", sortOrder: 27, code: "M-L27", title: "Potential form (かのうけい), 見える・聞こえる, しか" },
  { id: "mnn-26", track: "mnn", language: "JP", sortOrder: 26, code: "M-L26", title: "Explanatory 〜んです, 〜ていただけませんか, 〜たらいいですか" },
  { id: "mnn-25", track: "mnn", language: "JP", sortOrder: 25, code: "M-L25", title: "Conditionals (〜たら) and concession (〜ても)" },
  { id: "mnn-24", track: "mnn", language: "JP", sortOrder: 24, code: "M-L24", title: "Giving and receiving favors (〜てあげます・くれます・もらいます)" },
  { id: "mnn-23", track: "mnn", language: "JP", sortOrder: 23, code: "M-L23", title: "When (〜とき) and automatic results (〜と)" },
  { id: "mnn-22", track: "mnn", language: "JP", sortOrder: 22, code: "M-L22", title: "Noun-modifying clauses" },
  { id: "mnn-21", track: "mnn", language: "JP", sortOrder: 21, code: "M-L21", title: "Quoting thoughts and speech (〜と思います・〜と言います・でしょう？)" },
  { id: "mnn-20", track: "mnn", language: "JP", sortOrder: 20, code: "M-L20", title: "Plain form (ふつうけい) in casual speech" },
  { id: "mnn-19", track: "mnn", language: "JP", sortOrder: 19, code: "M-L19", title: "Past experience (〜たことがあります) and 〜たり〜たりする" },
  { id: "mnn-18", track: "mnn", language: "JP", sortOrder: 18, code: "M-L18", title: "Dictionary form, abilities (〜ことができます), hobbies and 〜まえに" },
  { id: "mnn-17", track: "mnn", language: "JP", sortOrder: 17, code: "M-L17", title: "Nai-form, 〜ないでください, 〜なければなりません" },
  { id: "mnn-16", track: "mnn", language: "JP", sortOrder: 16, code: "M-L16", title: "Chaining actions and adjectives (て-form, 〜てから)" },
  { id: "mnn-15", track: "mnn", language: "JP", sortOrder: 15, code: "M-L15", title: "Permission (〜てもいいです) and prohibition (〜てはいけません)" },
  { id: "mnn-14", track: "mnn", language: "JP", sortOrder: 14, code: "M-L14", title: "Te-form requests (〜てください) and ongoing actions (〜ています)" },
  { id: "mnn-13", track: "mnn", language: "JP", sortOrder: 13, code: "M-L13", title: "Desires (ほしい・〜たいです) and purpose of movement (〜に行きます)" },
  { id: "mnn-12", track: "mnn", language: "JP", sortOrder: 12, code: "M-L12", title: "Past adjectives and comparisons (より・のほうが・いちばん)" },
  { id: "mnn-11", track: "mnn", language: "JP", sortOrder: 11, code: "M-L11", title: "Counters, duration and frequency" },
  { id: "mnn-10", track: "mnn", language: "JP", sortOrder: 10, code: "M-L10", title: "Existence and locations (あります・います)" },
  { id: "mnn-9", track: "mnn", language: "JP", sortOrder: 9, code: "M-L9", title: "Likes, skills and reasons (好き・上手・わかります・〜から)" },
  { id: "mnn-8", track: "mnn", language: "JP", sortOrder: 8, code: "M-L8", title: "い-adjectives and な-adjectives" },
  { id: "mnn-7", track: "mnn", language: "JP", sortOrder: 7, code: "M-L7", title: "Tools (で), giving and receiving (あげます・もらいます)" },
  { id: "mnn-6", track: "mnn", language: "JP", sortOrder: 6, code: "M-L6", title: "Direct objects (を), place of action (で), invitations (〜ませんか)" },
  { id: "mnn-5", track: "mnn", language: "JP", sortOrder: 5, code: "M-L5", title: "Movement (行きます・来ます・帰ります), transport and companions" },
  { id: "mnn-4", track: "mnn", language: "JP", sortOrder: 4, code: "M-L4", title: "Time, days of the week and past polite verbs" },
  { id: "mnn-3", track: "mnn", language: "JP", sortOrder: 3, code: "M-L3", title: "Places (ここ・そこ・あそこ) and prices" },
  { id: "mnn-2", track: "mnn", language: "JP", sortOrder: 2, code: "M-L2", title: "Demonstratives (これ・それ・あれ) and possession (の)" },
  { id: "mnn-1", track: "mnn", language: "JP", sortOrder: 1, code: "M-L1", title: "Introductions (〜は〜です・も・の)" },

  // ==================== Basic Kanji Book Vol. 1 (L1–L22) ====================
  { id: "bkb-22", track: "bkb", language: "JP", sortOrder: 22, code: "K-L22", title: "Academic fields and society (政・治・経・済・歴・史・育・化・理・科・数・医)" },
  { id: "bkb-21", track: "bkb", language: "JP", sortOrder: 21, code: "K-L21", title: "Study and する-verbs (練・習・勉・強・研・究・留・質・問・題・答・宿)" },
  { id: "bkb-20", track: "bkb", language: "JP", sortOrder: 20, code: "K-L20", title: "Municipalities and geography (市・町・村・区・都・府・県・島・京・様)" },
  { id: "bkb-19", track: "bkb", language: "JP", sortOrder: 19, code: "K-L19", title: "Places and addresses (地・鉄・工・場・図・館・公・園・住・所・番・号)" },
  { id: "bkb-18", track: "bkb", language: "JP", sortOrder: 18, code: "K-L18", title: "Directions and buildings (右・左・東・西・北・南・外・内・部・駅・社・院)" },
  { id: "bkb-17", track: "bkb", language: "JP", sortOrder: 17, code: "K-L17", title: "Movement verbs (出・入・乗・降・着・渡・通・走・歩・止・動・働)" },
  { id: "bkb-16", track: "bkb", language: "JP", sortOrder: 16, code: "K-L16", title: "Adjectives II (元・気・有・名・親・切・便・利・不・若・早・忙)" },
  { id: "bkb-15", track: "bkb", language: "JP", sortOrder: 15, code: "K-L15", title: "Relationships and family (友・父・母・兄・姉・弟・妹・夫・妻・彼・主・奥)" },
  { id: "bkb-14", track: "bkb", language: "JP", sortOrder: 14, code: "K-L14", title: "Radicals IV (近・遠・速・遅・道・青・晴・静・寺・持・荷・歌)" },
  { id: "bkb-13", track: "bkb", language: "JP", sortOrder: 13, code: "K-L13", title: "Radicals III (広・店・度・病・疲・痛・屋・国・回・困・開・閉)" },
  { id: "bkb-12", track: "bkb", language: "JP", sortOrder: 12, code: "K-L12", title: "Radicals II (宅・客・室・家・英・薬・会・今・雪・雲・電・売)" },
  { id: "bkb-11", track: "bkb", language: "JP", sortOrder: 11, code: "K-L11", title: "Radicals I (作・泳・油・海・酒・待・校・時・言・計・語・飯)" },
  { id: "bkb-10", track: "bkb", language: "JP", sortOrder: 10, code: "K-L10", title: "Time and days (朝・昼・夜・晩・夕・方・午・前・後・毎・週・曜)" },
  { id: "bkb-9", track: "bkb", language: "JP", sortOrder: 9, code: "K-L9", title: "Verbs I (行・来・帰・食・飲・見・聞・読・書・話・買・教)" },
  { id: "bkb-8", track: "bkb", language: "JP", sortOrder: 8, code: "K-L8", title: "Adjectives I (新・古・長・短・高・安・低・暗・多・少)" },
  { id: "bkb-7", track: "bkb", language: "JP", sortOrder: 7, code: "K-L7", title: "Pictographs IV (花・茶・肉・文・字・物・牛・馬・鳥・魚)" },
  { id: "bkb-6", track: "bkb", language: "JP", sortOrder: 6, code: "K-L6", title: "Pictographs III (目・耳・手・足・雨・竹・米・貝・石・糸)" },
  { id: "bkb-5", track: "bkb", language: "JP", sortOrder: 5, code: "K-L5", title: "Compound kanji (明・休・体・好・男・林・森・間・畑・岩)" },
  { id: "bkb-4", track: "bkb", language: "JP", sortOrder: 4, code: "K-L4", title: "Symbols and size (上・下・中・大・小・本・半・分・力・何)" },
  { id: "bkb-3", track: "bkb", language: "JP", sortOrder: 3, code: "K-L3", title: "Numbers (一・二・三・四・五・六・七・八・九・十・百・千・万・円・年)" },
  { id: "bkb-2", track: "bkb", language: "JP", sortOrder: 2, code: "K-L2", title: "Pictographs II (火・水・金・土・子・女・学・生・先・私)" },
  { id: "bkb-1", track: "bkb", language: "JP", sortOrder: 1, code: "K-L1", title: "Pictographs I (日・月・木・山・川・田・人・口・車・門)" },

  // ==================== Kana (Hiragana H-L1–H-L5 & Katakana H-L6–H-L10; H-L1–H-L5 for admin) ====================
  { id: "kana-k5", track: "kana", language: "JP", sortOrder: 10, code: "H-L10", title: "ラ and ワ families + ン (ラ・リ・ル・レ・ロ・ワ・ヲ・ン)" },
  { id: "kana-k4", track: "kana", language: "JP", sortOrder: 9, code: "H-L9", title: "マ and ヤ families (マ・ミ・ム・メ・モ・ヤ・ユ・ヨ)" },
  { id: "kana-k3", track: "kana", language: "JP", sortOrder: 8, code: "H-L8", title: "ナ and ハ families (ナ・ニ・ヌ・ネ・ノ・ハ・ヒ・フ・ヘ・ホ)" },
  { id: "kana-k2", track: "kana", language: "JP", sortOrder: 7, code: "H-L7", title: "サ and タ families (サ・シ・ス・セ・ソ・タ・チ・ツ・テ・ト)" },
  { id: "kana-k1", track: "kana", language: "JP", sortOrder: 6, code: "H-L6", title: "ア and カ families (ア・イ・ウ・エ・オ・カ・キ・ク・ケ・コ)" },
  { id: "kana-h5", track: "kana", language: "JP", sortOrder: 5, code: "H-L5", title: "ら and わ families + ん (ら・り・る・れ・ろ・わ・を・ん)" },
  { id: "kana-h4", track: "kana", language: "JP", sortOrder: 4, code: "H-L4", title: "ま and や families (ま・み・む・め・も・や・ゆ・よ)" },
  { id: "kana-h3", track: "kana", language: "JP", sortOrder: 3, code: "H-L3", title: "な and は families (な・に・ぬ・ね・の・は・ひ・ふ・へ・ほ)" },
  { id: "kana-h2", track: "kana", language: "JP", sortOrder: 2, code: "H-L2", title: "さ and た families (さ・し・す・せ・そ・た・ち・つ・て・と)" },
  { id: "kana-h1", track: "kana", language: "JP", sortOrder: 1, code: "H-L1", title: "あ and か families (あ・い・う・え・お・か・き・く・け・こ)" },

  // ==================== Défi 1–3 (A1 → B1) ====================
  { id: "defi-3-9", track: "defi", language: "FR", sortOrder: 39, code: "D3-U9", title: "Êtres différents (conditionnel passé, hypothèse au passé, nécessité, avant que/après que, n’importe qui/quoi)" },
  { id: "defi-3-8", track: "defi", language: "FR", sortOrder: 38, code: "D3-U8", title: "On lâche rien ! (mise en relief ce qui/ce que/ce dont, volonté, participe présent composé, conditionnel)" },
  { id: "defi-3-7", track: "defi", language: "FR", sortOrder: 37, code: "D3-U7", title: "Planète pas nette (condition, exclusion/inclusion, cause/conséquence, inquiétude/peur)" },
  { id: "defi-3-6", track: "defi", language: "FR", sortOrder: 36, code: "D3-U6", title: "À consommer avec modération (forme passive, certitude/doute, verbes introducteurs, discours rapporté au passé)" },
  { id: "defi-3-5", track: "defi", language: "FR", sortOrder: 35, code: "D3-U5", title: "Le monde 2.0 (concession, pronoms indéfinis, but pour que, opinion, subjonctif passé)" },
  { id: "defi-3-4", track: "defi", language: "FR", sortOrder: 34, code: "D3-U4", title: "Bêtes de scène (pronom dont, participe présent, plus-que-parfait, antériorité/postériorité/simultanéité)" },
  { id: "defi-3-3", track: "defi", language: "FR", sortOrder: 33, code: "D3-U3", title: "Langues vivantes (relatifs composés, opinion indicatif/subjonctif, indéfinis, si + imparfait)" },
  { id: "defi-3-2", track: "defi", language: "FR", sortOrder: 32, code: "D3-U2", title: "Allez, raconte ! (il faut que, subjonctif présent, mise en relief c’est...qui/que, COD/COI/en/y, toniques)" },
  { id: "defi-3-1", track: "defi", language: "FR", sortOrder: 31, code: "D3-U1", title: "Des racines et des ailes (imparfait / passé composé, accord avec avoir, projets, possessifs, opposition)" },

  { id: "defi-2-8", track: "defi", language: "FR", sortOrder: 28, code: "D2-U8", title: "Ça vaut le détour ! (adverbes en -ment, passé composé / imparfait, y et en, place de l’adjectif, gérondif)" },
  { id: "defi-2-7", track: "defi", language: "FR", sortOrder: 27, code: "D2-U7", title: "Un chef-d’œuvre ! (imparfait, durée dès/en/jusqu’à, négation ne...rien/personne/aucun, ne...que)" },
  { id: "defi-2-6", track: "defi", language: "FR", sortOrder: 26, code: "D2-U6", title: "Gagner sa vie (émotions, obligation/interdiction/permission, discours rapporté et interrogatif)" },
  { id: "defi-2-5", track: "defi", language: "FR", sortOrder: 25, code: "D2-U5", title: "Mention très bien (souhait, quand + futur, condition avec si, venir de / être en train de, durée)" },
  { id: "defi-2-4", track: "defi", language: "FR", sortOrder: 24, code: "D2-U4", title: "En pleine forme (futur simple, négation ne...plus/jamais, conditionnel présent, cause/conséquence/but)" },
  { id: "defi-2-3", track: "defi", language: "FR", sortOrder: 23, code: "D2-U3", title: "Un vrai cordon bleu (pronom en, progression, lequel/laquelle, impératif + pronoms, avis)" },
  { id: "defi-2-2", track: "defi", language: "FR", sortOrder: 22, code: "D2-U2", title: "Un comprimé matin, midi et soir (superlatif, interrogation totale/partielle, pronoms COI)" },
  { id: "defi-2-1", track: "defi", language: "FR", sortOrder: 21, code: "D2-U1", title: "À quoi ça sert ? (pronoms relatifs qui/que/où, comparatif, pronoms démonstratifs, passé composé)" },

  { id: "defi-1-8", track: "defi", language: "FR", sortOrder: 18, code: "D1-U8", title: "Une pincée de sel (articles partitifs, quantité, verbe manger, passé composé avec avoir et être)" },
  { id: "defi-1-7", track: "defi", language: "FR", sortOrder: 17, code: "D1-U7", title: "À deux pas d’ici (futur proche, pronom y, pronoms COD, impératif, démonstratifs)" },
  { id: "defi-1-6", track: "defi", language: "FR", sortOrder: 16, code: "D1-U6", title: "Échappées belles (articles contractés, faire et jouer, pronom on, pour et parce que, caractère)" },
  { id: "defi-1-5", track: "defi", language: "FR", sortOrder: 15, code: "D1-U5", title: "Métro, boulot, dodo (verbes pronominaux, sortir/dormir/prendre, heure et fréquence)" },
  { id: "defi-1-4", track: "defi", language: "FR", sortOrder: 14, code: "D1-U4", title: "Entre quatre murs (il y a / il n’y a pas de, localisation, couleurs, pouvoir, devoir, il faut)" },
  { id: "defi-1-3", track: "defi", language: "FR", sortOrder: 13, code: "D1-U3", title: "Un air de famille (déterminants possessifs, accord de l’adjectif, c’est / il est, nationalités)" },
  { id: "defi-1-2", track: "defi", language: "FR", sortOrder: 12, code: "D1-U2", title: "D’ici et d’ailleurs (interrogation, prépositions de pays/ville, venir/aller, aimer, négation ne...pas)" },
  { id: "defi-1-1", track: "defi", language: "FR", sortOrder: 11, code: "D1-U1", title: "Portrait-robot (s’appeler, pronoms sujets, articles définis, être et avoir, nombres et métiers)" },
];

export const INITIAL_UNIT_STATES: Record<string, UnitStatus> = Object.fromEntries(
  CURRICULUM_UNITS.map((u) => [u.id, "locked" as UnitStatus])
);

/**
 * Display code for a curriculum unit. Regular accounts see Hiragana H-L1..H-L5
 * followed by Katakana H-L6..H-L10; admin hides Hiragana so Katakana starts at H-L1..H-L5.
 */
export function getUnitDisplayCode(
  unit: Pick<CurriculumUnit, "id" | "track" | "code">,
  isAdmin: boolean
): string {
  if (isAdmin && unit.track === "kana" && unit.id.startsWith("kana-k")) {
    const num = Number.parseInt(unit.id.slice("kana-k".length), 10);
    if (Number.isFinite(num) && num >= 1) {
      return `H-L${num}`;
    }
  }
  return unit.code;
}
