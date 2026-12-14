import type { StudyItem } from "@/types/nook";
import { KANJI_GEOMETRIES } from "@/lib/kanjivg";

type KanaRowEntry = [
  unitId: string,
  kana: string,
  prompt: string,
  script: "hiragana" | "katakana",
];

const HIRAGANA_ENTRIES: KanaRowEntry[] = [
  // H1: あ–こ (10)
  ["kana-h1", "あ", "a", "hiragana"],
  ["kana-h1", "い", "i", "hiragana"],
  ["kana-h1", "う", "u", "hiragana"],
  ["kana-h1", "え", "e", "hiragana"],
  ["kana-h1", "お", "o", "hiragana"],
  ["kana-h1", "か", "ka", "hiragana"],
  ["kana-h1", "き", "ki", "hiragana"],
  ["kana-h1", "く", "ku", "hiragana"],
  ["kana-h1", "け", "ke", "hiragana"],
  ["kana-h1", "こ", "ko", "hiragana"],
  // H2: さ–と (10)
  ["kana-h2", "さ", "sa", "hiragana"],
  ["kana-h2", "し", "shi", "hiragana"],
  ["kana-h2", "す", "su", "hiragana"],
  ["kana-h2", "せ", "se", "hiragana"],
  ["kana-h2", "そ", "so", "hiragana"],
  ["kana-h2", "た", "ta", "hiragana"],
  ["kana-h2", "ち", "chi", "hiragana"],
  ["kana-h2", "つ", "tsu", "hiragana"],
  ["kana-h2", "て", "te", "hiragana"],
  ["kana-h2", "と", "to", "hiragana"],
  // H3: な–ほ (10)
  ["kana-h3", "な", "na", "hiragana"],
  ["kana-h3", "に", "ni", "hiragana"],
  ["kana-h3", "ぬ", "nu", "hiragana"],
  ["kana-h3", "ね", "ne", "hiragana"],
  ["kana-h3", "の", "no", "hiragana"],
  ["kana-h3", "は", "ha", "hiragana"],
  ["kana-h3", "ひ", "hi", "hiragana"],
  ["kana-h3", "ふ", "fu", "hiragana"],
  ["kana-h3", "へ", "he", "hiragana"],
  ["kana-h3", "ほ", "ho", "hiragana"],
  // H4: ま–よ (8)
  ["kana-h4", "ま", "ma", "hiragana"],
  ["kana-h4", "み", "mi", "hiragana"],
  ["kana-h4", "む", "mu", "hiragana"],
  ["kana-h4", "め", "me", "hiragana"],
  ["kana-h4", "も", "mo", "hiragana"],
  ["kana-h4", "や", "ya", "hiragana"],
  ["kana-h4", "ゆ", "yu", "hiragana"],
  ["kana-h4", "よ", "yo", "hiragana"],
  // H5: ら–ん (8)
  ["kana-h5", "ら", "ra", "hiragana"],
  ["kana-h5", "り", "ri", "hiragana"],
  ["kana-h5", "る", "ru", "hiragana"],
  ["kana-h5", "れ", "re", "hiragana"],
  ["kana-h5", "ろ", "ro", "hiragana"],
  ["kana-h5", "わ", "wa", "hiragana"],
  ["kana-h5", "を", "wo", "hiragana"],
  ["kana-h5", "ん", "n", "hiragana"],
];

const KATAKANA_ENTRIES: KanaRowEntry[] = [
  // K1: ア–コ (10)
  ["kana-k1", "ア", "あ", "katakana"],
  ["kana-k1", "イ", "い", "katakana"],
  ["kana-k1", "ウ", "う", "katakana"],
  ["kana-k1", "エ", "え", "katakana"],
  ["kana-k1", "オ", "お", "katakana"],
  ["kana-k1", "カ", "か", "katakana"],
  ["kana-k1", "キ", "き", "katakana"],
  ["kana-k1", "ク", "く", "katakana"],
  ["kana-k1", "ケ", "け", "katakana"],
  ["kana-k1", "コ", "こ", "katakana"],
  // K2: サ–ト (10)
  ["kana-k2", "サ", "さ", "katakana"],
  ["kana-k2", "シ", "し", "katakana"],
  ["kana-k2", "ス", "す", "katakana"],
  ["kana-k2", "セ", "せ", "katakana"],
  ["kana-k2", "ソ", "そ", "katakana"],
  ["kana-k2", "タ", "た", "katakana"],
  ["kana-k2", "チ", "ち", "katakana"],
  ["kana-k2", "ツ", "つ", "katakana"],
  ["kana-k2", "テ", "て", "katakana"],
  ["kana-k2", "ト", "と", "katakana"],
  // K3: ナ–ホ (10)
  ["kana-k3", "ナ", "な", "katakana"],
  ["kana-k3", "ニ", "に", "katakana"],
  ["kana-k3", "ヌ", "ぬ", "katakana"],
  ["kana-k3", "ネ", "ね", "katakana"],
  ["kana-k3", "ノ", "の", "katakana"],
  ["kana-k3", "ハ", "は", "katakana"],
  ["kana-k3", "ヒ", "ひ", "katakana"],
  ["kana-k3", "フ", "ふ", "katakana"],
  ["kana-k3", "ヘ", "へ", "katakana"],
  ["kana-k3", "ホ", "ほ", "katakana"],
  // K4: マ–ヨ (8)
  ["kana-k4", "マ", "ま", "katakana"],
  ["kana-k4", "ミ", "み", "katakana"],
  ["kana-k4", "ム", "む", "katakana"],
  ["kana-k4", "メ", "め", "katakana"],
  ["kana-k4", "モ", "も", "katakana"],
  ["kana-k4", "ヤ", "や", "katakana"],
  ["kana-k4", "ユ", "ゆ", "katakana"],
  ["kana-k4", "ヨ", "よ", "katakana"],
  // K5: ラ–ン (8)
  ["kana-k5", "ラ", "ら", "katakana"],
  ["kana-k5", "リ", "り", "katakana"],
  ["kana-k5", "ル", "る", "katakana"],
  ["kana-k5", "レ", "れ", "katakana"],
  ["kana-k5", "ロ", "ろ", "katakana"],
  ["kana-k5", "ワ", "わ", "katakana"],
  ["kana-k5", "ヲ", "を", "katakana"],
  ["kana-k5", "ン", "ん", "katakana"],
];

function buildKanaItem([unitId, targetKana, prompt, script]: KanaRowEntry): StudyItem {
  const strokeCount = KANJI_GEOMETRIES[targetKana]?.strokes.length ?? 1;
  const code = unitId.replace("kana-", "").toUpperCase();
  const scriptLabel = script === "katakana" ? "Katakana" : "Hiragana";
  return {
    id: `${unitId}-write-${targetKana}`,
    unitId,
    language: "JP",
    exerciseType: "kanji",
    isQuickEligible: false,
    sourceRef: `${scriptLabel} ${code}`,
    payload: {
      promptKana: prompt,
      promptMeaning: "",
      targetKanji: targetKana,
      fullWord: targetKana,
      strokeCount,
      askHint: `Target ${script}: ${targetKana} (prompt: ${prompt}, ${strokeCount} strokes).`,
    },
  };
}

/**
 * Complete 92 base kana Write cards (46 Hiragana H1–H5 + 46 Katakana K1–K5),
 * backed by official KanjiVG stroke geometries.
 */
export const KANA_STUDY_ITEMS: StudyItem[] = [
  ...HIRAGANA_ENTRIES.map(buildKanaItem),
  ...KATAKANA_ENTRIES.map(buildKanaItem),
];
