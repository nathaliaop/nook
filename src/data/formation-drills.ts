import type { FormationDrillItem } from "./lesson-recaps";

/**
 * Rapid-fire conjugation & formation drills keyed by `${unitId}:${pointIndex}`
 * (matching every GrammarPoint that has a `formation` guide across Défi 1–3 & MNN L1–L50).
 */
export const FORMATION_DRILLS: Record<string, FormationDrillItem[]> = {
  // ==================== Défi 1–3 (FR) ====================
  "defi-1-1:0": [
    { prompt: "être (nous)", accepted: ["sommes", "nous sommes"], displayAnswer: "nous sommes" },
    { prompt: "avoir (ils)", accepted: ["ont", "ils ont"], displayAnswer: "ils ont" },
    { prompt: "être (vous)", accepted: ["êtes", "vous êtes"], displayAnswer: "vous êtes" },
    { prompt: "avoir (tu)", accepted: ["as", "tu as"], displayAnswer: "tu as" },
  ],
  "defi-1-2:0": [
    { prompt: "parler (nous)", hint: "stem: parl-", accepted: ["parlons", "nous parlons"], displayAnswer: "nous parlons" },
    { prompt: "écouter (ils)", hint: "stem: écout-", accepted: ["écoutent", "ils écoutent"], displayAnswer: "ils écoutent" },
    { prompt: "habiter (tu)", hint: "stem: habit-", accepted: ["habites", "tu habites"], displayAnswer: "tu habites" },
    { prompt: "regarder (vous)", hint: "stem: regard-", accepted: ["regardez", "vous regardez"], displayAnswer: "vous regardez" },
  ],
  "defi-1-3:1": [
    { prompt: "tourner (impératif, tu)", hint: "Drop the -s on -er verbs", accepted: ["tourne"], displayAnswer: "Tourne !" },
    { prompt: "continuer (impératif, vous)", accepted: ["continuez"], displayAnswer: "Continuez !" },
    { prompt: "prendre (impératif, nous)", accepted: ["prenons"], displayAnswer: "Prenons !" },
    { prompt: "être (impératif, tu — irregular)", accepted: ["sois"], displayAnswer: "Sois !" },
  ],
  "defi-1-4:0": [
    { prompt: "se lever (je)", accepted: ["je me lève", "me lève"], displayAnswer: "je me lève" },
    { prompt: "se promener (nous)", accepted: ["nous nous promenons", "nous promenons"], displayAnswer: "nous nous promenons" },
    { prompt: "se coucher (tu)", accepted: ["tu te couches", "te couches"], displayAnswer: "tu te couches" },
    { prompt: "se préparer (ils)", accepted: ["ils se préparent", "se préparent"], displayAnswer: "ils se préparent" },
  ],
  "defi-1-5:0": [
    { prompt: "partir (futur proche, je)", hint: "aller + infinitif", accepted: ["je vais partir", "vais partir"], displayAnswer: "je vais partir" },
    { prompt: "visiter (futur proche, nous)", accepted: ["nous allons visiter", "allons visiter"], displayAnswer: "nous allons visiter" },
    { prompt: "sortir (futur proche, elles)", accepted: ["elles vont sortir", "vont sortir"], displayAnswer: "elles vont sortir" },
    { prompt: "venir (futur proche, tu)", accepted: ["tu vas venir", "vas venir"], displayAnswer: "tu vas venir" },
  ],
  "defi-1-5:1": [
    { prompt: "pouvoir (tu)", accepted: ["peux", "tu peux"], displayAnswer: "tu peux" },
    { prompt: "devoir (ils)", accepted: ["doivent", "ils doivent"], displayAnswer: "ils doivent" },
    { prompt: "vouloir (nous)", accepted: ["voulons", "nous voulons"], displayAnswer: "nous voulons" },
    { prompt: "pouvoir (il)", accepted: ["peut", "il peut"], displayAnswer: "il peut" },
  ],
  "defi-1-6:0": [
    { prompt: "parler (passé composé, je)", hint: "-er → -é", accepted: ["j'ai parlé", "ai parlé"], displayAnswer: "j’ai parlé" },
    { prompt: "finir (passé composé, nous)", hint: "-ir → -i", accepted: ["nous avons fini", "avons fini"], displayAnswer: "nous avons fini" },
    { prompt: "prendre (passé composé, elle)", hint: "irregular PP", accepted: ["elle a pris", "a pris"], displayAnswer: "elle a pris" },
    { prompt: "faire (passé composé, il)", hint: "irregular PP", accepted: ["il a fait", "a fait"], displayAnswer: "il a fait" },
  ],
  "defi-1-7:0": [
    { prompt: "___ imperméable (masc. sing.)", hint: "starts with vowel", accepted: ["cet", "cet imperméable"], displayAnswer: "cet imperméable" },
    { prompt: "___ veste (fem. sing.)", accepted: ["cette", "cette veste"], displayAnswer: "cette veste" },
    { prompt: "___ pull (masc. sing.)", accepted: ["ce", "ce pull"], displayAnswer: "ce pull" },
    { prompt: "___ chaussures (plural)", accepted: ["ces", "ces chaussures"], displayAnswer: "ces chaussures" },
  ],
  "defi-2-1:1": [
    { prompt: "acheter (je)", hint: "boot stem change → è", accepted: ["j'achète", "achète"], displayAnswer: "j’achète" },
    { prompt: "acheter (nous)", hint: "outside the boot!", accepted: ["nous achetons", "achetons"], displayAnswer: "nous achetons" },
    { prompt: "préférer (ils)", accepted: ["ils préfèrent", "préfèrent"], displayAnswer: "ils préfèrent" },
    { prompt: "préférer (vous)", accepted: ["vous préférez", "préférez"], displayAnswer: "vous préférez" },
  ],
  "defi-2-3:0": [
    { prompt: "plus + bon (masc. sing.)", accepted: ["meilleur"], displayAnswer: "meilleur" },
    { prompt: "plus + bonne (fem. sing.)", accepted: ["meilleure"], displayAnswer: "meilleure" },
    { prompt: "plus + bien (adverb)", accepted: ["mieux"], displayAnswer: "mieux" },
    { prompt: "plus + bons (masc. pl.)", accepted: ["meilleurs"], displayAnswer: "meilleurs" },
  ],
  "defi-2-4:0": [
    { prompt: "partir (passé composé, elle)", hint: "être → agrees with elle", accepted: ["elle est partie", "est partie"], displayAnswer: "elle est partie" },
    { prompt: "venir (passé composé, ils)", accepted: ["ils sont venus", "sont venus"], displayAnswer: "ils sont venus" },
    { prompt: "se lever (passé composé, elle)", accepted: ["elle s'est levée", "s'est levée"], displayAnswer: "elle s’est levée" },
    { prompt: "la lettre que j'ai ___ (écrire)", hint: "COD comes before avoir", accepted: ["écrite"], displayAnswer: "écrite" },
  ],
  "defi-2-5:1": [
    { prompt: "parler (futur simple, je)", hint: "infinitive + -ai", accepted: ["parlerai", "je parlerai"], displayAnswer: "je parlerai" },
    { prompt: "aller (futur simple, nous)", hint: "irregular stem ir-", accepted: ["irons", "nous irons"], displayAnswer: "nous irons" },
    { prompt: "faire (futur simple, tu)", hint: "irregular stem fer-", accepted: ["feras", "tu feras"], displayAnswer: "tu feras" },
    { prompt: "pouvoir (futur simple, ils)", hint: "irregular stem pourr-", accepted: ["pourront", "ils pourront"], displayAnswer: "ils pourront" },
  ],
  "defi-2-6:0": [
    { prompt: "devoir (conditionnel, tu)", hint: "devr- + -ais", accepted: ["devrais", "tu devrais"], displayAnswer: "tu devrais" },
    { prompt: "vouloir (conditionnel, nous)", hint: "voudr- + -ions", accepted: ["voudrions", "nous voudrions"], displayAnswer: "nous voudrions" },
    { prompt: "pouvoir (conditionnel, vous)", hint: "pourr- + -iez", accepted: ["pourriez", "vous pourriez"], displayAnswer: "vous pourriez" },
    { prompt: "être (conditionnel, il)", hint: "ser- + -ait", accepted: ["serait", "il serait"], displayAnswer: "il serait" },
  ],
  "defi-2-7:0": [
    { prompt: "courir (imparfait, je)", hint: "nous courons → cour- + -ais", accepted: ["courais", "je courais"], displayAnswer: "je courais" },
    { prompt: "courir (imparfait, nous)", hint: "cour- + -ions", accepted: ["courions", "nous courions"], displayAnswer: "nous courions" },
    { prompt: "finir (imparfait, ils)", hint: "nous finissons → finiss-", accepted: ["finissaient", "ils finissaient"], displayAnswer: "ils finissaient" },
    { prompt: "être (imparfait, je)", hint: "the one irregular stem: ét-", accepted: ["j'étais", "étais"], displayAnswer: "j’étais" },
  ],
  "defi-2-8:1": [
    { prompt: "lent → adverb", hint: "fem. lente + -ment", accepted: ["lentement"], displayAnswer: "lentement" },
    { prompt: "doux → adverb", hint: "fem. douce + -ment", accepted: ["doucement"], displayAnswer: "doucement" },
    { prompt: "vrai → adverb", hint: "ends in vowel + -ment", accepted: ["vraiment"], displayAnswer: "vraiment" },
    { prompt: "prudent → adverb", hint: "-ent → -emment", accepted: ["prudemment"], displayAnswer: "prudemment" },
  ],
  "defi-3-2:0": [
    { prompt: "courir (subjonctif, je)", hint: "ils courent → cour- + -e", accepted: ["coure", "que je coure", "je coure"], displayAnswer: "que je coure" },
    { prompt: "prendre (subjonctif, nous)", hint: "nous prenions", accepted: ["prenions", "que nous prenions", "nous prenions"], displayAnswer: "que nous prenions" },
    { prompt: "faire (subjonctif, il)", hint: "irregular stem fass-", accepted: ["fasse", "qu'il fasse", "il fasse"], displayAnswer: "qu’il fasse" },
    { prompt: "être (subjonctif, tu)", hint: "irregular", accepted: ["sois", "que tu sois", "tu sois"], displayAnswer: "que tu sois" },
  ],
  "defi-3-3:0": [
    { prompt: "la langue à ___ je m'intéresse", hint: "fem. sing.", accepted: ["laquelle", "à laquelle"], displayAnswer: "à laquelle" },
    { prompt: "le projet ___ je pense (à + lequel)", hint: "masc. sing. contraction", accepted: ["auquel"], displayAnswer: "auquel" },
    { prompt: "les outils ___ j'ai besoin (de + lesquels)", hint: "masc. pl. contraction", accepted: ["desquels"], displayAnswer: "desquels" },
    { prompt: "les raisons pour ___ il part", hint: "fem. pl.", accepted: ["lesquelles", "pour lesquelles"], displayAnswer: "pour lesquelles" },
  ],
  "defi-3-4:1": [
    { prompt: "commencer (plus-que-parfait, il)", hint: "imparfait avoir + PP", accepted: ["avait commencé", "il avait commencé"], displayAnswer: "il avait commencé" },
    { prompt: "partir (plus-que-parfait, elle)", hint: "imparfait être + PP", accepted: ["était partie", "elle était partie"], displayAnswer: "elle était partie" },
    { prompt: "finir (plus-que-parfait, nous)", accepted: ["avions fini", "nous avions fini"], displayAnswer: "nous avions fini" },
    { prompt: "venir (plus-que-parfait, ils)", accepted: ["étaient venus", "ils étaient venus"], displayAnswer: "ils étaient venus" },
  ],
  "defi-3-4:2": [
    { prompt: "lire (gérondif)", hint: "nous lisons → en + lis- + -ant", accepted: ["en lisant"], displayAnswer: "en lisant" },
    { prompt: "courir (gérondif)", hint: "nous courons → cour-", accepted: ["en courant"], displayAnswer: "en courant" },
    { prompt: "prendre (gérondif)", hint: "nous prenons → pren-", accepted: ["en prenant"], displayAnswer: "en prenant" },
    { prompt: "savoir (gérondif — irregular)", accepted: ["en sachant"], displayAnswer: "en sachant" },
  ],
  "defi-3-5:2": [
    { prompt: "finir (subjonctif passé, tu)", hint: "aies + PP", accepted: ["aies fini", "que tu aies fini", "tu aies fini"], displayAnswer: "que tu aies fini" },
    { prompt: "partir (subjonctif passé, elle)", hint: "soit + PP (agrees)", accepted: ["soit partie", "qu'elle soit partie", "elle soit partie"], displayAnswer: "qu’elle soit partie" },
    { prompt: "pouvoir (subjonctif passé, nous)", hint: "ayons + pu", accepted: ["ayons pu", "que nous ayons pu", "nous ayons pu"], displayAnswer: "que nous ayons pu" },
    { prompt: "venir (subjonctif passé, ils)", hint: "soient + venus", accepted: ["soient venus", "qu'ils soient venus", "ils soient venus"], displayAnswer: "qu’ils soient venus" },
  ],
  "defi-3-6:0": [
    { prompt: "Ces produits ___ (fabriquer, passif présent)", hint: "être (pl.) + PP agrees", accepted: ["sont fabriqués"], displayAnswer: "sont fabriqués" },
    { prompt: "La loi ___ (voter, passif passé composé)", accepted: ["a été votée"], displayAnswer: "a été votée" },
    { prompt: "L'objet ___ (réparer, passif futur simple)", accepted: ["sera réparé"], displayAnswer: "sera réparé" },
    { prompt: "Cette marque ___ de tous (apprécier, passif présent)", accepted: ["est appréciée"], displayAnswer: "est appréciée" },
  ],
  "defi-3-6:1": [
    { prompt: "« Je viens » → Il a dit qu'il ___", hint: "présent → imparfait", accepted: ["venait"], displayAnswer: "venait" },
    { prompt: "« J'ai fini » → Elle a dit qu'elle ___", hint: "passé composé → plus-que-parfait", accepted: ["avait fini"], displayAnswer: "avait fini" },
    { prompt: "« Je viendrai » → Il a dit qu'il ___", hint: "futur → conditionnel présent", accepted: ["viendrait"], displayAnswer: "viendrait" },
    { prompt: "« J'achète moins » → Elle a dit qu'elle ___ moins", hint: "présent → imparfait", accepted: ["achetait"], displayAnswer: "achetait" },
  ],
  "defi-3-9:0": [
    { prompt: "finir (futur antérieur, tu)", hint: "futur avoir + PP", accepted: ["auras fini", "tu auras fini"], displayAnswer: "tu auras fini" },
    { prompt: "partir (futur antérieur, elle)", hint: "futur être + PP", accepted: ["sera partie", "elle sera partie"], displayAnswer: "elle sera partie" },
    { prompt: "terminer (futur antérieur, nous)", accepted: ["aurons terminé", "nous aurons terminé"], displayAnswer: "nous aurons terminé" },
    { prompt: "arriver (futur antérieur, ils)", accepted: ["seront arrivés", "ils seront arrivés"], displayAnswer: "ils seront arrivés" },
  ],

  // ==================== Minna no Nihongo (JP) ====================
  "mnn-8:0": [
    { prompt: "高い (polite negative)", promptRuby: "高[たか]い (polite negative)", hint: "い → くないです", accepted: ["高くないです", "たかくないです"], displayAnswer: "高くないです (たかくないです)" },
    { prompt: "いい (polite negative)", hint: "irregular stem よ-", accepted: ["よくないです"], displayAnswer: "よくないです" },
    { prompt: "静か (polite negative)", promptRuby: "静[しず]か (polite negative)", hint: "な-adj → じゃありません", accepted: ["静かじゃありません", "しずかじゃありません"], displayAnswer: "静かじゃありません (しずかじゃありません)" },
    { prompt: "きれい (polite negative)", hint: "な-adj in disguise!", accepted: ["きれいじゃありません"], displayAnswer: "きれいじゃありません" },
  ],
  "mnn-14:0": [
    { prompt: "書きます → て-form", promptRuby: "書[か]きます → て-form", hint: "き → いて", accepted: ["書いて", "かいて"], displayAnswer: "書いて (かいて)" },
    { prompt: "飲みます → て-form", promptRuby: "飲[の]みます → て-form", hint: "み → んで", accepted: ["飲んで", "のんで"], displayAnswer: "飲んで (のんで)" },
    { prompt: "食べます → て-form", promptRuby: "食[た]べます → て-form", hint: "Group 2", accepted: ["食べて", "たべて"], displayAnswer: "食べて (たべて)" },
    { prompt: "行きます → て-form", promptRuby: "行[い]きます → て-form", hint: "Group 1 exception!", accepted: ["行って", "いって"], displayAnswer: "行って (いって)" },
  ],
  "mnn-17:0": [
    { prompt: "書きます → ない-form", promptRuby: "書[か]きます → ない-form", hint: "き → か + ない", accepted: ["書かない", "かかない"], displayAnswer: "書かない (かかない)" },
    { prompt: "買います → ない-form", promptRuby: "買[か]います → ない-form", hint: "い → わ + ない", accepted: ["買わない", "かわない"], displayAnswer: "買わない (かわない)" },
    { prompt: "食べます → ない-form", promptRuby: "食[た]べます → ない-form", hint: "Group 2", accepted: ["食べない", "たべない"], displayAnswer: "食べない (たべない)" },
    { prompt: "来ます → ない-form", promptRuby: "来[き]ます → ない-form", hint: "Group 3 irregular", accepted: ["来ない", "こない"], displayAnswer: "来ない (こない)" },
  ],
  "mnn-18:0": [
    { prompt: "書きます → Dictionary form", promptRuby: "書[か]きます → Dictionary form", hint: "き → く", accepted: ["書く", "かく"], displayAnswer: "書く (かく)" },
    { prompt: "飲みます → Dictionary form", promptRuby: "飲[の]みます → Dictionary form", hint: "み → む", accepted: ["飲む", "のむ"], displayAnswer: "飲む (のむ)" },
    { prompt: "食べます → Dictionary form", promptRuby: "食[た]べます → Dictionary form", hint: "Group 2 → る", accepted: ["食べる", "たべる"], displayAnswer: "食べる (たべる)" },
    { prompt: "来ます → Dictionary form", promptRuby: "来[き]ます → Dictionary form", hint: "Group 3", accepted: ["来る", "くる"], displayAnswer: "来る (くる)" },
  ],
  "mnn-19:0": [
    { prompt: "書きます → た-form", promptRuby: "書[か]きます → た-form", hint: "same as 書いて → た", accepted: ["書いた", "かいた"], displayAnswer: "書いた (かいた)" },
    { prompt: "飲みます → た-form", promptRuby: "飲[の]みます → た-form", hint: "same as 飲んで → だ", accepted: ["飲んだ", "のんだ"], displayAnswer: "飲んだ (のんだ)" },
    { prompt: "食べます → た-form", promptRuby: "食[た]べます → た-form", accepted: ["食べた", "たべた"], displayAnswer: "食べた (たべた)" },
    { prompt: "行きます → た-form", promptRuby: "行[い]きます → た-form", hint: "exception!", accepted: ["行った", "いった"], displayAnswer: "行った (いった)" },
  ],
  "mnn-20:0": [
    { prompt: "行きます → Plain form", promptRuby: "行[い]きます → Plain form", accepted: ["行く", "いく"], displayAnswer: "行く (いく)" },
    { prompt: "食べませんでした → Plain form", promptRuby: "食[た]べませんでした → Plain form", accepted: ["食べなかった", "たべなかった"], displayAnswer: "食べなかった (たべなかった)" },
    { prompt: "高かったです → Plain form", promptRuby: "高[たか]かったです → Plain form", accepted: ["高かった", "たかかった"], displayAnswer: "高かった (たかかった)" },
    { prompt: "静かでした → Plain form", promptRuby: "静[しず]かでした → Plain form", accepted: ["静かだった", "しずかだった"], displayAnswer: "静かだった (しずかだった)" },
  ],
  "mnn-27:0": [
    { prompt: "書く → Potential form", promptRuby: "書[か]く → Potential form", hint: "u → e + る", accepted: ["書ける", "かける"], displayAnswer: "書ける (かける)" },
    { prompt: "話す → Potential form", promptRuby: "話[はな]す → Potential form", hint: "す → せる", accepted: ["話せる", "はなせる"], displayAnswer: "話せる (はなせる)" },
    { prompt: "食べる → Potential form", promptRuby: "食[た]べる → Potential form", hint: "Group 2 → られる", accepted: ["食べられる", "たべられる"], displayAnswer: "食べられる (たべられる)" },
    { prompt: "する → Potential form", hint: "Group 3 irregular", accepted: ["できる"], displayAnswer: "できる" },
  ],
  "mnn-31:0": [
    { prompt: "行く → Volitional form", promptRuby: "行[い]く → Volitional form", hint: "u → o + う", accepted: ["行こう", "いこう"], displayAnswer: "行こう (いこう)" },
    { prompt: "飲む → Volitional form", promptRuby: "飲[の]む → Volitional form", hint: "む → もう", accepted: ["飲もう", "のもう"], displayAnswer: "飲もう (のもう)" },
    { prompt: "食べる → Volitional form", promptRuby: "食[た]べる → Volitional form", hint: "Group 2 → よう", accepted: ["食べよう", "たべよう"], displayAnswer: "食べよう (たべよう)" },
    { prompt: "する → Volitional form", hint: "Group 3", accepted: ["しよう"], displayAnswer: "しよう" },
  ],
  "mnn-33:0": [
    { prompt: "急ぐ → Imperative (命令形)", promptRuby: "急[いそ]ぐ → Imperative (命令形[めいれいけい])", hint: "Group 1: u → e", accepted: ["急げ", "いそげ"], displayAnswer: "急げ (いそげ)" },
    { prompt: "止める → Imperative (命令形)", promptRuby: "止[と]める → Imperative (命令形[めいれいけい])", hint: "Group 2: る → ろ", accepted: ["止めろ", "とめろ"], displayAnswer: "止めろ (とめろ)" },
    { prompt: "入る → Prohibitive (“Don't enter”)", promptRuby: "入[はい]る → Prohibitive (“Don't enter”)", hint: "Dictionary form + な", accepted: ["入るな", "はいるな"], displayAnswer: "入るな (はいるな)" },
    { prompt: "来る → Imperative (命令形)", promptRuby: "来[く]る → Imperative (命令形[めいれいけい])", hint: "Group 3 irregular", accepted: ["来い", "こい"], displayAnswer: "来い (こい)" },
  ],
  "mnn-35:0": [
    { prompt: "行く → ば-conditional", promptRuby: "行[い]く → ば-conditional", hint: "u → e + ば", accepted: ["行けば", "いけば"], displayAnswer: "行けば (いけば)" },
    { prompt: "食べる → ば-conditional", promptRuby: "食[た]べる → ば-conditional", hint: "る → れば", accepted: ["食べれば", "たべれば"], displayAnswer: "食べれば (たべれば)" },
    { prompt: "安い → ば-conditional", promptRuby: "安[やす]い → ば-conditional", hint: "い → ければ", accepted: ["安ければ", "やすければ"], displayAnswer: "安ければ (やすければ)" },
    { prompt: "来る → ば-conditional", promptRuby: "来[く]る → ば-conditional", hint: "Group 3", accepted: ["来れば", "くれば"], displayAnswer: "来れば (くれば)" },
  ],
  "mnn-37:0": [
    { prompt: "書く → Passive form", promptRuby: "書[か]く → Passive form", hint: "u → a + れる", accepted: ["書かれる", "かかれる"], displayAnswer: "書かれる (かかれる)" },
    { prompt: "踏む → Passive form", promptRuby: "踏[ふ]む → Passive form", hint: "む → まれる", accepted: ["踏まれる", "ふまれる"], displayAnswer: "踏まれる (ふまれる)" },
    { prompt: "ほめる → Passive form", hint: "Group 2 → られる", accepted: ["ほめられる", "褒められる"], displayAnswer: "ほめられる" },
    { prompt: "する → Passive form", hint: "Group 3", accepted: ["される"], displayAnswer: "される" },
  ],
  "mnn-48:0": [
    { prompt: "行く → Causative form", promptRuby: "行[い]く → Causative form", hint: "u → a + せる", accepted: ["行かせる", "いかせる"], displayAnswer: "行かせる (いかせる)" },
    { prompt: "休む → Causative form", promptRuby: "休[やす]む → Causative form", hint: "む → ませる", accepted: ["休ませる", "やすませる"], displayAnswer: "休ませる (やすませる)" },
    { prompt: "食べる → Causative form", promptRuby: "食[た]べる → Causative form", hint: "Group 2 → させる", accepted: ["食べさせる", "たべさせる"], displayAnswer: "食べさせる (たべさせる)" },
    { prompt: "する → Causative form", hint: "Group 3", accepted: ["させる"], displayAnswer: "させる" },
  ],
};
