import { KANJI_GEOMETRIES } from "@/lib/kanjivg";
import type { StudyItem } from "@/types/nook";

type BkbKanjiTuple = [
  unitId: string,
  slug: string,
  targetKanji: string,
  fullWord: string,
  promptKana: string,
  promptMeaning: string,
  hint: string,
];

/**
 * Complete Basic Kanji Book Vol. 1 (L1–L17) stroke-practice cards.
 * Every kanji here has official KanjiVG stroke-order geometry in `kanjivg-subset.json`.
 */
const BKB_KANJI_ENTRIES: BkbKanjiTuple[] = [
  // L1 — Pictographs
  ["bkb-1", "hi", "日", "日本", "[に]ほん", "sun, day (Japan)", "4 strokes: outer box then center horizontal, close bottom last."],
  ["bkb-1", "tsuki", "月", "今月", "こん[げつ]", "moon, month", "4 strokes: sweeping left curve, right hook, two inner bars."],
  ["bkb-1", "ki", "木", "木", "[き]", "tree, wood", "4 strokes: horizontal, center vertical, left sweep, right sweep."],
  ["bkb-1", "yama", "山", "山", "[やま]", "mountain", "3 strokes: center vertical first, then left L-shape, right vertical."],
  ["bkb-1", "kawa", "川", "川", "[かわ]", "river", "3 strokes left to right: curved left stream, short middle, long right."],
  ["bkb-1", "ta", "田", "田んぼ", "[た]んぼ", "rice field", "5 strokes: outer frame, inner cross (vertical then horizontal), close bottom."],
  ["bkb-1", "hito", "人", "人", "[ひと]", "person", "2 strokes: sweeping left leg first, then supporting right leg."],
  ["bkb-1", "kuchi", "口", "入口", "いり[ぐち]", "mouth, opening", "3 strokes: left vertical, top-right corner, close bottom."],
  ["bkb-1", "kuruma", "車", "車", "[くるま]", "car, vehicle", "7 strokes: top bar, box (日), bottom bar, center vertical last."],
  ["bkb-1", "mon", "門", "専門", "せん[もん]", "gate", "8 strokes: left door panel (4 strokes), then right door panel (4 strokes)."],

  // L2 — Numbers
  ["bkb-2", "ichi", "一", "一つ", "[ひと]つ", "one", "1 stroke: firm horizontal left to right."],
  ["bkb-2", "ni", "二", "二つ", "[ふた]つ", "two", "2 strokes: shorter top bar, longer bottom bar."],
  ["bkb-2", "san", "三", "三つ", "[みっ]つ", "three", "3 strokes: medium, short middle, long base."],
  ["bkb-2", "yon", "四", "四つ", "[よっ]つ", "four", "5 strokes: outer box, two inner legs, close bottom last."],
  ["bkb-2", "go", "五", "五つ", "[いつ]つ", "five", "4 strokes: top bar, slanted vertical, bent arm, bottom base."],
  ["bkb-2", "roku", "六", "六つ", "[むっ]つ", "six", "4 strokes: top dot, horizontal, left leg, right dot-leg."],
  ["bkb-2", "nana", "七", "七つ", "[なな]つ", "seven", "2 strokes: rising diagonal horizontal, then curved hook."],
  ["bkb-2", "hachi", "八", "八つ", "[やっ]つ", "eight", "2 strokes: shorter left sweep, taller right sweep."],
  ["bkb-2", "kyuu", "九", "九つ", "[ここの]つ", "nine", "2 strokes: curved diagonal first, then horizontal-turn-hook."],
  ["bkb-2", "juu", "十", "十", "[とお]", "ten", "2 strokes: horizontal first, then vertical."],
  ["bkb-2", "hyaku", "百", "百円", "[ひゃく]えん", "hundred", "6 strokes: top bar, short drop, then 日."],
  ["bkb-2", "sen", "千", "千円", "[せん]えん", "thousand", "3 strokes: top right-to-left slant, horizontal, center vertical."],
  ["bkb-2", "man", "万", "一万円", "いち[まん]えん", "ten thousand", "3 strokes: top bar, curved hook on right, left sweep."],
  ["bkb-2", "en", "円", "百円", "ひゃく[えん]", "yen, circle", "4 strokes: outer arch, center vertical, horizontal bar."],

  // L3 — Size & position
  ["bkb-3", "ue", "上", "上", "[うえ]", "up, above", "3 strokes: vertical first, short right tick, bottom base."],
  ["bkb-3", "shita", "下", "下", "[した]", "down, below", "3 strokes: top bar, vertical, right dot."],
  ["bkb-3", "naka", "中", "中", "[なか]", "inside, middle", "4 strokes: box 口 first, center vertical straight through last."],
  ["bkb-3", "oo", "大", "大きい", "[おお]きい", "big, large", "3 strokes: horizontal, sweeping left leg, right leg."],
  ["bkb-3", "chii", "小", "小さい", "[ちい]さい", "small, little", "3 strokes: center vertical hook first, left dot, right dot."],
  ["bkb-3", "hon", "本", "本", "[ほん]", "book, origin", "5 strokes: 木 (tree) + short horizontal mark near root."],
  ["bkb-3", "han", "半", "半分", "[はん]ぶん", "half", "5 strokes: two top dots, two horizontals, center vertical last."],
  ["bkb-3", "fun", "分", "十分", "じゅっ[ぷん]", "minute, divide", "4 strokes: 八 on top, 刀 underneath."],
  ["bkb-3", "ima", "今", "今", "[いま]", "now", "4 strokes: roof 人, short dash, bent stroke underneath."],
  ["bkb-3", "toshi", "年", "今年", "こ[とし]", "year", "6 strokes: top-left slant + horizontal, middle box-frame, center vertical last."],

  // L4 — Nature & weather
  ["bkb-4", "hi-fire", "火", "火曜日", "[か]ようび", "fire (Tuesday)", "4 strokes: left dot, right tick, then 人."],
  ["bkb-4", "mizu", "水", "水", "[みず]", "water", "4 strokes: center vertical hook first, left wing, two right strokes."],
  ["bkb-4", "kane", "金", "お金", "お[かね]", "money, gold", "8 strokes: roof 人, 王 inside, two dots, bottom base."],
  ["bkb-4", "tsuchi", "土", "土曜日", "[ど]ようび", "earth, soil (Saturday)", "3 strokes: short horizontal, vertical, long base."],
  ["bkb-4", "ame", "雨", "雨", "[あめ]", "rain", "8 strokes: top bar, box frame, center stem, 4 raindrops."],
  ["bkb-4", "yuki", "雪", "雪", "[ゆき]", "snow", "11 strokes: rain radical 雨 on top + ヨ underneath."],
  ["bkb-4", "den", "電", "電車", "[でん]しゃ", "electricity (train)", "13 strokes: rain radical 雨 on top + curved tail underneath."],
  ["bkb-4", "ten", "天", "天気", "[てん]き", "heaven, sky (weather)", "4 strokes: two horizontals, then sweeping legs like 大."],
  ["bkb-4", "sora", "空", "空", "[そら]", "sky, empty", "8 strokes: cave radical 穴 on top + 工 underneath."],
  ["bkb-4", "hana", "花", "花", "[はな]", "flower", "7 strokes: grass radical 艹 (3 strokes) + 化 (4 strokes)."],

  // L5 — Body & people
  ["bkb-5", "me", "目", "目", "[め]", "eye", "5 strokes: vertical, right corner, two inner bars, close bottom."],
  ["bkb-5", "mimi", "耳", "耳", "[みみ]", "ear", "6 strokes: top bar, left vertical, two inner bars, slanting base, right vertical."],
  ["bkb-5", "te", "手", "手紙", "[て]がみ", "hand (letter)", "4 strokes: top right-to-left slant, two horizontals, curved vertical."],
  ["bkb-5", "ashi", "足", "足", "[あし]", "foot, leg, suffice", "7 strokes: 口 on top + 止-like legs below."],
  ["bkb-5", "chikara", "力", "力", "[ちから]", "power, strength", "2 strokes: horizontal-turn-hook first, then sweeping diagonal."],
  ["bkb-5", "otoko", "男", "男", "[おとこ]", "man, male", "7 strokes: 田 (rice field) over 力 (strength)."],
  ["bkb-5", "onna", "女", "女", "[おんな]", "woman, female", "3 strokes: bent sweep, curved leg, crossing horizontal."],
  ["bkb-5", "ko", "子", "子供", "[こ]ども", "child", "3 strokes: top cap, curved vertical hook, crossing horizontal."],
  ["bkb-5", "gaku", "学", "学生", "[がく]せい", "study, learning", "8 strokes: three top strokes, roof 冖, 子 underneath."],
  ["bkb-5", "sei", "生", "先生", "せん[せい]", "life, birth, student", "5 strokes: slant, horizontal, vertical, middle bar, bottom base."],
  ["bkb-5", "saki", "先", "先生", "[せん]せい", "ahead, previous (teacher)", "6 strokes: slant + 土 on top, legs 儿 below."],

  // L6 — Senses & speech
  ["bkb-6", "miru", "見", "見る", "[み]る", "to see, look", "7 strokes: 目 on top + 儿 legs below."],
  ["bkb-6", "kiku", "聞", "聞く", "[き]く", "to hear, ask", "14 strokes: 門 (gate) enclosing 耳 (ear)."],
  ["bkb-6", "hanasu", "話", "話す", "[はな]す", "to speak, talk", "13 strokes: 言 (words) on left + 舌 (tongue) on right."],
  ["bkb-6", "iu", "言", "言う", "[い]う", "to say, words", "7 strokes: top dot, long bar, two short bars, 口 at base."],
  ["bkb-6", "go", "語", "日本語", "にほん[ご]", "language, word", "14 strokes: 言 on left + 五 over 口 on right."],
  ["bkb-6", "taberu", "食", "食べる", "[た]べる", "to eat, food", "9 strokes: roof 人, dot, box, vertical hook, slant & sweep."],
  ["bkb-6", "nomu", "飲", "飲む", "[の]む", "to drink", "12 strokes: food radical 飠 on left + 欠 on right."],
  ["bkb-6", "omou", "思", "思う", "[おも]う", "to think", "9 strokes: 田 (field) over 心 (heart)."],
  ["bkb-6", "shiru", "知", "知る", "[し]る", "to know", "8 strokes: 矢 (arrow) on left + 口 (mouth) on right."],
  ["bkb-6", "au", "会", "会う", "[あ]う", "to meet", "6 strokes: roof 人 over 云."],

  // L7 — Action verbs I
  ["bkb-7", "iku", "行", "行く", "[い]く", "to go", "6 strokes: left 彳 (3 strokes) + right 二 and vertical hook (3 strokes)."],
  ["bkb-7", "kuru", "来", "来る", "[く]る", "to come", "7 strokes: top bar, two dots, second bar, center vertical, two legs."],
  ["bkb-7", "deru", "出", "出る", "[で]る", "to go out, exit", "5 strokes: center vertical first, top U, bottom U."],
  ["bkb-7", "hairu", "入", "入る", "[はい]る", "to enter", "2 strokes: shorter left sweep, longer right stroke from top."],
  ["bkb-7", "tatsu", "立", "立つ", "[た]つ", "to stand", "5 strokes: top dot, horizontal, two inward dots, long base."],
  ["bkb-7", "yasumu", "休", "休む", "[やす]む", "to rest, take a day off", "6 strokes: person radical 亻 + tree 木."],
  ["bkb-7", "tomaru", "止", "止める", "[と]める", "to stop", "4 strokes: center vertical, short right tick, left vertical, bottom base."],
  ["bkb-7", "aruku", "歩", "歩く", "[ある]く", "to walk", "8 strokes: 止 on top + 少-like base below."],
  ["bkb-7", "hashiru", "走", "走る", "[はし]る", "to run", "7 strokes: 土 on top + 止-like legs stretching right."],
  ["bkb-7", "okiru", "起", "起きる", "[お]きる", "to wake up, happen", "10 strokes: 走 wrapping around 己."],

  // L8 — Directions & space
  ["bkb-8", "higashi", "東", "東", "[ひがし]", "east", "8 strokes: horizontal, 日, center vertical, left & right legs."],
  ["bkb-8", "nishi", "西", "西", "[にし]", "west", "6 strokes: top bar, box frame, two inner legs, close bottom."],
  ["bkb-8", "minami", "南", "南", "[みなみ]", "south", "9 strokes: 十 on top, outer arch, two dots, two bars, center stem."],
  ["bkb-8", "kita", "北", "北", "[きた]", "north", "5 strokes: left side (vertical, bar, rising tick) + right 匕."],
  ["bkb-8", "soto", "外", "外国", "[がい]こく", "outside (foreign)", "5 strokes: 夕 on left + 卜 on right."],
  ["bkb-8", "uchi", "内", "以内", "い[ない]", "inside, within", "4 strokes: outer arch 冂 + 人 inside."],
  ["bkb-8", "aida", "間", "時間", "じ[かん]", "between, interval (time)", "12 strokes: 門 (gate) enclosing 日 (sun)."],
  ["bkb-8", "migi", "右", "右", "[みぎ]", "right", "5 strokes: left sweep first, then horizontal, then 口."],
  ["bkb-8", "hidari", "左", "左", "[ひだり]", "left", "5 strokes: horizontal first, then left sweep, then 工."],
  ["bkb-8", "mae", "前", "午前", "ご[ぜん]", "before, front", "9 strokes: two top dots + bar, 月 on left + 刂 on right."],
  ["bkb-8", "ato", "後", "午後", "ご[ご]", "after, behind", "9 strokes: 彳 on left + 幺 over 夂 on right."],

  // L9 — Adjectives I
  ["bkb-9", "atarashii", "新", "新しい", "[あたら]しい", "new", "13 strokes: 立 over 木 on left + 斤 (axe) on right."],
  ["bkb-9", "furui", "古", "古い", "[ふる]い", "old (things)", "5 strokes: 十 on top + 口 underneath."],
  ["bkb-9", "nagai", "長", "長い", "[なが]い", "long, chief", "8 strokes: vertical + 3 bars, long horizontal, hook, slant, sweep."],
  ["bkb-9", "mijikai", "短", "短い", "[みじか]い", "short", "12 strokes: 矢 (arrow) on left + 豆 (bean) on right."],
  ["bkb-9", "takai", "高", "高い", "[たか]い", "tall, high, expensive", "10 strokes: 亠, 口, outer frame, inner 口."],
  ["bkb-9", "yasui", "安", "安心", "[あん]しん", "cheap, safe, calm", "6 strokes: roof 宀 over 女."],
  ["bkb-9", "ooi", "多", "多い", "[おお]い", "many, much", "6 strokes: two 夕 stacked vertically."],
  ["bkb-9", "sukunai", "少", "少し", "[すこ]し", "few, a little", "4 strokes: 小 (3 strokes) + long sweeping slant underneath."],
  ["bkb-9", "hiroi", "広", "広い", "[ひろ]い", "wide, spacious", "5 strokes: 广 shelter + ム inside."],
  ["bkb-9", "akarui", "明", "明日", "[あ]した", "bright (tomorrow)", "8 strokes: 日 (sun) + 月 (moon)."],
  ["bkb-9", "kurai", "暗", "暗い", "[くら]い", "dark", "13 strokes: 日 (sun) + 音 (sound)."],

  // L10 — Everyday verbs II
  ["bkb-10", "kau", "買", "買う", "[か]う", "to buy", "12 strokes: 罒 (net) over 貝 (shell/money)."],
  ["bkb-10", "uru", "売", "売る", "[う]る", "to sell", "7 strokes: 士 over 冖 over 儿."],
  ["bkb-10", "yomu", "読", "読む", "[よ]む", "to read", "14 strokes: 言 (words) + 売."],
  ["bkb-10", "kaku", "書", "書く", "[か]く", "to write", "10 strokes: brush strokes on top + 日 at bottom."],
  ["bkb-10", "kaeru", "帰", "帰る", "[かえ]る", "to return home", "10 strokes: two left strokes + ヨ over 冖 and 巾."],
  ["bkb-10", "ben", "勉", "勉強", "[べん]きょう", "exertion (study)", "10 strokes: 免 wrapping around 力."],
  ["bkb-10", "tsuyoi", "強", "勉強", "べん[きょう]", "strong (study)", "11 strokes: 弓 (bow) on left + ム over 虫 on right."],
  ["bkb-10", "oshieru", "教", "教える", "[おし]える", "to teach", "11 strokes: 孝 on left + 攵 on right."],
  ["bkb-10", "narau", "習", "習う", "[なら]う", "to learn", "11 strokes: 羽 (wings) over 白 (white)."],
  ["bkb-10", "hataraku", "働", "働く", "[はたら]く", "to work", "13 strokes: 亻 (person) + 動 (move)."],

  // L11 — Time & daily life
  ["bkb-11", "asa", "朝", "朝", "[あさ]", "morning", "12 strokes: 十・日・十 on left + 月 on right."],
  ["bkb-11", "hiru", "昼", "昼休み", "[ひる]やすみ", "daytime, noon", "9 strokes: 尺 on top + 旦 underneath."],
  ["bkb-11", "yoru", "夜", "今夜", "こん[や]", "night, evening", "8 strokes: 亠 on top, 亻 on left, 夕 + sweep on right."],
  ["bkb-11", "ban", "晩", "今晩", "こん[ばん]", "evening", "12 strokes: 日 on left + 免 on right."],
  ["bkb-11", "yuu", "夕", "夕方", "[ゆう]がた", "evening, dusk", "3 strokes: slant, bent sweep, center dot."],
  ["bkb-11", "kata", "方", "夕方", "ゆう[がた]", "direction, person, way", "4 strokes: top dot, horizontal, curved hook, left sweep."],
  ["bkb-11", "go-noon", "午", "午前", "[ご]ぜん", "noon (AM/PM)", "4 strokes: slant, two horizontals, center vertical."],
  ["bkb-11", "mai", "毎", "毎日", "[まい]にち", "every", "6 strokes: 𠂉 on top + 母 underneath."],
  ["bkb-11", "shuu", "週", "毎週", "まい[しゅう]", "week", "11 strokes: 周 inside, then 辶 road radical last."],

  // L12 — Town & places
  ["bkb-12", "shi", "市", "市場", "[いち]ば", "city, market", "5 strokes: 亠 on top + 巾 underneath."],
  ["bkb-12", "machi", "町", "町", "[まち]", "town", "7 strokes: 田 (field) + 丁 (street)."],
  ["bkb-12", "mura", "村", "村", "[むら]", "village", "7 strokes: 木 (tree) + 寸 (measure)."],
  ["bkb-12", "eki", "駅", "駅", "[えき]", "station", "14 strokes: 馬 (horse) + 尺."],
  ["bkb-12", "sha", "社", "会社", "かい[しゃ]", "company, shrine", "7 strokes: 礻 (altar) + 土 (earth)."],
  ["bkb-12", "mise", "店", "店", "[みせ]", "shop, store", "8 strokes: 广 shelter + 占 inside."],
  ["bkb-12", "byou", "病", "病院", "[びょう]いん", "illness (hospital)", "10 strokes: 疒 sickness radical + 丙 inside."],
  ["bkb-12", "in", "院", "病院", "びょう[いん]", "institution (hospital)", "10 strokes: 阝 on left + 完 on right."],
  ["bkb-12", "gin", "銀", "銀行", "[ぎん]こう", "silver (bank)", "14 strokes: 金 on left + 艮 on right."],
  ["bkb-12", "kan", "館", "図書館", "としょ[かん]", "hall, building (library)", "16 strokes: 飠 on left + 官 on right."],

  // L13 — Seasons & colors
  ["bkb-13", "haru", "春", "春", "[はる]", "spring", "9 strokes: three horizontals + legs over 日."],
  ["bkb-13", "natsu", "夏", "夏", "[なつ]", "summer", "10 strokes: top bar + 自 over 夂."],
  ["bkb-13", "aki", "秋", "秋", "[あき]", "autumn", "9 strokes: 禾 (grain) + 火 (fire)."],
  ["bkb-13", "fuyu", "冬", "冬", "[ふゆ]", "winter", "5 strokes: 夂 on top + two ice dots underneath."],
  ["bkb-13", "atsui", "暑", "暑い", "[あつ]い", "hot (weather)", "12 strokes: 日 on top + 者 underneath."],
  ["bkb-13", "samui", "寒", "寒い", "[さむ]い", "cold (weather)", "12 strokes: 宀 roof, inner grid, legs, two ice dots."],
  ["bkb-13", "atatakai", "暖", "暖かい", "[あたた]かい", "warm", "13 strokes: 日 on left + 爰 on right."],
  ["bkb-13", "suzushii", "涼", "涼しい", "[すず]しい", "cool, refreshing", "11 strokes: 氵 (water) + 京."],
  ["bkb-13", "shiro", "白", "白い", "[しろ]い", "white", "5 strokes: short top slant + 日."],
  ["bkb-13", "kuro", "黒", "黒い", "[くろ]い", "black", "11 strokes: 里-like top + four fire dots 灬 at base."],
  ["bkb-13", "aka", "赤", "赤い", "[あか]い", "red", "7 strokes: 土 on top + sweeping legs and dots below."],

  // L14 — Radicals & motion
  ["bkb-14", "chikai", "近", "近い", "[ちか]い", "near, close", "7 strokes: 斤 inside first, then 辶 road radical last."],
  ["bkb-14", "tooi", "遠", "遠い", "[とお]い", "far, distant", "13 strokes: 袁 inside first, then 辶 road radical last."],
  ["bkb-14", "hayai-fast", "速", "速い", "[はや]い", "fast, quick", "10 strokes: 束 inside first, then 辶 road radical last."],
  ["bkb-14", "osoi", "遅", "遅れる", "[おく]れる", "slow, late", "12 strokes: 犀/尸+羊 inside first, then 辶 last."],
  ["bkb-14", "michi", "道", "水道", "すい[どう]", "road, way (tap water)", "12 strokes: 首 inside first, then 辶 road radical last."],
  ["bkb-14", "ao", "青", "青い", "[あお]い", "blue, green", "8 strokes: three bars + vertical on top, 月 underneath."],
  ["bkb-14", "hareru", "晴", "晴れる", "[は]れる", "to clear up (weather)", "12 strokes: 日 (sun) + 青 (blue sky)."],
  ["bkb-14", "shizuka", "静", "静か", "[しず]か", "quiet, calm", "14 strokes: 青 on left + 争 on right."],
  ["bkb-14", "motsu", "持", "持つ", "[も]つ", "to hold, carry, have", "9 strokes: 扌 (hand) + 寺 (temple)."],
  ["bkb-14", "uta", "歌", "歌う", "[うた]う", "song, to sing", "14 strokes: 哥 on left + 欠 on right."],

  // L15 — Family
  ["bkb-15", "tomo", "友", "友達", "[とも]だち", "friend", "4 strokes: horizontal, sweeping diagonal, 又 underneath."],
  ["bkb-15", "chichi", "父", "父", "[ちち]", "father (own)", "4 strokes: two outward dots on top, crossing X below."],
  ["bkb-15", "haha", "母", "母", "[はは]", "mother (own)", "5 strokes: bent frame, two dots, crossing bar last."],
  ["bkb-15", "ani", "兄", "兄", "[あに]", "older brother (own)", "5 strokes: 口 on top + 儿 legs below."],
  ["bkb-15", "ane", "姉", "姉", "[あね]", "older sister (own)", "8 strokes: 女 on left + 市 on right."],
  ["bkb-15", "otouto", "弟", "弟", "[おとうと]", "younger brother", "7 strokes: two top dots, 弓, vertical, sweeping leg."],
  ["bkb-15", "imouto", "妹", "妹", "[いもうと]", "younger sister", "8 strokes: 女 on left + 未 on right."],
  ["bkb-15", "otto", "夫", "夫", "[おっと]", "husband (own)", "4 strokes: two horizontals, center curve left, right leg."],
  ["bkb-15", "tsuma", "妻", "妻", "[つま]", "wife (own)", "8 strokes: top bar + ヨ + center stem over 女."],
  ["bkb-15", "shujin", "主", "主人公", "[しゅ]じんこう", "master, main, husband", "5 strokes: top dot + 王."],
  ["bkb-15", "oku", "奥", "奥さん", "[おく]さん", "interior, wife (other’s)", "12 strokes: slant, frame with 米 inside, 大 at bottom."],

  // L16 — Adjectives II (Sprint!)
  ["bkb-16", "gen", "元", "元気", "[げん]気", "origin, healthy (energetic)", "4 strokes: two horizontals + 儿 legs."],
  ["bkb-16", "ki-spirit", "気", "天気", "てん[き]", "spirit, mood, weather", "6 strokes: 气 top-right sweep + メ inside."],
  ["bkb-16", "yuu-have", "有", "有名", "[ゆう]めい", "to exist, have (famous)", "6 strokes: horizontal, left sweep, 月 underneath."],
  ["bkb-16", "na", "名", "名前", "[な]まえ", "name, famous", "6 strokes: 夕 on top + 口 underneath."],
  ["bkb-16", "shinsetsu-oya", "親", "親切", "[しん]せつ", "parent, kind, intimate", "16 strokes: 立 over 木 on left + 見 on right."],
  ["bkb-16", "kiru", "切", "親切", "親[せつ]", "to cut, kind", "4 strokes: 七 on left + 刀 on right."],
  ["bkb-16", "benri-ben", "便", "便利", "[べん]り", "convenience, mail", "9 strokes: 亻 on left + 更 on right."],
  ["bkb-16", "benri-ri", "利", "便利", "べん[り]", "benefit, convenience", "7 strokes: 禾 on left + 刂 on right."],
  ["bkb-16", "wakai", "若", "若い", "[わか]い", "young", "8 strokes: 艹 grass radical on top + 右 underneath."],
  ["bkb-16", "hayai-early", "早", "早い", "[はや]い", "early", "6 strokes: 日 (sun) over 十 (horizon)."],
  ["bkb-16", "isogashii", "忙", "忙しい", "[いそが]しい", "busy", "6 strokes: 忄 (heart) + 亡."],

  // L17 — Movement & actions (Locked preview)
  ["bkb-17", "akeru", "開", "開ける", "[あ]ける", "to open", "12 strokes: 門 (gate) enclosing 开."],
  ["bkb-17", "shimeru", "閉", "閉める", "[し]める", "to close", "11 strokes: 門 (gate) enclosing 才."],
  ["bkb-17", "osu", "押", "押す", "[お]す", "to push, press", "8 strokes: 扌 (hand) + 甲."],
  ["bkb-17", "hiku", "引", "引く", "[ひ]く", "to pull", "4 strokes: 弓 (bow) + vertical stroke."],
  ["bkb-17", "okuru", "送", "送る", "[おく]る", "to send", "9 strokes: 关 inside + 辶 road radical last."],
  ["bkb-17", "todoku", "届", "届く", "[とど]く", "to arrive, reach", "8 strokes: 尸 + 由 inside."],
  ["bkb-17", "noru", "乗", "乗る", "[の]る", "to ride, board", "9 strokes: slant, bar, middle grid, center vertical + legs."],
  ["bkb-17", "oriru", "降", "降りる", "[お]りる", "to get off, fall (rain)", "10 strokes: 阝 on left + 夅 on right."],
  ["bkb-17", "tsuku", "着", "着く", "[つ]く", "to arrive, wear", "12 strokes: 羊-top + slant + 目 at bottom."],
];

export const BKB_KANJI_STUDY_ITEMS: StudyItem[] = BKB_KANJI_ENTRIES.map(
  ([unitId, slug, targetKanji, fullWord, promptKana, promptMeaning, askHint]) => ({
    id: `${unitId}-kanji-${slug}`,
    unitId,
    language: "JP",
    exerciseType: "kanji",
    isQuickEligible: true,
    sourceRef: `BKB Vol.1 ${unitId.replace("bkb-", "L")}`,
    payload: {
      promptKana,
      promptMeaning,
      targetKanji,
      fullWord,
      strokeCount: KANJI_GEOMETRIES[targetKanji]?.strokes.length ?? 4,
      askHint,
    },
  })
);
