import type { CurriculumUnit, UnitStatus } from "@/types/nook";

export const CURRICULUM_UNITS: CurriculumUnit[] = [
  // ==================== Minna no Nihongo 1 & 2 (L1–L50; L34–L50 locked) ====================
  { id: "mnn-50", track: "mnn", language: "JP", sortOrder: 50, code: "L50", title: "Humble expressions (けんじょうご)" },
  { id: "mnn-49", track: "mnn", language: "JP", sortOrder: 49, code: "L49", title: "Respectful expressions (そんけいご)" },
  { id: "mnn-48", track: "mnn", language: "JP", sortOrder: 48, code: "L48", title: "Causative form (しえきけい)" },
  { id: "mnn-47", track: "mnn", language: "JP", sortOrder: 47, code: "L47", title: "Hearsay (〜そうです) & appearance (〜ようです)" },
  { id: "mnn-46", track: "mnn", language: "JP", sortOrder: 46, code: "L46", title: "〜ところです, 〜ばかり, 〜はずです" },
  { id: "mnn-45", track: "mnn", language: "JP", sortOrder: 45, code: "L45", title: "〜ばあいは & 〜のに (unexpected contrast)" },
  { id: "mnn-44", track: "mnn", language: "JP", sortOrder: 44, code: "L44", title: "〜すぎます, 〜やすい・にくい, 〜にします" },
  { id: "mnn-43", track: "mnn", language: "JP", sortOrder: 43, code: "L43", title: "Appearance (〜そうです) & 〜てきます" },
  { id: "mnn-42", track: "mnn", language: "JP", sortOrder: 42, code: "L42", title: "Purpose (〜ために, 〜のに)" },
  { id: "mnn-41", track: "mnn", language: "JP", sortOrder: 41, code: "L41", title: "Polite giving & receiving (いただきます・くださいます・やります)" },
  { id: "mnn-40", track: "mnn", language: "JP", sortOrder: 40, code: "L40", title: "Embedded questions (〜か, 〜かどうか) & 〜てみます" },
  { id: "mnn-39", track: "mnn", language: "JP", sortOrder: 39, code: "L39", title: "Cause & emotion (〜て, 〜ので)" },
  { id: "mnn-38", track: "mnn", language: "JP", sortOrder: 38, code: "L38", title: "Nominalizer の (〜のは・〜のが・〜のを)" },
  { id: "mnn-37", track: "mnn", language: "JP", sortOrder: 37, code: "L37", title: "Passive form (うけみけい)" },
  { id: "mnn-36", track: "mnn", language: "JP", sortOrder: 36, code: "L36", title: "Goal & habit (〜ように, 〜ようになります・しています)" },
  { id: "mnn-35", track: "mnn", language: "JP", sortOrder: 35, code: "L35", title: "Conditional form (〜ば, 〜なら)" },
  { id: "mnn-34", track: "mnn", language: "JP", sortOrder: 34, code: "L34", title: "〜とおりに, 〜あとで, 〜ないで" },
  { id: "mnn-33", track: "mnn", language: "JP", sortOrder: 33, code: "L33", title: "Imperative, prohibitive & reported speech" },
  { id: "mnn-32", track: "mnn", language: "JP", sortOrder: 32, code: "L32", title: "Advice (ほうがいい), probability (でしょう / かもしれません)" },
  { id: "mnn-31", track: "mnn", language: "JP", sortOrder: 31, code: "L31", title: "Volitional form, つもりです, 予定です" },
  { id: "mnn-30", track: "mnn", language: "JP", sortOrder: 30, code: "L30", title: "Transitive result (〜てあります), preparation (〜ておきます)" },
  { id: "mnn-29", track: "mnn", language: "JP", sortOrder: 29, code: "L29", title: "Intransitive state (〜ています), completion/regret (〜てしまいます)" },
  { id: "mnn-28", track: "mnn", language: "JP", sortOrder: 28, code: "L28", title: "Simultaneous actions (〜ながら), listing reasons (〜し、〜し)" },
  { id: "mnn-27", track: "mnn", language: "JP", sortOrder: 27, code: "L27", title: "Potential form (かのうけい), 見える・聞こえる, しか" },
  { id: "mnn-26", track: "mnn", language: "JP", sortOrder: 26, code: "L26", title: "Explanatory 〜んです, 〜ていただけませんか, 〜たらいいですか" },
  { id: "mnn-25", track: "mnn", language: "JP", sortOrder: 25, code: "L25", title: "Conditionals (〜たら) & concession (〜ても)" },
  { id: "mnn-24", track: "mnn", language: "JP", sortOrder: 24, code: "L24", title: "Giving & receiving favors (〜てあげます・くれます・もらいます)" },
  { id: "mnn-23", track: "mnn", language: "JP", sortOrder: 23, code: "L23", title: "When (〜とき) & automatic results (〜と)" },
  { id: "mnn-22", track: "mnn", language: "JP", sortOrder: 22, code: "L22", title: "Noun-modifying clauses" },
  { id: "mnn-21", track: "mnn", language: "JP", sortOrder: 21, code: "L21", title: "Quoting thoughts & speech (〜と思います・〜と言います・でしょう？)" },
  { id: "mnn-20", track: "mnn", language: "JP", sortOrder: 20, code: "L20", title: "Plain form (ふつうけい) in casual speech" },
  { id: "mnn-19", track: "mnn", language: "JP", sortOrder: 19, code: "L19", title: "Past experience (〜たことがあります) & 〜たり〜たりする" },
  { id: "mnn-18", track: "mnn", language: "JP", sortOrder: 18, code: "L18", title: "Dictionary form, abilities (〜ことができます), hobbies & 〜まえに" },
  { id: "mnn-17", track: "mnn", language: "JP", sortOrder: 17, code: "L17", title: "Nai-form, 〜ないでください, 〜なければなりません" },
  { id: "mnn-16", track: "mnn", language: "JP", sortOrder: 16, code: "L16", title: "Chaining actions & adjectives (て-form, 〜てから)" },
  { id: "mnn-15", track: "mnn", language: "JP", sortOrder: 15, code: "L15", title: "Permission (〜てもいいです) & prohibition (〜てはいけません)" },
  { id: "mnn-14", track: "mnn", language: "JP", sortOrder: 14, code: "L14", title: "Te-form requests (〜てください) & ongoing actions (〜ています)" },
  { id: "mnn-13", track: "mnn", language: "JP", sortOrder: 13, code: "L13", title: "Desires (ほしい・〜たいです) & purpose of movement (〜に行きます)" },
  { id: "mnn-12", track: "mnn", language: "JP", sortOrder: 12, code: "L12", title: "Past adjectives & comparisons (より・のほうが・いちばん)" },
  { id: "mnn-11", track: "mnn", language: "JP", sortOrder: 11, code: "L11", title: "Counters, duration & frequency" },
  { id: "mnn-10", track: "mnn", language: "JP", sortOrder: 10, code: "L10", title: "Existence & locations (あります・います)" },
  { id: "mnn-9", track: "mnn", language: "JP", sortOrder: 9, code: "L9", title: "Likes, skills & reasons (好き・上手・わかります・〜から)" },
  { id: "mnn-8", track: "mnn", language: "JP", sortOrder: 8, code: "L8", title: "い-adjectives & な-adjectives" },
  { id: "mnn-7", track: "mnn", language: "JP", sortOrder: 7, code: "L7", title: "Tools (で), giving & receiving (あげます・もらいます)" },
  { id: "mnn-6", track: "mnn", language: "JP", sortOrder: 6, code: "L6", title: "Direct objects (を), place of action (で), invitations (〜ませんか)" },
  { id: "mnn-5", track: "mnn", language: "JP", sortOrder: 5, code: "L5", title: "Movement (行きます・来ます・帰ります), transport & companions" },
  { id: "mnn-4", track: "mnn", language: "JP", sortOrder: 4, code: "L4", title: "Time, days of the week & past polite verbs" },
  { id: "mnn-3", track: "mnn", language: "JP", sortOrder: 3, code: "L3", title: "Places (ここ・そこ・あそこ) & prices" },
  { id: "mnn-2", track: "mnn", language: "JP", sortOrder: 2, code: "L2", title: "Demonstratives (これ・それ・あれ) & possession (の)" },
  { id: "mnn-1", track: "mnn", language: "JP", sortOrder: 1, code: "L1", title: "Introductions (〜は〜です・も・の)" },

  // ==================== Basic Kanji Book Vol. 1 (L1–L17; L17 locked) ====================
  { id: "bkb-17", track: "bkb", language: "JP", sortOrder: 17, code: "L17", title: "Movement verbs (出・入・乗・降・着・渡・通・走・歩・止・動・働)" },
  { id: "bkb-16", track: "bkb", language: "JP", sortOrder: 16, code: "L16", title: "Adjectives II (元・気・有・名・親・切・便・利・不・若・早・忙)" },
  { id: "bkb-15", track: "bkb", language: "JP", sortOrder: 15, code: "L15", title: "Relationships & family (友・父・母・兄・姉・弟・妹・夫・妻・彼・主・奥)" },
  { id: "bkb-14", track: "bkb", language: "JP", sortOrder: 14, code: "L14", title: "Radicals IV (近・遠・速・遅・道・青・晴・静・寺・持・荷・歌)" },
  { id: "bkb-13", track: "bkb", language: "JP", sortOrder: 13, code: "L13", title: "Radicals III (広・店・度・病・疲・痛・屋・国・回・困・開・閉)" },
  { id: "bkb-12", track: "bkb", language: "JP", sortOrder: 12, code: "L12", title: "Radicals II (宅・客・室・家・英・薬・会・今・雪・雲・電・売)" },
  { id: "bkb-11", track: "bkb", language: "JP", sortOrder: 11, code: "L11", title: "Radicals I (作・泳・油・海・酒・待・校・時・言・計・語・飯)" },
  { id: "bkb-10", track: "bkb", language: "JP", sortOrder: 10, code: "L10", title: "Time & days (朝・昼・夜・晩・夕・方・午・前・後・毎・週・曜)" },
  { id: "bkb-9", track: "bkb", language: "JP", sortOrder: 9, code: "L9", title: "Verbs I (行・来・帰・食・飲・見・聞・読・書・話・買・教)" },
  { id: "bkb-8", track: "bkb", language: "JP", sortOrder: 8, code: "L8", title: "Adjectives I (新・古・長・短・高・安・低・暗・多・少)" },
  { id: "bkb-7", track: "bkb", language: "JP", sortOrder: 7, code: "L7", title: "Pictographs IV (花・茶・肉・文・字・物・牛・馬・鳥・魚)" },
  { id: "bkb-6", track: "bkb", language: "JP", sortOrder: 6, code: "L6", title: "Pictographs III (目・耳・手・足・雨・竹・米・貝・石・糸)" },
  { id: "bkb-5", track: "bkb", language: "JP", sortOrder: 5, code: "L5", title: "Compound kanji (明・休・体・好・男・林・森・間・畑・岩)" },
  { id: "bkb-4", track: "bkb", language: "JP", sortOrder: 4, code: "L4", title: "Symbols & size (上・下・中・大・小・本・半・分・力・何)" },
  { id: "bkb-3", track: "bkb", language: "JP", sortOrder: 3, code: "L3", title: "Numbers (一・二・三・四・五・六・七・八・九・十・百・千・万・円・年)" },
  { id: "bkb-2", track: "bkb", language: "JP", sortOrder: 2, code: "L2", title: "Pictographs II (火・水・金・土・子・女・学・生・先・私)" },
  { id: "bkb-1", track: "bkb", language: "JP", sortOrder: 1, code: "L1", title: "Pictographs I (日・月・木・山・川・田・人・口・車・門)" },

  // ==================== Défi 1–3 (A1 → A2 → B1; U7–U9 locked) ====================
  { id: "defi-3-9", track: "defi", language: "FR", sortOrder: 39, code: "Défi 3 U9", title: "S’engager pour demain (argumentation avancée, futur antérieur)" },
  { id: "defi-3-8", track: "defi", language: "FR", sortOrder: 38, code: "Défi 3 U8", title: "Au boulot ! (expression de l’opposition, subjonctif / indicatif)" },
  { id: "defi-3-7", track: "defi", language: "FR", sortOrder: 37, code: "Défi 3 U7", title: "Planète pas nette (condition, cause et conséquence)" },
  { id: "defi-3-6", track: "defi", language: "FR", sortOrder: 36, code: "Défi 3 U6", title: "À consommer avec modération (passif, discours rapporté)" },
  { id: "defi-3-5", track: "defi", language: "FR", sortOrder: 35, code: "Défi 3 U5", title: "Tous connectés ! (concession, but, subjonctif passé)" },
  { id: "defi-3-4", track: "defi", language: "FR", sortOrder: 34, code: "Défi 3 U4", title: "Bêtes de scène (pronom dont, plus-que-parfait, gérondif)" },
  { id: "defi-3-3", track: "defi", language: "FR", sortOrder: 33, code: "Défi 3 U3", title: "Les mots venus d’ailleurs (relatifs composés, hypothèse, indéfinis)" },
  { id: "defi-3-2", track: "defi", language: "FR", sortOrder: 32, code: "Défi 3 U2", title: "Traditions et contes (subjonctif présent, mise en relief)" },
  { id: "defi-3-1", track: "defi", language: "FR", sortOrder: 31, code: "Défi 3 U1", title: "Avant / Après (imparfait vs passé composé, sentiments)" },

  { id: "defi-2-8", track: "defi", language: "FR", sortOrder: 28, code: "Défi 2 U8", title: "Voyages et paysages (y / en, gérondif, adverbes en -ment)" },
  { id: "defi-2-7", track: "defi", language: "FR", sortOrder: 27, code: "Défi 2 U7", title: "Arts et culture (imparfait, négation complexe, restriction ne...que)" },
  { id: "defi-2-6", track: "defi", language: "FR", sortOrder: 26, code: "Défi 2 U6", title: "Modes de vie et santé (impératif + pronoms, conditionnel de conseil)" },
  { id: "defi-2-5", track: "defi", language: "FR", sortOrder: 25, code: "Défi 2 U5", title: "Travail et études (pronoms relatifs qui / que / où, futur simple)" },
  { id: "defi-2-4", track: "defi", language: "FR", sortOrder: 24, code: "Défi 2 U4", title: "Récits au passé (passé composé avec être/avoir & accords)" },
  { id: "defi-2-3", track: "defi", language: "FR", sortOrder: 23, code: "Défi 2 U3", title: "Logement et quartier (comparatif, superlatif, prépositions de lieu)" },
  { id: "defi-2-2", track: "defi", language: "FR", sortOrder: 22, code: "Défi 2 U2", title: "Relations et quotidien (pronoms COD / COI)" },
  { id: "defi-2-1", track: "defi", language: "FR", sortOrder: 21, code: "Défi 2 U1", title: "L’e-commerce et la consommation (présent, quantité, temps libre)" },

  { id: "defi-1-8", track: "defi", language: "FR", sortOrder: 18, code: "Défi 1 U8", title: "Gastronomie et repas (partitifs, quantités, pronom en)" },
  { id: "defi-1-7", track: "defi", language: "FR", sortOrder: 17, code: "Défi 1 U7", title: "Achats et vêtements (démonstratifs, interrogation)" },
  { id: "defi-1-6", track: "defi", language: "FR", sortOrder: 16, code: "Défi 1 U6", title: "Souvenirs et biographie (initiation au passé composé)" },
  { id: "defi-1-5", track: "defi", language: "FR", sortOrder: 15, code: "Défi 1 U5", title: "Projets et sorties (futur proche, pouvoir / vouloir / devoir)" },
  { id: "defi-1-4", track: "defi", language: "FR", sortOrder: 14, code: "Défi 1 U4", title: "Routine et journée (verbes pronominaux, l’heure)" },
  { id: "defi-1-3", track: "defi", language: "FR", sortOrder: 13, code: "Défi 1 U3", title: "Vivre en ville (prépositions de lieu, il y a, impératif)" },
  { id: "defi-1-2", track: "defi", language: "FR", sortOrder: 12, code: "Défi 1 U2", title: "Loisirs et goûts (verbes en -er, négation ne...pas)" },
  { id: "defi-1-1", track: "defi", language: "FR", sortOrder: 11, code: "Défi 1 U1", title: "Portrait-robot (présentations, être / avoir, nombres)" },
];

export const INITIAL_UNIT_STATES: Record<string, UnitStatus> = Object.fromEntries(
  CURRICULUM_UNITS.map((u) => {
    if (
      (u.track === "mnn" && u.sortOrder >= 34) ||
      (u.track === "bkb" && u.sortOrder >= 17) ||
      (u.track === "defi" && u.sortOrder >= 37)
    ) {
      return [u.id, "locked" as UnitStatus];
    }
    if (
      u.id === "mnn-33" ||
      u.id === "bkb-16" ||
      u.id === "defi-3-6" ||
      u.id === "defi-3-5"
    ) {
      return [u.id, "sprint" as UnitStatus];
    }
    return [u.id, "maintenance" as UnitStatus];
  })
);
