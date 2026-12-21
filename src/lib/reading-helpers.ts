import type { ReadingGlossaryEntry } from "@/data/graded-reading-types";
import { getStudyItemPtOverlay } from "@/i18n/localize";
import { stripInlineRuby } from "@/lib/reading-progress";
import { normalizeCardDefinition } from "@/lib/typography";
import type { Language, StudyItem, UiLocale, VocabPayload } from "@/types/nook";

export interface ReadingAudioChunk {
  index: number;
  paragraphIndex: number;
  text: string;
}

export interface WordDefinitionEntry {
  word: string;
  /** Optional dictionary/lemma form (e.g. "nouer" for "noué", "un renard" for "renards", "食べる" for "食べていた") */
  baseWord?: string;
  reading?: string;
  meaning: string;
  /** Optional JLPT (N5–N1) or CEFR (A1–C2) proficiency tag for single-word lookups */
  level?: string;
  /** Lowercased / normalized lookup key */
  key: string;
  /** True when the entry comes from the chapter's curated glossary */
  fromGlossary: boolean;
}

export interface TextWordSegment {
  text: string;
  entry?: WordDefinitionEntry;
}

/**
 * Split a reading chapter into natural sentence-level chunks for reliable
 * Play / Pause resume and scrubbing across all browsers (including iOS Safari).
 */
export function splitChapterIntoAudioChunks(
  paragraphs: ReadonlyArray<{ text: string }>,
  language: Language
): ReadingAudioChunk[] {
  const chunks: ReadingAudioChunk[] = [];

  paragraphs.forEach((para, paragraphIndex) => {
    const plain = stripInlineRuby(para.text).trim();
    if (!plain) return;

    const rawSentences =
      language === "JP"
        ? splitJapaneseSentences(plain)
        : splitFrenchSentences(plain);

    for (const sentence of rawSentences) {
      const cleaned = sentence.trim();
      if (!cleaned) continue;
      chunks.push({
        index: chunks.length,
        paragraphIndex,
        text: cleaned,
      });
    }
  });

  return chunks;
}

const JP_NON_QUOTE_TO_PREFIX_RE =
  /^(?:とても|ときどき|ところが|ところで|とにかく|とりあえず|たとえば|ともかく|とうとう|とくに|とつぜん)/;

function splitJapaneseSentences(text: string): string[] {
  const out: string[] = [];
  let buf = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    buf += ch;
    if (ch === "。" || ch === "！" || ch === "？") {
      let lastEndMark = ch;
      // Keep consecutive sentence-ending marks together (e.g. ！？, ？！, ！！, ？？)
      while (
        i + 1 < text.length &&
        (text[i + 1] === "。" || text[i + 1] === "！" || text[i + 1] === "？")
      ) {
        i++;
        lastEndMark = text[i];
        buf += lastEndMark;
      }
      // Keep immediately trailing closing quotes/brackets attached to this sentence
      let hasClosingQuote = false;
      while (
        i + 1 < text.length &&
        (text[i + 1] === "」" || text[i + 1] === "』" || text[i + 1] === "）")
      ) {
        i++;
        buf += text[i];
        hasClosingQuote = true;
      }
      // Keep quoted statements/exclamations/questions followed by quotation particle と / って
      // inside the enclosing sentence (e.g. 「あ！」と声を上げてしまいました。, 「分かった。」と言った。),
      // while still splitting before standalone と-initial adverbs/conjunctions (e.g. すごい！とても嬉しい。).
      const nextSlice = text.slice(i + 1);
      const isQuoteAttribution =
        (nextSlice.startsWith("と") && !JP_NON_QUOTE_TO_PREFIX_RE.test(nextSlice)) ||
        nextSlice.startsWith("って");
      if (
        (lastEndMark === "！" || lastEndMark === "？" || (hasClosingQuote && lastEndMark === "。")) &&
        isQuoteAttribution
      ) {
        continue;
      }
      if (buf.trim()) out.push(buf.trim());
      buf = "";
    }
  }
  if (buf.trim()) out.push(buf.trim());
  return out;
}

function splitFrenchSentences(text: string): string[] {
  // Split after sentence-ending punctuation (including spaced closing guillemets/quotes) followed by whitespace,
  // while avoiding splits after common honorific abbreviations, single-letter initials (e.g. "L. V."),
  // or right before a closing quote.
  const parts = text.split(
    /(?<!\b(?:M|Mr|Mrs|Ms|Mme|Mlle|Dr|St|Ste|Prof|Sr|Sra)\.)(?<!(?:^|[\s«“"'(])[A-ZÀ-ÖØ-Þ]\.)(?<=[.!?…](?:\s*»|[”"'’)])*)(?=\s+(?![»”"'’)]))/u
  );
  // The split is zero-width, so each part keeps its leading whitespace. Merges append the raw
  // part to keep the source gap (double spaces, NBSP) so sentence offsets stay exact.
  const merged: string[] = [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const prev = merged.length > 0 ? merged[merged.length - 1] : "";
    // Merge lowercase dialogue attributions/continuations (e.g. "dit-elle.", "s’écrie...", "qu’elle...")
    // after closing quotes or mid-sentence exclamation/question/ellipsis marks,
    // or short tail/signature fragments like "— J. »" (never standalone exclamations like "Ah !" or opening quotes).
    const isDialogueAttribution =
      prev.length > 0 && /[»”"'’!?…]$/.test(prev) && /^[a-zà-öø-ÿœæ]/u.test(trimmed);
    const isShortFragment =
      prev.length > 0 &&
      trimmed.length <= 6 &&
      !/^[«“"']/.test(trimmed) &&
      (/^[—–\-]/.test(trimmed) || /[»”"'’]$/.test(trimmed)) &&
      /^[—–\-»”"'’.,!?\s\w]{1,6}$/u.test(trimmed);
    // Abbreviations that do not end the sentence when the text continues in lowercase
    // ("etc. dans", "p. ex. les") or with the era marker ("av. J.-C.").
    const isAbbreviationContinuation =
      prev.length > 0 &&
      ((FR_CONTINUING_ABBREV_END_RE.test(prev) && /^[a-zà-öø-ÿœæ0-9]/u.test(trimmed)) ||
        (/(?:^|[\s(])(?:av|apr)\.$/i.test(prev) && /^J\.-C\./.test(trimmed)));
    if (isDialogueAttribution || isShortFragment || isAbbreviationContinuation) {
      merged[merged.length - 1] = `${prev}${part.replace(/\s+$/u, "")}`;
    } else {
      merged.push(trimmed);
    }
  }
  return merged;
}

const FR_CONTINUING_ABBREV_END_RE = /(?:^|[\s(])(?:etc|ex|p|av|apr|env|cf)\.$/i;

export interface ReadingSentenceSpan {
  /** Original sentence text (preserves inline Japanese ruby annotations) */
  raw: string;
  /** Plain sentence text without inline ruby annotations */
  plain: string;
  /** Start offset in the paragraph's plain text (for clue highlight alignment) */
  plainStart: number;
  /** End offset in the paragraph's plain text */
  plainEnd: number;
}

/**
 * Split a story paragraph into sentence spans while preserving inline ruby
 * annotations and computing exact plain-text offsets for clue highlighting.
 */
export function splitParagraphIntoSentences(
  text: string,
  language: Language
): ReadingSentenceSpan[] {
  const rawSentences =
    language === "JP"
      ? splitJapaneseSentences(text)
      : splitFrenchSentences(text);

  const fullPlain = language === "JP" ? stripInlineRuby(text) : text;
  const spans: ReadingSentenceSpan[] = [];
  let cursor = 0;

  for (const raw of rawSentences) {
    const plain = language === "JP" ? stripInlineRuby(raw) : raw;
    const foundIdx = fullPlain.indexOf(plain, cursor);
    const plainStart = foundIdx >= 0 ? foundIdx : cursor;
    const plainEnd = plainStart + plain.length;
    spans.push({ raw, plain, plainStart, plainEnd });
    cursor = plainEnd;
  }

  return spans;
}

/**
 * Resolve a pre-bundled English or Portuguese sentence translation for a built-in
 * story paragraph when the bundled translation has the exact same sentence count
 * as the source paragraph (0ms, $0). Returns null if sentence counts differ.
 */
export function getBundledSentenceTranslation(
  translatedParagraph: string | undefined,
  sentenceIndex: number,
  expectedSentenceCount: number
): string | null {
  if (!translatedParagraph || expectedSentenceCount <= 0 || sentenceIndex < 0) {
    return null;
  }
  const trimmed = translatedParagraph.trim();
  if (!trimmed) return null;
  if (expectedSentenceCount === 1) return trimmed;
  const parts = splitFrenchSentences(trimmed);
  if (parts.length !== expectedSentenceCount) return null;
  return parts[sentenceIndex]?.trim() || null;
}

const FR_ARTICLE_PREFIX = /^(?:l['’]|le\s+|la\s+|les\s+|un\(e\)\s+|un\s+|une\s+|des\s+|du\s+|de\s+l['’]|de\s+la\s+|au\s+|aux\s+)/i;

function normalizeFrMatchKey(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ");
}

function stripFrArticle(s: string): string {
  return s.replace(FR_ARTICLE_PREFIX, "").trim();
}

const JP_PURE_HIRAGANA_RE = /^[\u3041-\u3096ー]+$/;
const JP_I_COL_RE = /[いきぎしじちぢにひびぴみり]$/;
const JP_E_COL_RE = /[えけげせぜてでねへべぺめれ]$/;
const JP_IE_COL_RE = /[いきぎしじちぢにひびぴみりえけげせぜてでねへべぺめれ]$/;

/**
 * Fallback regex to segment unannotated Japanese plain text when Intl.Segmenter is unavailable.
 * Avoids swallowing trailing particles while preserving common verb okurigana like 上がる/落とす/増やす/泳いで/読んでいます.
 */
export const JP_PLAIN_TAPPABLE_WORD_RE =
  /([\u30a0-\u30ffー]{2,}|[\u4e00-\u9faf\u3005]+(?:(?:(?![をがにのでとはもへや])[\u3041-\u3096]){1,2}[\u4e00-\u9faf\u3005]+)?(?:(?:んで|いで|が[るっらりれな]|と[すさしせ]|や[すさしせか]|ども)(?:(?![をがにのでとはもへや])[\u3041-\u3096]){0,4}|(?:(?![をがにのでとはもへや])[\u3041-\u3096]){0,4})|(?:(?![をがにのでとはもへや])[\u3041-\u3096ー]){2,})/g;

let cachedJaWordSegmenter: Intl.Segmenter | null | undefined;

function getJaWordSegmenter(): Intl.Segmenter | null {
  if (cachedJaWordSegmenter !== undefined) return cachedJaWordSegmenter;
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    try {
      cachedJaWordSegmenter = new Intl.Segmenter("ja", { granularity: "word" });
      return cachedJaWordSegmenter;
    } catch {
      cachedJaWordSegmenter = null;
      return null;
    }
  }
  cachedJaWordSegmenter = null;
  return null;
}

const JP_PLAIN_NON_TAPPABLE_RE =
  /^(?:[\u3041-\u3096]|です|ですね|ですよ|ですか|でしょう|ろう|ろうと|だろう|だろうと|のでしょう|のですね|のですよ|のですか|なのでしょう|なのですね|なのですよ|なのですか|なんでしょう|なんですね|なんですよ|なんですか|なんだろう|なんだろうと|んでしょう|んですね|んですよ|んですか|たんです|たんですね|たんですよ|たんですか|たんでした|たんでしょう|たんだ|ます|ますね|ますよ|ますか|ました|ません|ませんでした|ましょう|でした|した|して|します|しますね|しますよ|しますか|しました|しません|しましょう|しませんでした|しなくて?|しなければ|くだ(?:さ(?:った(?:ら|り)?|って|い(?:ます(?:ね|よ|か)?|ました|ません(?:でした)?|ましょう)?|ら(?:ない|なくて?|なければ|なかった(?:ら|り)?|ず)))?|さい|って|っていう|った|ったら|ったり|っと|んで|んだ|てい|ていて|ている|ていた|ていたら|ていたり|ていれば|ています|ていますね|ていますよ|ていますか|ていました|ていません(?:でした)?|ていない|ていなかった|ていなくて?|ていなければ|(?:って|んで)(?:いる|いた|います(?:ね|よ|か)?|いました|いません(?:でした)?|いない|いなかった|いなくて?)|(?:で|って|んで)くれる|いますね|いますよ|いますか|いました|いません(?:でした)?|しまいました|しまいません(?:でした)?|しまいましょう|しまいます(?:ね|よ|か)?|しまった(?:んだ|んです(?:ね|よ|か)?|んでした|んでしょう)?|しまって|しまったら|しまったり|しまえば|しまおう|しまい|しまわ(?:ない|なくて?|なければ|なかろう|なかった(?:ら|り|んだ|んです(?:ね|よ|か)?|んでした|んでしょう)?|ず)|なかった|なかったら|なかったり|なかったんだ|なかったんです(?:ね|よ|か)?|なかったんでした|なかったんでしょう|たら|たり|おいた(?:ら|り|んだ|んです(?:ね|よ|か)?|んでした|んでしょう)?|おいて|おくれ|おき(?:ます(?:ね|よ|か)?|ました|ません(?:でした)?|ましょう)|おり(?:ます(?:ね|よ|か)?|ました|ません(?:でした)?|ましょう)|てくれ(?:た(?:ら|り|んだ|んです(?:ね|よ|か)?|んでした|んでしょう)?|て(?:い(?:る|た(?:ら|り|んだ|んです(?:ね|よ|か)?|んでした|んでしょう)?|て|れば|ます(?:ね|よ|か)?|ました|ません(?:でした)?|ましょう|ない|なくて?|なければ|なかろう|なかった(?:ら|り|んだ|んです(?:ね|よ|か)?|んでした|んでしょう)?)?)?|る|ます(?:ね|よ|か)?|ました|ません(?:でした)?|ましょう|ない|なくて?|なかろう|なかった(?:ら|り|んだ|んです(?:ね|よ|か)?|んでした|んでしょう)?))$/;
const JP_TE_ONLY_PROGRESSIVE_RE =
  /^(?:いる|いた|います|いました|いません|いない|いなかった)$/;
const JP_KANJI_OR_KANA_INFLECTION_RE = /^(?:んで|んだ|って|った|てい|て|たら|たり|た)$/;
const JP_DIRECT_INFLECTION_RE =
  /^(?:ます(?:ね|よ|か)?|ました|ません|ましょう|ない|なかった|なく|ず|にく(?:い|か|く|ければ)|やす(?:い|か|くない|く|ければ)|すぎる|すぎた|たい|たかった|たく|れる|れた|られる|られた|させる|させた|れ)$/;
const JP_SINGLE_KANJI_DIRECT_INFLECTION_RE =
  /^(?:かれる|かれた|かせる|かせた|かせない|たせる|させる|ませる|ませた|られる|られた|られない|われる|われた|われない|まれる|まれた|まれない|たれる|たれた|たれない|ける|けたい|しく|かって|かった|さって|さった|まして|おうと|[おこごとのぼろ]う|[べけきげえてめせねれ][たて])$/;
const JP_SINGLE_KANJI_RE = /^[\u4e00-\u9faf\u3005]$/;
const JP_ENDS_WITH_KANA_RE = /[\u3041-\u3096]$/;
const JP_TE_DE_END_RE = /[てで]$/;
const JP_ICHIDAN_OR_KURU_KANJI_RE = /^[見寝着出似煮居来得経射診観]$/;
// Single-kanji godan -u / -mu verbs whose Vたい form ICU splits as 会|いたい / 読|みたい
const JP_SINGLE_KANJI_GODAN_U_RE =
  /^[言会買使洗歌思違払飼拾追吸這舞縫酔沿戦救祝問請襲雇迷笑習願貰伺揃培補賄担狙奪嫌慕呪償賑通合行疑失従養競誓負構伴敬漂潤装叶占整添集狂]$/;
const JP_GODAN_MU_TAI_KANJI_RE = /^[読飲住頼進噛包囲盗踏望込編産刻含挟]$/;
const JP_ENDS_WITH_KANJI_RE = /[\u4e00-\u9faf\u3005]$/;
const JP_STARTS_WITH_KANJI_RE = /^[\u4e00-\u9faf\u3005]/;
// Kana that start words ICU splits off (あたたかさ, おそく, そまり, らせん, さっくり)
const JP_KANA_RUN_START_RE = /^[あおそらさ]$/;
const JP_PARTICLE_SHAPED_START_RE = /^[ねかは]$/;
const JP_SINGLE_PARTICLE_RE = /^[のがにをはでともへ]$/;
const JP_MULTI_PARTICLE_RE = /^(?:ほど|まで|から|より|だけ|など)$/;
const JP_HIRAGANA_ONLY_RE = /^[\u3041-\u3096ー]+$/;
const JP_OPENING_OR_BREAK_PUNCT_RE = /[、。！？!?「『（(\[【〈《"“‘\s]$/;
const JP_CHANTO_NAME_RE =
  /^(?:あめ|めい|みけ|ミケ|タマ|ポチ|ハナ|モモ|ユキ|ソラ|ハル|ナナ|リク|カイ|リン|レオ|ココ|マヤ|ユイ|サクラ|ミミ|クロ|シロ|あか|わん|お?(?:かあ|とう|にい|ばあ|じい)|おねえ)$/;
const JP_INFLECTION_TAIL_RE =
  /^(?:ない|なか|なく|なけ|なさ|せる|せた|せて|せま|せら|せな|ずに|ず$|れる|れた|れて|れま|れな|ます|ませ|まし)/;
// Compound verb heads ICU splits off their second kanji (手|伝って, 頑|張って, 間|違って, 申|し|込んで)
const JP_COMPOUND_VERB_HEADS: Record<string, { mid: string; tail: RegExp }> = {
  手: { mid: "", tail: /^伝/ },
  頑: { mid: "", tail: /^張/ },
  間: { mid: "", tail: /^違/ },
  申: { mid: "し", tail: /^込/ },
};
const JP_GODAN_GU_KANJI_RE = /^[泳急脱騒防注繋稼継仰研紡漕嗅寛凌捧剥塞担跨喘]$/;
const JP_SHII_GARU_KANJI_RE = /^[嬉欲寂悲楽恋悔怪珍苦淋惜眩]$/;
const JP_GA_TTE_STEM_RE =
  /^(?:[\u4e00-\u9faf\u3005]|[\u4e00-\u9faf\u3005]+[いきぎしじちぢにひびぴみりえけげせぜねへべぺめれっ][\u4e00-\u9faf\u3005]|[嬉欲寂悲楽恋悔怪珍苦淋惜眩]し)$/;
const JP_GA_VERB_FOLLOW_RE = /^(?:ない|なか|なく|ず|れる|れた|れ|せる|ます|まし)/;
const JP_RENYOU_KANJI_PREFIX_RE =
  /^[\u4e00-\u9faf\u3005]+[いきぎしじちぢひびぴみりえけげせぜねへべぺめれっ]$/;
// Kanji + い ren'youkei verb stems that legitimately begin compound verbs (思い出す, 買い戻す, 追い払う)
const JP_NON_ADJ_I_STEM_PREFIXES = new Set([
  "思い",
  "買い",
  "追い",
  "笑い",
  "使い",
  "祝い",
  "違い",
  "向かい",
  "払い",
  "飼い",
  "拾い",
  "手伝い",
  "這い",
  "舞い",
  "縫い",
  "酔い",
  "沿い",
  "戦い",
  "出会い",
]);
const JP_OKURIGANA_BRIDGE_RE =
  /^[かきくけさしせちりべめえれわぎじびぐぶげぜごづぷぺこすつぬふむゆるらたなねばまみ]$/;
const JP_MASU_SUFFIX_RE = /^(?:した|せん|す(?:ね|よ|か)?|しょう)$/;
const JP_GODAN_SU_KA_EXCLUDED_RE =
  /^(?:何|誰|静|豊|確|細|暖|温|柔|愚|密|遥|僅|微|日|度|回|年|月|週|分|秒|時|円|万|千|百|億|人|個|本|枚|軒|台|匹|冊|杯|名|歳|才|番)か$/;
const JP_KA_KATTA_EXCLUDED_RE =
  /^(?:何|誰|静|豊|確|愚|密|遥|僅|微|日|度|回|年|月|週|分|秒|時|円|万|千|百|億|人|個|本|枚|軒|台|匹|冊|杯|名|歳|才|番)か$/;
const JP_NON_SURU_STEM_RE =
  /^(?:今|今日|昨日|明日|毎日|毎週|毎月|毎年|時間|今週|来週|先週|今月|来月|先月|今年|来年|去年|今朝|今夜|何|誰|少し|[日度年月週分秒時円万千百億人個本枚軒台匹冊杯名歳才番])$/;
const JP_GODAN_SU_CURATED_STEM_RE =
  /^(?:落と|[増冷燃生絶肥]や|[伸延飛遊喜学選呼運結]ば|[鳴減散暮照濡凝走降知反漏晴枯荒揺]ら|[交合回表現煩惑]わ)$/;
const JP_SINGLE_KANJI_GODAN_SU_RE =
  /^[話消渡探貸返戻直壊出押流残治通映写移潰殺隠離放回倒試許外崩挿刺指差足示表訳越干]$/;
function isGodanSuStem(stem: string): boolean {
  return (
    (/^[\u4e00-\u9faf\u3005][ごこか]$/.test(stem) && !JP_GODAN_SU_KA_EXCLUDED_RE.test(stem)) ||
    JP_GODAN_SU_CURATED_STEM_RE.test(stem) ||
    JP_SINGLE_KANJI_GODAN_SU_RE.test(stem)
  );
}
const JP_GARU_FOLLOW_RE =
  /^(?:って|った(?:ら|り)?|っ$|る$|り(?:ます|ました|ません|ましょう|ま|た|て|ながら)?$|れ(?:ば|る|た|て|ない)?$|ら(?:ない|なか|なく|ず|れ|せ)?$|られる$|られた$|られない$|ろう$)/;

/**
 * Segment unannotated Japanese plain text (pasted/extracted articles and unmatched
 * kana runs in graded stories) into tappable words using Intl.Segmenter("ja"), merging
 * split verb/adjective inflections while skipping standalone particles and copula boilerplate.
 */
export function segmentJpPlainTappableWords(
  text: string,
  options?: { leadingKanji?: string; precededByTeDe?: boolean }
): Array<{ start: number; end: number; text: string }> {
  if (!text) return [];
  const leadingKanji = options?.leadingKanji?.trim() || "";
  const prefixOffset = leadingKanji.length;
  const workText = prefixOffset > 0 ? `${leadingKanji}${text}` : text;

  const segmenter = getJaWordSegmenter();
  if (!segmenter) {
    const out: Array<{ start: number; end: number; text: string }> = [];
    JP_PLAIN_TAPPABLE_WORD_RE.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = JP_PLAIN_TAPPABLE_WORD_RE.exec(workText)) !== null) {
      if (m.index < prefixOffset) continue;
      const segText = m[1];
      if (JP_PLAIN_NON_TAPPABLE_RE.test(segText)) continue;
      out.push({
        start: m.index - prefixOffset,
        end: m.index + segText.length - prefixOffset,
        text: segText,
      });
    }
    return out;
  }

  const rawParts: Array<{ start: number; end: number; text: string; isWordLike: boolean }> = [];
  for (const part of segmenter.segment(workText)) {
    const isPureNum = /^[0-9０-９]+$/.test(part.segment);
    rawParts.push({
      start: part.index,
      end: part.index + part.segment.length,
      text: part.segment,
      isWordLike: Boolean(part.isWordLike) && !isPureNum,
    });
  }

  // Split known Intl.Segmenter cross-morpheme fusions:
  // - 丸|くし|て -> 丸|く|し|て (adverbial -く + して)
  // - 深|くう|な|ず|き / 力強|くう|な|ずい -> 深|く|う|な|ず|き (adverbial -く + うなずく)
  // - 金|はい|り|ま|せん -> 金|は|い|り|ま|せん (topic particle は + いりません)
  // - 出し|て|はい|け|ない -> 出し|て|は|い|け|ない (〜てはいけない)
  // - 犍陀多|のぶ|ら|下がる -> 犍陀多|の|ぶ|ら|下がる (particle の + ぶら下がる)
  // - ガラス|のむ|こう -> ガラス|の|む|こう (particle の + むこう)
  // - っ|たよ / れ|たね -> っ|た|よ / れ|た|ね (past た + sentence-final particle)
  const parts: Array<{ start: number; end: number; text: string; isWordLike: boolean }> = [];
  for (let idx = 0; idx < rawParts.length; idx++) {
    const part = rawParts[idx];
    const prev = parts.length > 0 ? parts[parts.length - 1] : null;
    const next = idx + 1 < rawParts.length ? rawParts[idx + 1] : null;
    const afterNext = idx + 2 < rawParts.length ? rawParts[idx + 2] : null;
    const prevContig = prev !== null && prev.isWordLike && prev.end === part.start;
    const prevHasKanji = prevContig && JP_HAS_KANJI_RE.test(prev.text);
    const prevEndsWithTeDe =
      (idx === 0 && Boolean(options?.precededByTeDe)) ||
      (prevContig && JP_TE_DE_END_RE.test(prev.text));
    const nextContig = next !== null && next.isWordLike && next.start === part.end;
    const afterNextContig =
      nextContig && afterNext !== null && afterNext.isWordLike && afterNext.start === next.end;
    if (part.isWordLike && part.text === "ったらしい" && prevContig) {
      parts.push(
        { start: part.start, end: part.start + 1, text: "っ", isWordLike: true },
        { start: part.start + 1, end: part.start + 2, text: "た", isWordLike: true },
        { start: part.start + 2, end: part.end, text: "らしい", isWordLike: true }
      );
      continue;
    }
    if (
      part.isWordLike &&
      ((prevContig &&
        (part.text === "たよ" || part.text === "たらしい") &&
        (prev.text.endsWith("っ") ||
          (JP_IE_COL_RE.test(prev.text) && !JP_SINGLE_PARTICLE_RE.test(prev.text)) ||
          JP_ICHIDAN_OR_KURU_KANJI_RE.test(prev.text))) ||
        (prevContig &&
          part.text === "たね" &&
          (prev.text.endsWith("っ") ||
            prev.text === "い" ||
            prev.text.endsWith("てい") ||
            prev.text.endsWith("でい") ||
            /^(?:着|向|歩|書|聞|働|泳|急|脱|繋|つ|あ|す|ぬ|わ|ふ)い$/.test(prev.text) ||
            (JP_IE_COL_RE.test(prev.text) &&
              !prev.text.endsWith("い") &&
              !JP_SINGLE_PARTICLE_RE.test(prev.text)) ||
            JP_ICHIDAN_OR_KURU_KANJI_RE.test(prev.text))) ||
        (prevContig && prev.text.endsWith("べた") && part.text === "いと") ||
        (prevContig && prev.text.endsWith("そう") && part.text === "なお") ||
        (prevContig && prev.text === "っ" && part.text === "ちの") ||
        // ICU fuses particle が with い from いる/います (猫|がい|ます): split it back.
        (prevContig &&
          !JP_ENDS_WITH_KANA_RE.test(prev.text) &&
          part.text === "がい" &&
          nextContig &&
          /^(?:ます|ません|まし|ない|なか|なく|る|た|て)/.test(next.text)) ||
        (prevContig &&
          prev.text.endsWith("し") &&
          part.text === "ため" &&
          nextContig &&
          next.text === "い" &&
          afterNextContig &&
          afterNext.text === "ちゃん") ||
        (prevContig &&
          prev.text === "わら" &&
          part.text === "かな") ||
        (nextContig &&
          part.text === "につけ" &&
          /^(?:た|る|ま|ます|ました|ません|ない|なか|なく)$/.test(next.text)) ||
        (prevContig &&
          nextContig &&
          part.text === "にし" &&
          (/^(?:て|た|ま|ない|なか|なく|すぎ|やす|にく)/.test(next.text) ||
            (next.text === "や" &&
              afterNextContig &&
              /^(?:すか|すくない|すく)$/.test(afterNext.text)) ||
            (next.text === "に" && afterNextContig && afterNext.text === "く") ||
            (next.text === "な" &&
              afterNextContig &&
              afterNext.text === "け" &&
              idx + 4 < rawParts.length &&
              rawParts[idx + 3].isWordLike &&
              rawParts[idx + 3].start === afterNext.end &&
              rawParts[idx + 3].text === "れ" &&
              rawParts[idx + 4].isWordLike &&
              rawParts[idx + 4].start === rawParts[idx + 3].end &&
              rawParts[idx + 4].text === "ば"))) ||
        (nextContig &&
          ((part.text === "のむ" && next.text === "こう") ||
            (prevHasKanji &&
              ((part.text === "くし" &&
                /^(?:て|た|たら|たり|ます|ました|ません|ましょう|ま)/.test(next.text)) ||
                (part.text === "くう" &&
                  next.text === "な" &&
                  afterNextContig &&
                  /^ず/.test(afterNext.text)) ||
                (part.text === "はい" &&
                  next.text === "り" &&
                  afterNextContig &&
                  /^(?:ます|ました|ません|ましょう|ま)/.test(afterNext.text)) ||
                (part.text === "のぶ" && next.text === "ら"))) ||
            (prevEndsWithTeDe &&
              part.text === "はい" &&
              next.text === "け" &&
              afterNextContig &&
              /^(?:ない|なか|なく|ません|ま)/.test(afterNext.text)))))
    ) {
      parts.push(
        { start: part.start, end: part.start + 1, text: part.text.slice(0, 1), isWordLike: true },
        { start: part.start + 1, end: part.end, text: part.text.slice(1), isWordLike: true }
      );
      continue;
    }
    // Counter 回 + し/す (e.g. 深呼吸を2回して -> 2|回し|て, 3回すれば -> 3|回す|れ|ば):
    // split back so counter 回 is never treated as verb 回す.
    if (
      part.isWordLike &&
      /^回[しす]/.test(part.text) &&
      part.start > 0 &&
      /[0-9０-９一二三四五六七八九十百千万何数毎]/.test(workText[part.start - 1])
    ) {
      parts.push(
        { start: part.start, end: part.start + 1, text: "回", isWordLike: true },
        { start: part.start + 1, end: part.end, text: part.text.slice(1), isWordLike: true }
      );
      continue;
    }
    // Normalize ICU-split 〜やすい / 〜にくい inflections after verb ren'youkei stems:
    // - 食|べ|や|すか|っ|た -> 食|べ|やすか|っ|た, 読み|や|すくない -> 読み|やすくない
    // - 食|べ|やす|け|れ|ば -> 食|べ|やすければ, 食|べ|に|く|け|れ|ば -> 食|べ|にくければ
    // - 言|いやす|か|っ|た / 言|いやす|け|れ|ば / 飲|みや|すか|っ|た / 分|か|りや|すか|っ|た
    // - 食|べ|に|く|か|っ|た / 食|べ|に|く|く|ない / 分|かりに|く|か|っ|た / 分|かりに|く|け|れ|ば
    if (part.isWordLike && prevContig && nextContig) {
      const prevPrevPart = parts.length >= 2 ? parts[parts.length - 2] : null;
      const prevPrevContig =
        prevPrevPart !== null && prevPrevPart.isWordLike && prevPrevPart.end === prev.start;
      const prev3Part = parts.length >= 3 ? parts[parts.length - 3] : null;
      const prev3Contig =
        prevPrevContig &&
        prev3Part !== null &&
        prev3Part.isWordLike &&
        prev3Part.end === prevPrevPart.start;
      const isRawKerebaAt = (startIdx: number): boolean =>
        startIdx > 0 &&
        startIdx + 2 < rawParts.length &&
        rawParts[startIdx].isWordLike &&
        rawParts[startIdx].start === rawParts[startIdx - 1].end &&
        rawParts[startIdx].text === "け" &&
        rawParts[startIdx + 1].isWordLike &&
        rawParts[startIdx + 1].start === rawParts[startIdx].end &&
        rawParts[startIdx + 1].text === "れ" &&
        rawParts[startIdx + 2].isWordLike &&
        rawParts[startIdx + 2].start === rawParts[startIdx + 1].end &&
        rawParts[startIdx + 2].text === "ば";
      const isRawNakerebaAt = (startIdx: number): boolean =>
        startIdx > 0 &&
        startIdx + 3 < rawParts.length &&
        rawParts[startIdx].isWordLike &&
        rawParts[startIdx].start === rawParts[startIdx - 1].end &&
        rawParts[startIdx].text === "な" &&
        rawParts[startIdx + 1].isWordLike &&
        rawParts[startIdx + 1].start === rawParts[startIdx].end &&
        rawParts[startIdx + 1].text === "け" &&
        rawParts[startIdx + 2].isWordLike &&
        rawParts[startIdx + 2].start === rawParts[startIdx + 1].end &&
        rawParts[startIdx + 2].text === "れ" &&
        rawParts[startIdx + 3].isWordLike &&
        rawParts[startIdx + 3].start === rawParts[startIdx + 2].end &&
        rawParts[startIdx + 3].text === "ば";
      const isValidYasuKuFollowAt = (followIdx: number): boolean =>
        followIdx >= rawParts.length ||
        !rawParts[followIdx].isWordLike ||
        rawParts[followIdx].start !== rawParts[followIdx - 1].end ||
        /^(?:て|ない|なか|なく|なっ|なり|なる|なら)$/.test(rawParts[followIdx].text) ||
        isRawNakerebaAt(followIdx);
      const isPrevVerbRenyouStem =
        (JP_HAS_KANJI_RE.test(prev.text) &&
          (JP_IE_COL_RE.test(prev.text) || JP_ICHIDAN_OR_KURU_KANJI_RE.test(prev.text))) ||
        prev.text === "つけ" ||
        (prev.text.length === 1 &&
          JP_IE_COL_RE.test(prev.text) &&
          prevPrevContig &&
          JP_HAS_KANJI_RE.test(prevPrevPart.text)) ||
        (prev.text === "し" && prevPrevContig && prevPrevPart.text === "に") ||
        (prev.text === "り" &&
          prevPrevContig &&
          (prevPrevPart.text === "わか" ||
            (prevPrevPart.text === "か" && prev3Contig && JP_HAS_KANJI_RE.test(prev3Part.text))));

      if (isPrevVerbRenyouStem && part.text === "やす" && isRawKerebaAt(idx + 1)) {
        parts.push({
          start: part.start,
          end: rawParts[idx + 3].end,
          text: "やすければ",
          isWordLike: true,
        });
        idx += 3;
        continue;
      }
      if (isPrevVerbRenyouStem && part.text === "や") {
        if (next.text === "すか" && afterNextContig && afterNext.text === "っ") {
          parts.push({ start: part.start, end: next.end, text: "やすか", isWordLike: true });
          idx += 1;
          continue;
        }
        if (next.text === "すくない") {
          parts.push({ start: part.start, end: next.end, text: "やすくない", isWordLike: true });
          idx += 1;
          continue;
        }
        if (next.text === "すく" && isValidYasuKuFollowAt(idx + 2)) {
          parts.push({ start: part.start, end: next.end, text: "やすく", isWordLike: true });
          idx += 1;
          continue;
        }
      }
      if (
        /^[いきぎしじちにひびみりえけげせねべめれ]や$/.test(part.text) &&
        (prevHasKanji ||
          prev.text === "わか" ||
          (prev.text === "か" && prevPrevContig && JP_HAS_KANJI_RE.test(prevPrevPart.text)))
      ) {
        if (next.text === "すか" && afterNextContig && afterNext.text === "っ") {
          parts.push(
            { start: part.start, end: part.start + 1, text: part.text[0], isWordLike: true },
            { start: part.start + 1, end: next.end, text: "やすか", isWordLike: true }
          );
          idx += 1;
          continue;
        }
        if (next.text === "すくない") {
          parts.push(
            { start: part.start, end: part.start + 1, text: part.text[0], isWordLike: true },
            { start: part.start + 1, end: next.end, text: "やすくない", isWordLike: true }
          );
          idx += 1;
          continue;
        }
        if (next.text === "すく" && isValidYasuKuFollowAt(idx + 2)) {
          parts.push(
            { start: part.start, end: part.start + 1, text: part.text[0], isWordLike: true },
            { start: part.start + 1, end: next.end, text: "やすく", isWordLike: true }
          );
          idx += 1;
          continue;
        }
      }
      if (prevHasKanji && /^[いきぎしじちにひびみりえけげせねべめれ]やす$/.test(part.text)) {
        if (next.text === "か" && afterNextContig && afterNext.text === "っ") {
          parts.push(
            { start: part.start, end: part.start + 1, text: part.text[0], isWordLike: true },
            { start: part.start + 1, end: next.end, text: "やすか", isWordLike: true }
          );
          idx += 1;
          continue;
        }
        if (isRawKerebaAt(idx + 1)) {
          parts.push(
            { start: part.start, end: part.start + 1, text: part.text[0], isWordLike: true },
            { start: part.start + 1, end: rawParts[idx + 3].end, text: "やすければ", isWordLike: true }
          );
          idx += 3;
          continue;
        }
      }
      if (isPrevVerbRenyouStem && part.text === "に" && next.text === "く" && afterNextContig) {
        if (
          afterNext.text === "か" &&
          idx + 3 < rawParts.length &&
          rawParts[idx + 3].isWordLike &&
          rawParts[idx + 3].start === afterNext.end &&
          rawParts[idx + 3].text === "っ"
        ) {
          parts.push({ start: part.start, end: afterNext.end, text: "にくか", isWordLike: true });
          idx += 2;
          continue;
        }
        if (afterNext.text === "く" && isValidYasuKuFollowAt(idx + 3)) {
          parts.push({ start: part.start, end: afterNext.end, text: "にくく", isWordLike: true });
          idx += 2;
          continue;
        }
        if (isRawKerebaAt(idx + 2)) {
          parts.push({
            start: part.start,
            end: rawParts[idx + 4].end,
            text: "にくければ",
            isWordLike: true,
          });
          idx += 4;
          continue;
        }
      }
      if (
        /^[分掛懸助預授儲浸受]$/.test(prev.text) &&
        part.text === "かりに" &&
        next.text === "く" &&
        afterNextContig
      ) {
        if (
          afterNext.text === "か" &&
          idx + 3 < rawParts.length &&
          rawParts[idx + 3].isWordLike &&
          rawParts[idx + 3].start === afterNext.end &&
          rawParts[idx + 3].text === "っ"
        ) {
          parts.push(
            { start: part.start, end: part.start + 1, text: "か", isWordLike: true },
            { start: part.start + 1, end: part.start + 2, text: "り", isWordLike: true },
            { start: part.start + 2, end: afterNext.end, text: "にくか", isWordLike: true }
          );
          idx += 2;
          continue;
        }
        if (afterNext.text === "く" && isValidYasuKuFollowAt(idx + 3)) {
          parts.push(
            { start: part.start, end: part.start + 1, text: "か", isWordLike: true },
            { start: part.start + 1, end: part.start + 2, text: "り", isWordLike: true },
            { start: part.start + 2, end: afterNext.end, text: "にくく", isWordLike: true }
          );
          idx += 2;
          continue;
        }
        if (isRawKerebaAt(idx + 2)) {
          parts.push(
            { start: part.start, end: part.start + 1, text: "か", isWordLike: true },
            { start: part.start + 1, end: part.start + 2, text: "り", isWordLike: true },
            {
              start: part.start + 2,
              end: rawParts[idx + 4].end,
              text: "にくければ",
              isWordLike: true,
            }
          );
          idx += 4;
          continue;
        }
      }
    }
    // Family diminutive + ちゃん(と) split across 2-3 kana tokens (お|とう|ちゃん(と), お|か|あ|ちゃん(と), お|に|い|ちゃん(と), etc.)
    if (part.isWordLike && part.text === "お" && nextContig) {
      const twoTokMatch =
        /^(?:かあ|とう|にい|ねえ|ばあ|じい)$/.test(next.text) &&
        afterNextContig &&
        (afterNext.text === "ちゃんと" || afterNext.text === "ちゃん");
      const threeTokNext =
        afterNextContig && idx + 3 < rawParts.length ? rawParts[idx + 3] : null;
      const threeTokMatch =
        afterNextContig &&
        /^(?:かあ|とう|にい|ねえ|ばあ|じい)$/.test(`${next.text}${afterNext.text}`) &&
        threeTokNext !== null &&
        threeTokNext.isWordLike &&
        threeTokNext.start === afterNext.end &&
        (threeTokNext.text === "ちゃんと" || threeTokNext.text === "ちゃん");
      if (twoTokMatch) {
        parts.push({
          start: part.start,
          end: afterNext.start + 3,
          text: `お${next.text}ちゃん`,
          isWordLike: true,
        });
        if (afterNext.text === "ちゃんと") {
          parts.push({
            start: afterNext.start + 3,
            end: afterNext.end,
            text: "と",
            isWordLike: true,
          });
        }
        idx += 2;
        continue;
      }
      if (threeTokMatch && threeTokNext) {
        parts.push({
          start: part.start,
          end: threeTokNext.start + 3,
          text: `お${next.text}${afterNext.text}ちゃん`,
          isWordLike: true,
        });
        if (threeTokNext.text === "ちゃんと") {
          parts.push({
            start: threeTokNext.start + 3,
            end: threeTokNext.end,
            text: "と",
            isWordLike: true,
          });
        }
        idx += 3;
        continue;
      }
    }
    // 2-token curated diminutive (み|け, ミ|ケ, ソ|ラ, リ|ク, etc.) + ちゃん(と)
    if (
      part.isWordLike &&
      nextContig &&
      afterNextContig &&
      (afterNext.text === "ちゃんと" || afterNext.text === "ちゃん") &&
      JP_CHANTO_NAME_RE.test(`${part.text}${next.text}`)
    ) {
      parts.push({
        start: part.start,
        end: afterNext.start + 3,
        text: `${part.text}${next.text}ちゃん`,
        isWordLike: true,
      });
      if (afterNext.text === "ちゃんと") {
        parts.push({
          start: afterNext.start + 3,
          end: afterNext.end,
          text: "と",
          isWordLike: true,
        });
      }
      idx += 2;
      continue;
    }
    // Curated diminutive name + ちゃん(と) (あめ|ちゃん(と), めい|ちゃん(と), あか|ちゃん(と), わん|ちゃん(と)):
    // keep ちゃんと intact as the adverb after all other words (conjunctions, demonstratives, nouns, pronouns).
    if (
      part.isWordLike &&
      (part.text === "ちゃんと" || part.text === "ちゃん") &&
      prevContig &&
      (JP_CHANTO_NAME_RE.test(prev.text) || (part.text === "ちゃん" && prev.text === "ねえ"))
    ) {
      parts[parts.length - 1] = {
        start: prev.start,
        end: part.start + 3,
        text: `${prev.text}ちゃん`,
        isWordLike: true,
      };
      if (part.text === "ちゃんと") {
        parts.push({ start: part.start + 3, end: part.end, text: "と", isWordLike: true });
      }
      continue;
    }
    // Causal から + copula だ at a sentence end (終わっていた|からだ。), not 体 (からだ)
    if (
      part.isWordLike &&
      part.text === "からだ" &&
      prevContig &&
      /[たいるだ]$/.test(prev.text) &&
      !nextContig
    ) {
      parts.push(
        { start: part.start, end: part.start + 2, text: "から", isWordLike: true },
        { start: part.start + 2, end: part.end, text: "だ", isWordLike: true }
      );
      continue;
    }
    // ICU sometimes splits one hiragana off the front of a kana-only word (の|あ|た|たか|さ,
    // は|さ|っ|くり, 、ね|この, が|か|かって). Rejoin it when the fragment sits at a word boundary:
    // non-particle starters after a boundary or particle, and particle-shaped ね/か/は only where
    // a particle cannot stand (after punctuation, を, or が).
    if (
      part.isWordLike &&
      (JP_KANA_RUN_START_RE.test(part.text) || JP_PARTICLE_SHAPED_START_RE.test(part.text)) &&
      nextContig &&
      JP_HIRAGANA_ONLY_RE.test(next.text)
    ) {
      const prevIsBoundary = prev === null || !prev.isWordLike || prev.end !== part.start;
      const beforePrev = parts.length >= 2 ? parts[parts.length - 2] : null;
      const prevIsParticle =
        prevContig && (JP_SINGLE_PARTICLE_RE.test(prev.text) || JP_MULTI_PARTICLE_RE.test(prev.text));
      const prevIsAdjectiveI =
        prevContig &&
        (/[\u4e00-\u9faf\u3005]い$/.test(prev.text) ||
          (prev.text === "い" &&
            beforePrev !== null &&
            beforePrev.isWordLike &&
            beforePrev.end === prev.start &&
            JP_ENDS_WITH_KANJI_RE.test(beforePrev.text)));
      const isNekoAfterDetOrKo =
        part.text === "ね" &&
        next.text === "この" &&
        prevContig &&
        (prev.text === "その" || prev.text === "この" || prev.text === "あの" || prev.text === "子");
      const startOk = JP_KANA_RUN_START_RE.test(part.text)
        ? prevIsBoundary || prevIsParticle || prevIsAdjectiveI
        : isNekoAfterDetOrKo ||
          (prev !== null &&
            !prev.isWordLike &&
            prev.end === part.start &&
            JP_OPENING_OR_BREAK_PUNCT_RE.test(prev.text)) ||
          (prevContig && (prev.text === "を" || prev.text === "が"));
      if (startOk) {
        let text = part.text;
        let end = part.end;
        let j = idx + 1;
        // Absorb further single-kana fragments that lead into more hiragana (あ|た|たか, さ|っ|くり),
        // stopping before detached しまった (し|まっ) after a complete kana-run -て form.
        while (
          j + 1 < rawParts.length &&
          rawParts[j].text.length === 1 &&
          !JP_SINGLE_PARTICLE_RE.test(rawParts[j].text) &&
          rawParts[j + 1].isWordLike &&
          rawParts[j + 1].start === rawParts[j].end &&
          JP_HIRAGANA_ONLY_RE.test(rawParts[j + 1].text) &&
          !(
            text.length >= 2 &&
            rawParts[j].text === "だ" &&
            (rawParts[j + 1].text === "っ" || rawParts[j + 1].text === "ろう")
          ) &&
          !(
            rawParts[j].text === "し" &&
            rawParts[j + 1].text.startsWith("まっ") &&
            text.length >= 3 &&
            text.endsWith("て") &&
            (text.slice(0, -1).endsWith("っ") || JP_IE_COL_RE.test(text.slice(0, -1)))
          )
        ) {
          text += rawParts[j].text;
          end = rawParts[j].end;
          j += 1;
        }
        const tail = rawParts[j];
        const isAuxInflectionPrefix = !prevIsBoundary && /^(?:ら|さ)(?:[せれず]|な)/.test(text);
        const textEndsTeStem =
          !isAuxInflectionPrefix &&
          text.length >= 3 &&
          text.endsWith("て") &&
          (text.slice(0, -1).endsWith("っ") || JP_IE_COL_RE.test(text.slice(0, -1)));
        if (
          textEndsTeStem &&
          (tail.text === "しま" ||
            (tail.text === "し" &&
              j + 1 < rawParts.length &&
              rawParts[j + 1].isWordLike &&
              rawParts[j + 1].start === tail.end &&
              rawParts[j + 1].text.startsWith("まっ")))
        ) {
          parts.push({ start: part.start, end, text, isWordLike: true });
          idx = j - 1;
          continue;
        }
        if (
          !isAuxInflectionPrefix &&
          text.length >= 2 &&
          (((tail.text === "た" || tail.text === "て") &&
            (text.endsWith("っ") || JP_IE_COL_RE.test(text))) ||
            ((tail.text === "だ" || tail.text === "で") &&
              ((text.endsWith("ん") &&
                !/(?:さん|ちゃん|くん|はん|ぼん|ぱん|まん|せん|けん|てん|ぶん)$/.test(text)) ||
                (text.length >= 3 &&
                  text.endsWith("い") &&
                  !/(?:かい|がい|だい|まい|たい|らい)$/.test(text)))))
        ) {
          parts.push({
            start: part.start,
            end: tail.end,
            text: `${text}${tail.text}`,
            isWordLike: true,
          });
          idx = j;
          continue;
        }
        if (
          !isAuxInflectionPrefix &&
          text.length >= 5 &&
          text.endsWith("なけれ") &&
          tail.text === "ば"
        ) {
          parts.push({
            start: part.start,
            end: tail.end,
            text: `${text}${tail.text}`,
            isWordLike: true,
          });
          idx = j;
          continue;
        }
        if (
          !isAuxInflectionPrefix &&
          text.length >= 2 &&
          (JP_SINGLE_PARTICLE_RE.test(tail.text) ||
            JP_MULTI_PARTICLE_RE.test(tail.text) ||
            /^(?:けど|けれど|だけど|のに|なのに|ので|ながら|だ|です(?:ね|よ|か)?|でした|でしょう|だろう)$/.test(
              tail.text
            ))
        ) {
          parts.push({ start: part.start, end, text, isWordLike: true });
          idx = j - 1;
          continue;
        }
        // Verb inflection tails (上|が|ら|ない, 落|と|さ|ない, 立ち上|が|ら|せる) belong to a stem
        // before a particle-looking kana, so leave those to the inflection rules below.
        const tailOk =
          tail.text.length >= 2 &&
          (!JP_INFLECTION_TAIL_RE.test(tail.text) ||
            (text.length >= 2 && !isAuxInflectionPrefix));
        if (!tailOk) {
          parts.push(part);
          continue;
        }
        if (text === "ね" && tail.text === "この") {
          // 、ね|この / その|ね|この / 子|ね|この -> ねこ|の
          parts.push(
            { start: part.start, end: tail.start + 1, text: "ねこ", isWordLike: true },
            { start: tail.start + 1, end: tail.end, text: "の", isWordLike: true }
          );
        } else if (
          text === "お" &&
          tail.text === "この" &&
          j + 1 < rawParts.length &&
          rawParts[j + 1].isWordLike &&
          rawParts[j + 1].start === tail.end &&
          rawParts[j + 1].text === "み"
        ) {
          // お|この|み -> おこのみ (never split as おこ)
          const mi = rawParts[j + 1];
          parts.push({ start: part.start, end: mi.end, text: "おこのみ", isWordLike: true });
          j += 1;
        } else if (
          text === "お" &&
          tail.text === "わら" &&
          j + 1 < rawParts.length &&
          rawParts[j + 1].isWordLike &&
          rawParts[j + 1].start === tail.end &&
          rawParts[j + 1].text === "い"
        ) {
          // お|わら|い -> おわらい (never truncate to おわら)
          const yi = rawParts[j + 1];
          parts.push({ start: part.start, end: yi.end, text: "おわらい", isWordLike: true });
          j += 1;
        } else if (tail.text === "ちゃんと" || tail.text === "ちゃん") {
          if (
            /^(?:おかあ|おとう|おにい|おねえ|おばあ|おじい|あか|わん)$/.test(text) ||
            JP_CHANTO_NAME_RE.test(text)
          ) {
            parts.push({
              start: part.start,
              end: tail.start + 3,
              text: `${text}ちゃん`,
              isWordLike: true,
            });
            if (tail.text === "ちゃんと") {
              parts.push({ start: tail.start + 3, end: tail.end, text: "と", isWordLike: true });
            }
          } else {
            parts.push(part);
            continue;
          }
        } else if (
          text.length >= 2 &&
          (text.endsWith("っ") || JP_IE_COL_RE.test(text)) &&
          (tail.text === "たよ" ||
            tail.text === "たらしい" ||
            (tail.text === "たね" &&
              (!text.endsWith("い") || /(?:てい|でい|どろい|るい)$/.test(text))))
        ) {
          // Split sentence-final / hearsay tail off kana-run past verbs (おぼえたよ, おどろいたね, おぼえたらしい)
          parts.push(
            { start: part.start, end: tail.start + 1, text: `${text}た`, isWordLike: true },
            { start: tail.start + 1, end: tail.end, text: tail.text.slice(1), isWordLike: true }
          );
        } else if (tail.text === "ったらしい") {
          parts.push(
            { start: part.start, end: tail.start + 2, text: `${text}った`, isWordLike: true },
            { start: tail.start + 2, end: tail.end, text: "らしい", isWordLike: true }
          );
        } else if (
          text.length >= 2 &&
          tail.text === "んで" &&
          j + 1 < rawParts.length &&
          rawParts[j + 1].isWordLike &&
          rawParts[j + 1].start === tail.end &&
          /^(?:しょう|した|す(?:ね|よ|か)?)$/.test(rawParts[j + 1].text)
        ) {
          parts.push({ start: part.start, end, text, isWordLike: true });
          idx = j - 1;
          continue;
        } else {
          text += tail.text;
          end = tail.end;
          // Polite verb tails ICU splits after ま (さ|しま|した -> さしました)
          const masuTail = j + 1 < rawParts.length ? rawParts[j + 1] : null;
          if (
            text.endsWith("ま") &&
            masuTail !== null &&
            masuTail.isWordLike &&
            masuTail.start === end &&
            JP_MASU_SUFFIX_RE.test(masuTail.text)
          ) {
            text += masuTail.text;
            end = masuTail.end;
            j += 1;
          } else if (
            tail.text === "たん" &&
            j + 1 < rawParts.length &&
            rawParts[j + 1].isWordLike &&
            rawParts[j + 1].start === end &&
            /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(rawParts[j + 1].text)
          ) {
            text += rawParts[j + 1].text;
            end = rawParts[j + 1].end;
            j += 1;
          } else if (
            text.length >= 2 &&
            j + 1 < rawParts.length &&
            rawParts[j + 1].isWordLike &&
            rawParts[j + 1].start === end &&
            rawParts[j + 1].text === "ったらしい"
          ) {
            const tr = rawParts[j + 1];
            parts.push(
              { start: part.start, end: tr.start + 2, text: `${text}った`, isWordLike: true },
              { start: tr.start + 2, end: tr.end, text: "らしい", isWordLike: true }
            );
            idx = j + 1;
            continue;
          } else if (
            text.endsWith("っ") &&
            j + 1 < rawParts.length &&
            rawParts[j + 1].isWordLike &&
            rawParts[j + 1].start === end
          ) {
            const afterSokuon = rawParts[j + 1];
            if (/^(?:た|たら|たり|て|てい)$/.test(afterSokuon.text)) {
              text += afterSokuon.text;
              end = afterSokuon.end;
              j += 1;
            } else if (/^(?:たよ|たね|たらしい)$/.test(afterSokuon.text)) {
              parts.push(
                {
                  start: part.start,
                  end: afterSokuon.start + 1,
                  text: `${text}た`,
                  isWordLike: true,
                },
                {
                  start: afterSokuon.start + 1,
                  end: afterSokuon.end,
                  text: afterSokuon.text.slice(1),
                  isWordLike: true,
                }
              );
              idx = j + 1;
              continue;
            } else if (
              afterSokuon.text === "たん" &&
              j + 2 < rawParts.length &&
              rawParts[j + 2].isWordLike &&
              rawParts[j + 2].start === afterSokuon.end &&
              /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(rawParts[j + 2].text)
            ) {
              text += afterSokuon.text + rawParts[j + 2].text;
              end = rawParts[j + 2].end;
              j += 2;
            }
          } else if (
            (text.endsWith("たか") || text.endsWith("なか")) &&
            j + 2 < rawParts.length &&
            rawParts[j + 1].isWordLike &&
            rawParts[j + 1].start === end &&
            rawParts[j + 1].text === "っ" &&
            rawParts[j + 2].isWordLike &&
            rawParts[j + 2].start === rawParts[j + 1].end
          ) {
            const afterTsu = rawParts[j + 2];
            if (/^(?:た|たら|たり)$/.test(afterTsu.text)) {
              // Desiderative/negative past ICU splits after たか/なか (おぼえたかった, おちなかった)
              text += `っ${afterTsu.text}`;
              end = afterTsu.end;
              j += 2;
            } else if (/^(?:たよ|たね|たらしい)$/.test(afterTsu.text)) {
              parts.push(
                {
                  start: part.start,
                  end: afterTsu.start + 1,
                  text: `${text}った`,
                  isWordLike: true,
                },
                {
                  start: afterTsu.start + 1,
                  end: afterTsu.end,
                  text: afterTsu.text.slice(1),
                  isWordLike: true,
                }
              );
              idx = j + 2;
              continue;
            } else if (
              afterTsu.text === "たん" &&
              j + 3 < rawParts.length &&
              rawParts[j + 3].isWordLike &&
              rawParts[j + 3].start === afterTsu.end &&
              /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(rawParts[j + 3].text)
            ) {
              text += `ったん${rawParts[j + 3].text}`;
              end = rawParts[j + 3].end;
              j += 3;
            }
          } else if (
            j + 1 < rawParts.length &&
            rawParts[j + 1].isWordLike &&
            rawParts[j + 1].start === end
          ) {
            const afterTail = rawParts[j + 1];
            const after2Raw =
              j + 2 < rawParts.length &&
              rawParts[j + 2].isWordLike &&
              rawParts[j + 2].start === afterTail.end
                ? rawParts[j + 2]
                : null;
            const tryConsumeNegPastAt = (
              nakIdx: number,
              prefixToAdd: string
            ): "emitted" | "merged" | "none" => {
              const nak = rawParts[nakIdx];
              const next1 = nakIdx + 1 < rawParts.length ? rawParts[nakIdx + 1] : null;
              if (!next1 || !next1.isWordLike || next1.start !== nak.end) return "none";
              if (next1.text === "ったらしい") {
                parts.push(
                  {
                    start: part.start,
                    end: next1.start + 2,
                    text: `${text}${prefixToAdd}った`,
                    isWordLike: true,
                  },
                  {
                    start: next1.start + 2,
                    end: next1.end,
                    text: "らしい",
                    isWordLike: true,
                  }
                );
                idx = nakIdx + 1;
                return "emitted";
              }
              if (next1.text !== "っ") return "none";
              const negEnd = nakIdx + 2 < rawParts.length ? rawParts[nakIdx + 2] : null;
              if (!negEnd || !negEnd.isWordLike || negEnd.start !== next1.end) return "none";
              if (/^(?:た|たら|たり)$/.test(negEnd.text)) {
                text += `${prefixToAdd}っ${negEnd.text}`;
                end = negEnd.end;
                j = nakIdx + 2;
                return "merged";
              }
              if (/^(?:たよ|たね|たらしい)$/.test(negEnd.text)) {
                parts.push(
                  {
                    start: part.start,
                    end: negEnd.start + 1,
                    text: `${text}${prefixToAdd}った`,
                    isWordLike: true,
                  },
                  {
                    start: negEnd.start + 1,
                    end: negEnd.end,
                    text: negEnd.text.slice(1),
                    isWordLike: true,
                  }
                );
                idx = nakIdx + 2;
                return "emitted";
              }
              const copula = nakIdx + 3 < rawParts.length ? rawParts[nakIdx + 3] : null;
              if (
                negEnd.text === "たん" &&
                copula !== null &&
                copula.isWordLike &&
                copula.start === negEnd.end &&
                /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(copula.text)
              ) {
                text += `${prefixToAdd}っ${negEnd.text}${copula.text}`;
                end = copula.end;
                j = nakIdx + 3;
                return "merged";
              }
              return "none";
            };
            const tryConsumeNakerebaAt = (naIdx: number, prefixToAdd: string): boolean => {
              if (naIdx + 3 >= rawParts.length) return false;
              const p0 = rawParts[naIdx];
              const p1 = rawParts[naIdx + 1];
              const p2 = rawParts[naIdx + 2];
              const p3 = rawParts[naIdx + 3];
              if (
                p0.isWordLike &&
                p1.isWordLike &&
                p2.isWordLike &&
                p3.isWordLike &&
                p1.start === p0.end &&
                p2.start === p1.end &&
                p3.start === p2.end &&
                p0.text === "な" &&
                p1.text === "け" &&
                p2.text === "れ" &&
                p3.text === "ば"
              ) {
                text += `${prefixToAdd}なければ`;
                end = p3.end;
                j = naIdx + 3;
                return true;
              }
              return false;
            };
            const tryConsumeNakuTeAt = (nakuIdx: number, prefixToAdd: string): void => {
              const pNaku = rawParts[nakuIdx];
              text += `${prefixToAdd}${pNaku.text}`;
              end = pNaku.end;
              j = nakuIdx;
              const pTe = nakuIdx + 1 < rawParts.length ? rawParts[nakuIdx + 1] : null;
              if (pTe !== null && pTe.isWordLike && pTe.start === pNaku.end && pTe.text === "て") {
                text += pTe.text;
                end = pTe.end;
                j = nakuIdx + 1;
              }
            };
            const tryConsumeIrebaAt = (reIdx: number, prefixToAdd: string): boolean => {
              if (reIdx + 1 >= rawParts.length) return false;
              const pRe = rawParts[reIdx];
              const pBa = rawParts[reIdx + 1];
              if (
                pRe.isWordLike &&
                pBa.isWordLike &&
                pBa.start === pRe.end &&
                pRe.text === "れ" &&
                pBa.text === "ば"
              ) {
                text += `${prefixToAdd}れば`;
                end = pBa.end;
                j = reIdx + 1;
                return true;
              }
              return false;
            };
            if (
              afterTail.text === "って" &&
              ((after2Raw !== null && /^(?:いる|いた|いま|いなか)$/.test(after2Raw.text)) ||
                /(?:つま|はじま|おわ|こま|かわ|とま|きま|しま|たま|はま|やま|もど|のぼ|のこ|おく|わか|かか|さが|あが|はい|かえ|はし|すわ|つく|うた|わら|あら|もら|なら|ねが|つか|ちが|むか|ひろ|ひろが|まとま|かたづか)$/.test(
                  text
                ))
            ) {
              text += afterTail.text;
              end = afterTail.end;
              j += 1;
              if (after2Raw !== null) {
                if (after2Raw.text === "いる" || after2Raw.text === "いた") {
                  text += after2Raw.text;
                  end = after2Raw.end;
                  j += 1;
                } else if (
                  after2Raw.text === "いま" &&
                  j + 2 < rawParts.length &&
                  rawParts[j + 2].isWordLike &&
                  rawParts[j + 2].start === after2Raw.end &&
                  JP_MASU_SUFFIX_RE.test(rawParts[j + 2].text)
                ) {
                  text += after2Raw.text + rawParts[j + 2].text;
                  end = rawParts[j + 2].end;
                  j += 2;
                } else if (after2Raw.text === "いなか") {
                  if (tryConsumeNegPastAt(j + 1, "いなか") === "emitted") continue;
                } else if (
                  after2Raw.text === "い" &&
                  j + 2 < rawParts.length &&
                  rawParts[j + 2].isWordLike &&
                  rawParts[j + 2].start === after2Raw.end
                ) {
                  if (rawParts[j + 2].text === "なく") {
                    tryConsumeNakuTeAt(j + 2, "い");
                  } else if (rawParts[j + 2].text === "な") {
                    tryConsumeNakerebaAt(j + 2, "い");
                  } else if (rawParts[j + 2].text === "れ") {
                    tryConsumeIrebaAt(j + 2, "い");
                  } else if (
                    /^(?:た|たら|たり|る|て|ます(?:ね|よ|か)?|ました|ません|ましょう|ない|なかった)$/.test(
                      rawParts[j + 2].text
                    )
                  ) {
                    text += after2Raw.text + rawParts[j + 2].text;
                    end = rawParts[j + 2].end;
                    j += 2;
                  }
                }
              }
            } else if (text.length >= 4 && text.endsWith("なく") && afterTail.text === "て") {
              text += afterTail.text;
              end = afterTail.end;
              j += 1;
            } else if (
              text.length >= 4 &&
              text.endsWith("な") &&
              afterTail.text === "け" &&
              after2Raw !== null &&
              after2Raw.text === "れ" &&
              j + 3 < rawParts.length &&
              rawParts[j + 3].isWordLike &&
              rawParts[j + 3].start === after2Raw.end &&
              rawParts[j + 3].text === "ば"
            ) {
              text += "ければ";
              end = rawParts[j + 3].end;
              j += 3;
            } else if (
              text.length >= 3 &&
              (/[あかさたなはまやらわがざだば]$/.test(text) || JP_E_COL_RE.test(text)) &&
              (afterTail.text === "ない" ||
                afterTail.text === "なく" ||
                afterTail.text === "ず" ||
                afterTail.text === "なか" ||
                afterTail.text === "な")
            ) {
              if (afterTail.text === "なく") {
                tryConsumeNakuTeAt(j + 1, "");
              } else if (afterTail.text === "な") {
                tryConsumeNakerebaAt(j + 1, "");
              } else if (afterTail.text !== "なか") {
                text += afterTail.text;
                end = afterTail.end;
                j += 1;
              } else if (tryConsumeNegPastAt(j + 1, "なか") === "emitted") {
                continue;
              }
            } else if (
              afterTail.text === "ら" &&
              after2Raw !== null &&
              text.length >= 3 &&
              /[あかさたなはまやらわがざだばおこそとのほもよろをうくすつぬふむゆる]$/.test(text)
            ) {
              if (after2Raw.text === "なく") {
                tryConsumeNakuTeAt(j + 2, "ら");
              } else if (after2Raw.text === "な") {
                tryConsumeNakerebaAt(j + 2, "ら");
              } else if (/^(?:ない|ず)$/.test(after2Raw.text)) {
                text += afterTail.text + after2Raw.text;
                end = after2Raw.end;
                j += 2;
              } else if (after2Raw.text === "なか") {
                if (tryConsumeNegPastAt(j + 2, "らなか") === "emitted") continue;
              }
            } else if (
              (afterTail.text === "だ" || afterTail.text === "で") &&
              ((text.endsWith("ん") &&
                !/(?:さん|ちゃん|くん|はん|ぼん|ぱん|まん|せん|けん|てん|ぶん)$/.test(text)) ||
                (text.length >= 3 &&
                  text.endsWith("い") &&
                  !/(?:かい|がい|だい|まい|たい|らい)$/.test(text)))
            ) {
              text += afterTail.text;
              end = afterTail.end;
              j += 1;
              if (
                afterTail.text === "だ" &&
                after2Raw !== null &&
                after2Raw.text === "ん" &&
                j + 2 < rawParts.length &&
                rawParts[j + 2].isWordLike &&
                rawParts[j + 2].start === after2Raw.end &&
                /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(rawParts[j + 2].text)
              ) {
                text += after2Raw.text + rawParts[j + 2].text;
                end = rawParts[j + 2].end;
                j += 2;
              } else if (afterTail.text === "で" && after2Raw !== null) {
                if (after2Raw.text === "いる" || after2Raw.text === "いた") {
                  text += after2Raw.text;
                  end = after2Raw.end;
                  j += 1;
                } else if (
                  after2Raw.text === "いま" &&
                  j + 2 < rawParts.length &&
                  rawParts[j + 2].isWordLike &&
                  rawParts[j + 2].start === after2Raw.end &&
                  JP_MASU_SUFFIX_RE.test(rawParts[j + 2].text)
                ) {
                  text += after2Raw.text + rawParts[j + 2].text;
                  end = rawParts[j + 2].end;
                  j += 2;
                } else if (after2Raw.text === "いなか") {
                  if (tryConsumeNegPastAt(j + 1, "いなか") === "emitted") continue;
                } else if (
                  after2Raw.text === "い" &&
                  j + 2 < rawParts.length &&
                  rawParts[j + 2].isWordLike &&
                  rawParts[j + 2].start === after2Raw.end
                ) {
                  if (rawParts[j + 2].text === "なく") {
                    tryConsumeNakuTeAt(j + 2, "い");
                  } else if (rawParts[j + 2].text === "な") {
                    tryConsumeNakerebaAt(j + 2, "い");
                  } else if (rawParts[j + 2].text === "れ") {
                    tryConsumeIrebaAt(j + 2, "い");
                  } else if (
                    /^(?:た|たら|たり|る|て|ます(?:ね|よ|か)?|ました|ません|ましょう|ない|なかった)$/.test(
                      rawParts[j + 2].text
                    )
                  ) {
                    text += after2Raw.text + rawParts[j + 2].text;
                    end = rawParts[j + 2].end;
                    j += 2;
                  }
                }
              }
            } else if (
              text.length >= 3 &&
              JP_IE_COL_RE.test(text) &&
              (!text.endsWith("い") || /(?:てい|でい|どろい|るい)$/.test(text))
            ) {
              if (/^(?:た|たら|たり|て|てい)$/.test(afterTail.text)) {
                text += afterTail.text;
                end = afterTail.end;
                j += 1;
                if (afterTail.text === "て" && after2Raw !== null) {
                  if (after2Raw.text === "いる" || after2Raw.text === "いた") {
                    text += after2Raw.text;
                    end = after2Raw.end;
                    j += 1;
                  } else if (
                    after2Raw.text === "いま" &&
                    j + 2 < rawParts.length &&
                    rawParts[j + 2].isWordLike &&
                    rawParts[j + 2].start === after2Raw.end &&
                    JP_MASU_SUFFIX_RE.test(rawParts[j + 2].text)
                  ) {
                    text += after2Raw.text + rawParts[j + 2].text;
                    end = rawParts[j + 2].end;
                    j += 2;
                  } else if (after2Raw.text === "いなか") {
                    if (tryConsumeNegPastAt(j + 1, "いなか") === "emitted") continue;
                  } else if (
                    after2Raw.text === "い" &&
                    j + 2 < rawParts.length &&
                    rawParts[j + 2].isWordLike &&
                    rawParts[j + 2].start === after2Raw.end
                  ) {
                    if (rawParts[j + 2].text === "なく") {
                      tryConsumeNakuTeAt(j + 2, "い");
                    } else if (rawParts[j + 2].text === "な") {
                      tryConsumeNakerebaAt(j + 2, "い");
                    } else if (rawParts[j + 2].text === "れ") {
                      tryConsumeIrebaAt(j + 2, "い");
                    } else if (
                      /^(?:た|たら|たり|る|て|ます(?:ね|よ|か)?|ました|ません|ましょう|ない|なかった)$/.test(
                        rawParts[j + 2].text
                      )
                    ) {
                      text += after2Raw.text + rawParts[j + 2].text;
                      end = rawParts[j + 2].end;
                      j += 2;
                    }
                  }
                }
              } else if (/^(?:たよ|たね|たらしい)$/.test(afterTail.text)) {
                parts.push(
                  {
                    start: part.start,
                    end: afterTail.start + 1,
                    text: `${text}た`,
                    isWordLike: true,
                  },
                  {
                    start: afterTail.start + 1,
                    end: afterTail.end,
                    text: afterTail.text.slice(1),
                    isWordLike: true,
                  }
                );
                idx = j + 1;
                continue;
              } else if (
                afterTail.text === "たん" &&
                after2Raw !== null &&
                /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after2Raw.text)
              ) {
                text += afterTail.text + after2Raw.text;
                end = after2Raw.end;
                j += 2;
              } else if (
                (text.endsWith("て") || text.endsWith("で")) &&
                !/^(?:それで|そして|だって|なんて|まるで|すべて|やがて)$/.test(text)
              ) {
                if (afterTail.text === "いる" || afterTail.text === "いた") {
                  text += afterTail.text;
                  end = afterTail.end;
                  j += 1;
                } else if (
                  afterTail.text === "いま" &&
                  after2Raw !== null &&
                  JP_MASU_SUFFIX_RE.test(after2Raw.text)
                ) {
                  text += afterTail.text + after2Raw.text;
                  end = after2Raw.end;
                  j += 2;
                } else if (afterTail.text === "い" && after2Raw !== null) {
                  if (after2Raw.text === "なく") {
                    tryConsumeNakuTeAt(j + 2, "い");
                  } else if (after2Raw.text === "な") {
                    tryConsumeNakerebaAt(j + 2, "い");
                  } else if (after2Raw.text === "れ") {
                    tryConsumeIrebaAt(j + 2, "い");
                  } else if (
                    /^(?:た|たら|たり|る|て|ます(?:ね|よ|か)?|ました|ません|ましょう|ない|なかった)$/.test(
                      after2Raw.text
                    )
                  ) {
                    text += afterTail.text + after2Raw.text;
                    end = after2Raw.end;
                    j += 2;
                  }
                } else if (afterTail.text === "いなか") {
                  if (tryConsumeNegPastAt(j + 1, "いなか") === "emitted") continue;
                }
              }
            }
          }
          // Nominalizer さ before a particle, punctuation, or the end (あたたか|さ|を)
          const sa = j + 1 < rawParts.length ? rawParts[j + 1] : null;
          const afterSa = j + 2 < rawParts.length ? rawParts[j + 2] : null;
          if (
            sa !== null &&
            sa.isWordLike &&
            sa.start === end &&
            sa.text === "さ" &&
            (afterSa === null ||
              !afterSa.isWordLike ||
              afterSa.start !== sa.end ||
              JP_SINGLE_PARTICLE_RE.test(afterSa.text))
          ) {
            text += sa.text;
            end = sa.end;
            j += 1;
          }
          parts.push({ start: part.start, end, text, isWordLike: true });
        }
        idx = j;
        continue;
      }
    }
    // Story kana splits: よ|しず -> よしず, を|つ|か|もう -> つかもう
    if (
      part.isWordLike &&
      part.text === "よ" &&
      (prev === null || !prev.isWordLike || prev.end !== part.start) &&
      nextContig &&
      next.text === "しず"
    ) {
      parts.push({ start: part.start, end: next.end, text: "よしず", isWordLike: true });
      idx += 1;
      continue;
    }
    if (
      part.isWordLike &&
      part.text === "つ" &&
      prevContig &&
      prev.text === "を" &&
      nextContig &&
      next.text === "か" &&
      afterNextContig &&
      afterNext.text === "もう"
    ) {
      parts.push({ start: part.start, end: afterNext.end, text: "つかもう", isWordLike: true });
      idx += 2;
      continue;
    }
    if (
      part.isWordLike &&
      part.text === "ひとり" &&
      nextContig &&
      next.text === "ぼ" &&
      afterNextContig &&
      afterNext.text === "っ"
    ) {
      const chi = idx + 3 < rawParts.length ? rawParts[idx + 3] : null;
      if (
        chi !== null &&
        chi.isWordLike &&
        chi.start === afterNext.end &&
        (chi.text === "ち" || chi.text === "ちの")
      ) {
        parts.push({
          start: part.start,
          end: chi.start + 1,
          text: "ひとりぼっち",
          isWordLike: true,
        });
        if (chi.text === "ちの") {
          parts.push({ start: chi.start + 1, end: chi.end, text: "の", isWordLike: true });
        }
        idx += 3;
        continue;
      }
    }
    // ICU splits kanji + し + そう… (楽|し|そうですね): fuse し with そう so the 〜しそう rule applies
    if (
      part.isWordLike &&
      part.text === "し" &&
      prevHasKanji &&
      nextContig &&
      /^そう./.test(next.text)
    ) {
      parts.push(
        { start: part.start, end: next.start + 2, text: "しそう", isWordLike: true },
        { start: next.start + 2, end: next.end, text: next.text.slice(2), isWordLike: true }
      );
      idx += 1;
      continue;
    }
    if (
      part.isWordLike &&
      part.text === "ぼうし" &&
      prevContig &&
      prev.text === "ね" &&
      nextContig &&
      /^(?:て|た|ま|ます)/.test(next.text)
    ) {
      parts.push(
        { start: part.start, end: part.start + 2, text: "ぼう", isWordLike: true },
        { start: part.start + 2, end: part.end, text: "し", isWordLike: true }
      );
      continue;
    }
    parts.push(part);
  }

  const out: Array<{ start: number; end: number; text: string }> = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (!p.isWordLike) continue;
    const curStart = p.start;
    const prevPart = i > 0 ? parts[i - 1] : null;
    const curPrevEndsWithTeDe =
      (i === 0 && Boolean(options?.precededByTeDe)) ||
      (prevPart !== null &&
        prevPart.isWordLike &&
        prevPart.end === curStart &&
        JP_TE_DE_END_RE.test(prevPart.text));
    let curEnd = p.end;
    let curText = p.text;
    // Fold a compound verb head (手, 間, 申し) into the following kanji token so the inflection
    // rules below see the single-kanji verb (伝って, 違ってしまった, 込んで).
    let compoundHead = "";
    const compound = Object.hasOwn(JP_COMPOUND_VERB_HEADS, p.text)
      ? JP_COMPOUND_VERB_HEADS[p.text]
      : undefined;
    if (compound) {
      const midPart = compound.mid ? parts[i + 1] : null;
      const tailIdx = compound.mid ? i + 2 : i + 1;
      const tailPart = tailIdx < parts.length ? parts[tailIdx] : null;
      const midOk =
        !compound.mid ||
        (midPart !== null &&
          midPart !== undefined &&
          midPart.isWordLike &&
          midPart.start === p.end &&
          midPart.text === compound.mid);
      if (
        midOk &&
        tailPart !== null &&
        tailPart.isWordLike &&
        tailPart.start === (compound.mid ? p.end + compound.mid.length : p.end) &&
        compound.tail.test(tailPart.text)
      ) {
        compoundHead = p.text + compound.mid;
        curText = tailPart.text;
        curEnd = tailPart.end;
        i = tailIdx;
      }
    }

    while (i + 1 < parts.length) {
      const next = parts[i + 1];
      if (!next.isWordLike || next.start !== curEnd) break;
      if (
        curText === "回" &&
        curStart > 0 &&
        /[0-9０-９一二三四五六七八九十百千万何数毎]/.test(workText[curStart - 1]) &&
        next.text !== "目"
      ) {
        break;
      }
      const hasKanji = JP_HAS_KANJI_RE.test(curText);
      const isSingleKanji = JP_SINGLE_KANJI_RE.test(curText);
      const endsWithKana = JP_ENDS_WITH_KANA_RE.test(curText);
      const endsWithTeDe = JP_TE_DE_END_RE.test(curText);
      const canTakeDirectInflection =
        endsWithKana || JP_ICHIDAN_OR_KURU_KANJI_RE.test(curText);
      const afterNext = i + 2 < parts.length ? parts[i + 2] : null;
      const afterNextContig =
        afterNext !== null && afterNext.isWordLike && afterNext.start === next.end;
      const after2 = i + 3 < parts.length ? parts[i + 3] : null;
      const after2Contig =
        afterNextContig && after2 !== null && after2.isWordLike && after2.start === afterNext.end;
      const hasKerebaAt = (idx: number): boolean =>
        idx > 0 &&
        idx + 2 < parts.length &&
        parts[idx].isWordLike &&
        parts[idx].start === parts[idx - 1].end &&
        parts[idx].text === "け" &&
        parts[idx + 1].isWordLike &&
        parts[idx + 1].start === parts[idx].end &&
        parts[idx + 1].text === "れ" &&
        parts[idx + 2].isWordLike &&
        parts[idx + 2].start === parts[idx + 1].end &&
        parts[idx + 2].text === "ば";
      const hasNakerebaAt = (idx: number): boolean =>
        idx > 0 &&
        idx + 3 < parts.length &&
        parts[idx].isWordLike &&
        parts[idx].start === parts[idx - 1].end &&
        parts[idx].text === "な" &&
        hasKerebaAt(idx + 1);
      const hasCausativeYouAt = (idx: number): boolean =>
        idx > 0 &&
        idx < parts.length &&
        parts[idx].isWordLike &&
        parts[idx].start === parts[idx - 1].end &&
        parts[idx].text === "よう" &&
        !(
          idx + 1 < parts.length &&
          parts[idx + 1].isWordLike &&
          parts[idx + 1].start === parts[idx].end &&
          /^(?:に|な|だ|です)/.test(parts[idx + 1].text)
        );
      const isAfterNextNakereba = hasNakerebaAt(i + 2);

      // 〜てみなさい (掘って|みな|さい) and onomatopoeia (ちり|ん, から|ん, ころ|ん, さら|っ)
      if (
        (curText === "みな" && next.text === "さい" && curPrevEndsWithTeDe) ||
        (curText === "ちり" && next.text === "ん") ||
        ((curText === "から" || curText === "ころ") &&
          next.text === "ん" &&
          (!afterNextContig || afterNext.text === "と")) ||
        (curText === "さら" && next.text === "っ" && !afterNextContig)
      ) {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }
      // Conditional あれば (ICU あれ|ば) is not the demonstrative あれ
      if (curText === "あれ" && next.text === "ば") {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }
      // Vたい of single-kanji godan -u / -mu verbs that ICU splits as 会|いたい or 読|みたい
      // (curated kanji so noun + みたい like 夢みたい stays split).
      if (
        (JP_SINGLE_KANJI_GODAN_U_RE.test(curText) && /^いた[いくか]/.test(next.text)) ||
        (JP_GODAN_MU_TAI_KANJI_RE.test(curText) && /^みた[いくか]/.test(next.text))
      ) {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }
      // Adverbial 〜く of kanji i-adjectives before a kanji word, punctuation, or the end
      // (強|く|押した, もっと速|く。, 明|る|く|笑った, 明|る|く|なった).
      if (curText !== "今" && JP_ENDS_WITH_KANJI_RE.test(curText)) {
        const nextIsKanjiOrEnd = (contig: boolean, part: { text: string } | null): boolean =>
          !contig || part === null || JP_STARTS_WITH_KANJI_RE.test(part.text);
        if (next.text === "く" && nextIsKanjiOrEnd(afterNextContig, afterNext)) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          isSingleKanji &&
          next.text === "る" &&
          afterNextContig &&
          afterNext.text === "く" &&
          (nextIsKanjiOrEnd(after2Contig, after2) ||
            (after2Contig && /^(?:な|て|し)/.test(after2.text)))
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
      }
      // Godan -ku compound stems ending in 付 that ICU splits as 気付|い|て / 気付|い|てい
      if (
        curText.length >= 2 &&
        curText.endsWith("付") &&
        next.text === "い" &&
        afterNextContig &&
        /^(?:て|てい|てく|た|たら|たり)$/.test(afterNext.text)
      ) {
        curEnd = afterNext.end;
        curText += next.text + afterNext.text;
        i += 2;
        continue;
      }

      if (hasKanji && (curText.endsWith("ま") || curText.endsWith("ら")) && next.text === "しく") {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }
      if (
        hasKanji &&
        (/[べけきげえてめせねれ]た$/.test(curText) ||
          (curText.endsWith("した") && isGodanSuStem(curText.slice(0, -2)))) &&
        next.text === "い"
      ) {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }
      if (hasKanji && curText.endsWith("てい")) {
        if (next.text === "こう" || next.text === "く") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (next.text === "き" && afterNextContig) {
          if (afterNext.text === "ま" && after2Contig && JP_MASU_SUFFIX_RE.test(after2.text)) {
            curEnd = after2.end;
            curText += next.text + afterNext.text + after2.text;
            i += 3;
            continue;
          }
          if (
            /^(?:ます(?:ね|よ|か)?|ました|ません|ましょう|たい|たか|たく|ながら)$/.test(
              afterNext.text
            )
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (
          next.text === "か" &&
          afterNextContig &&
          (/^(?:ない|なか|なく|ず)/.test(afterNext.text) || hasNakerebaAt(i + 2))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (next.text === "かな" && hasKerebaAt(i + 2)) {
          curEnd = parts[i + 4].end;
          curText += next.text + parts[i + 2].text + parts[i + 3].text + parts[i + 4].text;
          i += 4;
          continue;
        }
        if (next.text === "け" && afterNextContig && afterNext.text === "ば") {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
      }
      if (curText === "気持ち" && next.text === "よ" && afterNextContig) {
        if (/^(?:さそう|かっ|く|い)$/.test(afterNext.text)) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (afterNext.text === "か" && after2Contig && after2.text === "っ") {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
      }
      if (
        curText === "聞" &&
        next.text === "こ" &&
        afterNextContig &&
        (afterNext.text === "えて" || afterNext.text === "え")
      ) {
        curEnd = afterNext.end;
        curText += next.text + afterNext.text;
        i += 2;
        continue;
      }
      if (curText === "聞こえて" && next.text === "きた") {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }
      if (
        curText === "聞こえて" &&
        next.text === "き" &&
        afterNextContig &&
        afterNext.text === "ま" &&
        after2Contig &&
        JP_MASU_SUFFIX_RE.test(after2.text)
      ) {
        curEnd = after2.end;
        curText += next.text + afterNext.text + after2.text;
        i += 3;
        continue;
      }
      if (
        curText === "聞こえて" &&
        next.text === "き" &&
        afterNextContig &&
        /^(?:ます(?:ね|よ|か)?|ました|ません|ましょう|た|て)$/.test(afterNext.text)
      ) {
        curEnd = afterNext.end;
        curText += next.text + afterNext.text;
        i += 2;
        continue;
      }
      if (
        curText === "折" &&
        next.text === "り" &&
        afterNextContig &&
        afterNext.text === "た" &&
        after2Contig &&
        after2.text === "た"
      ) {
        curEnd = after2.end;
        curText += next.text + afterNext.text + after2.text;
        i += 3;
        continue;
      }
      if (curText === "折りたた" && next.text === "まれ") {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }
      if (
        curText === "折りたたまれ" &&
        /^(?:た|て|る|ます(?:ね|よ|か)?|ました|ません|ない)$/.test(next.text)
      ) {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }
      if (
        hasKanji &&
        (next.text === "ま" || next.text === "ら") &&
        afterNextContig &&
        afterNext.text === "しく"
      ) {
        curEnd = afterNext.end;
        curText += next.text + afterNext.text;
        i += 2;
        continue;
      }

      // Compound verb prefix like 立ち + 上 (+ がって) or 立ち + 上がったり
      if (
        JP_RENYOU_KANJI_PREFIX_RE.test(curText) &&
        curText !== "少し" &&
        curText !== "同じ" &&
        curText !== "再び" &&
        curText !== "余り" &&
        ((JP_SINGLE_KANJI_RE.test(next.text) &&
          afterNextContig &&
          // Only treat a following が as part of a godan -garu verb (立ち上がって) or
          // nominalized -方 (歩き方/食べ方), never the subject particle (白い猫が/休み日が).
          ((afterNext.text === "が" &&
            (!curText.endsWith("い") || JP_NON_ADJ_I_STEM_PREFIXES.has(curText)) &&
            (next.text === "方" ||
              (after2Contig && JP_GARU_FOLLOW_RE.test(after2.text)))) ||
            (afterNext.text === "がれ" &&
              (!curText.endsWith("い") || JP_NON_ADJ_I_STEM_PREFIXES.has(curText)) &&
              after2Contig &&
              after2.text === "ば") ||
            ((!curText.endsWith("い") || JP_NON_ADJ_I_STEM_PREFIXES.has(curText)) &&
              (JP_KANJI_OR_KANA_INFLECTION_RE.test(afterNext.text) ||
                JP_DIRECT_INFLECTION_RE.test(afterNext.text))))) ||
          /^[\u4e00-\u9faf\u3005]が(?:って|った|ったら|ったり|る|り|れ|ら)/.test(next.text))
      ) {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }

      // Curated -しい adjective stems + し before -がる (嬉しがる, 嬉しがったんです, 嬉しがっている, 嬉しがります, 嬉しがれば)
      if (
        JP_SHII_GARU_KANJI_RE.test(curText) &&
        next.text === "し" &&
        afterNextContig &&
        ((afterNext.text === "が" && after2Contig && JP_GARU_FOLLOW_RE.test(after2.text)) ||
          (afterNext.text === "がり" &&
            after2Contig &&
            /^(?:ま|ます(?:ね|よ|か)?|ました|ません|ましょう|た|たら|たり|て|ながら)/.test(
              after2.text
            )) ||
          (afterNext.text === "がれ" && after2Contig && after2.text === "ば"))
      ) {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }

      // Godan -garu / -gu verb stems (上がって, 立ち上がって, 泳がない, 脱がなかった);
      // never merge noun + subject particle が (お金がない, 時間がない, 問題がない).
      if (next.text === "が" && afterNextContig) {
        if (
          JP_GA_TTE_STEM_RE.test(curText) &&
          afterNext.text === "る"
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          JP_GA_TTE_STEM_RE.test(curText) &&
          /^(?:って|った(?:ら|り)?|ろう|られる|られた|られない)$/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          JP_GA_TTE_STEM_RE.test(curText) &&
          afterNext.text === "っ" &&
          after2Contig
        ) {
          if (/^(?:た|たら|たり|て)$/.test(after2.text)) {
            curEnd = after2.end;
            curText += next.text + afterNext.text + after2.text;
            i += 3;
            continue;
          }
          const after3 = i + 4 < parts.length ? parts[i + 4] : null;
          if (
            after2.text === "たん" &&
            after3 !== null &&
            after3.isWordLike &&
            after3.start === after2.end &&
            /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after3.text)
          ) {
            curEnd = after3.end;
            curText += next.text + afterNext.text + after2.text + after3.text;
            i += 4;
            continue;
          }
        }
        if (
          JP_GA_TTE_STEM_RE.test(curText) &&
          afterNext.text === "ら" &&
          after2Contig &&
          /^(?:れ|せ|せる|せた|せない)$/.test(after2.text)
        ) {
          curEnd = after2.end;
          curText += next.text + afterNext.text + after2.text;
          i += 3;
          continue;
        }
        if (
          JP_GA_TTE_STEM_RE.test(curText) &&
          afterNext.text === "ら" &&
          after2Contig &&
          (/^(?:ない|なか|なく|ず)/.test(after2.text) || hasNakerebaAt(i + 3))
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          JP_GODAN_GU_KANJI_RE.test(curText) &&
          (JP_GA_VERB_FOLLOW_RE.test(afterNext.text) || isAfterNextNakereba)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
      }
      if (
        JP_GODAN_GU_KANJI_RE.test(curText) &&
        next.text === "がせ" &&
        afterNextContig &&
        (/^(?:る|た|たら|たり|て|てい|てく|ない|なか|なく|ず|ます(?:ね|よ|か)?|ました|ません|ましょう|ま|たい|たか|たく|られ|れ)/.test(
          afterNext.text
        ) ||
          hasNakerebaAt(i + 2) ||
          hasCausativeYouAt(i + 2) ||
          (afterNext.text === "ら" && after2Contig && /^れ/.test(after2.text)))
      ) {
        if (afterNext.text === "る") {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
        } else {
          curEnd = next.end;
          curText += next.text;
          i += 1;
        }
        continue;
      }
      if (
        JP_GA_TTE_STEM_RE.test(curText) &&
        next.text === "がり" &&
        afterNextContig &&
        /^(?:ま|ます(?:ね|よ|か)?|ました|ません|ましょう|た|たら|たり|て|ながら)/.test(
          afterNext.text
        )
      ) {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }
      if (
        next.text === "がれ" &&
        afterNextContig &&
        afterNext.text === "ば" &&
        JP_GA_TTE_STEM_RE.test(curText)
      ) {
        curEnd = afterNext.end;
        curText += next.text + afterNext.text;
        i += 2;
        continue;
      }

      // Ichidan / kuru volitional on a bare kanji stem (見よう, 寝よう), never ように / ような (like)
      if (
        isSingleKanji &&
        JP_ICHIDAN_OR_KURU_KANJI_RE.test(curText) &&
        next.text === "よう" &&
        !(afterNextContig && /^(?:に|な|だ|です)/.test(afterNext.text))
      ) {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }

      // Single-kana & short okurigana conjugation bridges on kanji stems
      // (食べました, 行かなかった, 話していました, 起こしました, 分かりました, 向かって, 澄ましている, 楽しかった, 暖かかった, 面白かった, 見つけました)
      if (hasKanji && afterNextContig) {
        if (
          (curText === "子" || curText === "母" || curText === "小") &&
          next.text === "ぎ" &&
          afterNextContig &&
          afterNext.text === "つね"
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          (isSingleKanji || JP_GA_TTE_STEM_RE.test(curText)) &&
          curText !== "今" &&
          next.text === "づ" &&
          /^(?:き|い|け|か|く)$/.test(afterNext.text) &&
          after2Contig &&
          (/^(?:ま|ます|ました|ません|ましょう|ない|なか|なかった|なく|た|て|たら|たり|ず|られ|れ)/.test(
            after2.text
          ) ||
            (afterNext.text === "け" && hasNakerebaAt(i + 3)))
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          (isSingleKanji || JP_GA_TTE_STEM_RE.test(curText)) &&
          curText !== "今" &&
          next.text === "づ" &&
          afterNext.text === "かな" &&
          hasKerebaAt(i + 3)
        ) {
          curEnd = parts[i + 5].end;
          curText +=
            next.text +
            afterNext.text +
            parts[i + 3].text +
            parts[i + 4].text +
            parts[i + 5].text;
          i += 5;
          continue;
        }
        if (
          (isSingleKanji || JP_GA_TTE_STEM_RE.test(curText)) &&
          curText !== "今" &&
          next.text === "づ" &&
          afterNext.text === "け" &&
          after2Contig &&
          after2.text === "ば"
        ) {
          curEnd = after2.end;
          curText += next.text + afterNext.text + after2.text;
          i += 3;
          continue;
        }
        if (
          (isSingleKanji || JP_GA_TTE_STEM_RE.test(curText)) &&
          curText !== "今" &&
          next.text === "づ" &&
          (afterNext.text === "けた" || afterNext.text === "けて")
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          (isSingleKanji || JP_GA_TTE_STEM_RE.test(curText)) &&
          curText !== "今" &&
          next.text === "づ" &&
          afterNext.text === "きた" &&
          after2Contig &&
          (after2.text === "い" ||
            after2.text === "く" ||
            (after2.text === "か" &&
              i + 4 < parts.length &&
              parts[i + 4].isWordLike &&
              parts[i + 4].start === after2.end &&
              parts[i + 4].text === "っ"))
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText === "見" &&
          next.text === "つ" &&
          afterNext.text === "かって"
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText === "見" &&
          next.text === "つ" &&
          afterNext.text === "か" &&
          after2Contig &&
          after2.text === "れ" &&
          i + 4 < parts.length &&
          parts[i + 4].isWordLike &&
          parts[i + 4].start === after2.end &&
          parts[i + 4].text === "ば"
        ) {
          curEnd = parts[i + 4].end;
          curText += next.text + afterNext.text + after2.text + parts[i + 4].text;
          i += 4;
          continue;
        }
        if (
          curText === "見" &&
          next.text === "つ" &&
          ((afterNext.text === "か" &&
            after2Contig &&
            after2.text === "り" &&
            i + 4 < parts.length &&
            parts[i + 4].isWordLike &&
            parts[i + 4].start === after2.end &&
            /^(?:ま|ます|ました|ません|ましょう|たい|たか|たく|て|た)/.test(parts[i + 4].text)) ||
            (afterNext.text === "から" &&
              after2Contig &&
              (/^(?:ない|なか|なく|ず)/.test(after2.text) || hasNakerebaAt(i + 3))))
        ) {
          if (afterNext.text === "から") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
          } else {
            curEnd = after2!.end;
            curText += next.text + afterNext.text + after2!.text;
            i += 3;
          }
          continue;
        }
        if (
          isSingleKanji &&
          isGodanSuStem(`${curText}${next.text}`) &&
          (/^した(?:ら|り)?$/.test(afterNext.text) ||
            (afterNext.text === "し" &&
              after2Contig &&
              /^(?:て|てい|てく|ます|ました|ません|ましょう|ま|た|たら|たり|ながら)/.test(
                after2.text
              )) ||
            (afterNext.text === "しま" &&
              after2Contig &&
              /^(?:した|せん|す|しょう|いま|い|っ)$/.test(after2.text)) ||
            (afterNext.text === "さ" &&
              after2Contig &&
              (/^(?:ない|なか|なく|ず|れ|せ)/.test(after2.text) || hasNakerebaAt(i + 3))) ||
            (afterNext.text === "せ" && after2Contig && after2.text === "ば") ||
            /^(?:させる|させた|させない)$/.test(afterNext.text) ||
            (afterNext.text === "さなか" && after2Contig && after2.text === "っ"))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          isSingleKanji &&
          /^[交合回表現煩惑]$/.test(curText) &&
          next.text === "わし" &&
          /^(?:ます(?:ね|よ|か)?|ました|ません|ましょう|ま|て|てい|てく|た|たら|たり|たい|たか|たく|ながら)/.test(
            afterNext.text
          )
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          isSingleKanji &&
          curText !== "今" &&
          next.text === "わせ" &&
          (/^(?:る|た|たら|たり|て|てい|てく|ない|なか|なく|ず|ます(?:ね|よ|か)?|ました|ません|ましょう|ま|たい|たか|たく|られ|れ)/.test(
            afterNext.text
          ) ||
            hasNakerebaAt(i + 2) ||
            hasCausativeYouAt(i + 2) ||
            (afterNext.text === "ら" && after2Contig && /^れ/.test(after2.text)))
        ) {
          if (afterNext.text === "る") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
          } else {
            curEnd = next.end;
            curText += next.text;
            i += 1;
          }
          continue;
        }
        if (
          (isSingleKanji || JP_GA_TTE_STEM_RE.test(curText)) &&
          !JP_NON_SURU_STEM_RE.test(curText) &&
          (/^[えけげせてねべめれ]$/.test(next.text) ||
            (isSingleKanji &&
              /^(?:[わまかたなはばらがさだぱちびきぎしじにひみりえけげせぜてでねへべぺめれこごどのともよろ]れ|(?:と|ろ|ご|こ|か|や|ら|わ|ば|ま)せ|しめ)$/.test(
                next.text
              ))) &&
          afterNext.text === "ば"
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText !== "今" &&
          (next.text === "け" ||
            next.text === "しけ" ||
            (isSingleKanji &&
              ((next.text === "かけ" && !JP_KA_KATTA_EXCLUDED_RE.test(`${curText}か`)) ||
                next.text === "たけ"))) &&
          afterNext.text === "れ" &&
          after2Contig &&
          after2.text === "ば"
        ) {
          curEnd = after2.end;
          curText += next.text + afterNext.text + after2.text;
          i += 3;
          continue;
        }
        if (
          ((curText === "大" && next.text === "き") ||
            (curText === "小" && next.text === "さ") ||
            (curText === "少" && next.text === "な")) &&
          afterNext.text === "け" &&
          after2Contig &&
          after2.text === "れ" &&
          i + 4 < parts.length &&
          parts[i + 4].isWordLike &&
          parts[i + 4].start === after2.end &&
          parts[i + 4].text === "ば"
        ) {
          curEnd = parts[i + 4].end;
          curText += next.text + afterNext.text + after2.text + parts[i + 4].text;
          i += 4;
          continue;
        }
        if (
          (isSingleKanji || JP_GA_TTE_STEM_RE.test(curText)) &&
          curText !== "今" &&
          next.text === "か" &&
          afterNext.text === "り" &&
          after2Contig &&
          /^(?:ま|ます|ました|ません|ましょう|たい|たか|たく|て|た|やす(?:い|か|くない|く|ければ)|にく(?:い|か|く|ければ)|すぎ)/.test(
            after2.text
          )
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          isSingleKanji &&
          !JP_NON_SURU_STEM_RE.test(curText) &&
          next.text === "ま" &&
          afterNext.text === "ら" &&
          after2Contig &&
          (/^(?:せる|せ|ない|なか|なく|ず|れ)/.test(after2.text) || hasNakerebaAt(i + 3))
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          (isSingleKanji || JP_GA_TTE_STEM_RE.test(curText)) &&
          curText !== "今" &&
          !(JP_NON_SURU_STEM_RE.test(curText) && /^[しすさ]$/.test(next.text)) &&
          (JP_OKURIGANA_BRIDGE_RE.test(next.text) || (curText === "死" && next.text === "に")) &&
          ((next.text !== "か" &&
            /^(?:ます|ました|ません|ましょう|ない|なかった|なく|ず|てい|てく|して|って|った|て|た|られ|れ|させ|せる)/.test(
              afterNext.text
            )) ||
            (JP_IE_COL_RE.test(next.text) &&
              /^(?:すぎ|やす(?:い|か|くない|く|ければ)|にく(?:い|か|く|ければ)|たい|たか|たく)/.test(
                afterNext.text
              )) ||
            (next.text === "か" && /^(?:ない|なかった|なく|ず|られ|れ|させ|せる|って|った)/.test(afterNext.text)) ||
            isAfterNextNakereba ||
            (JP_IE_COL_RE.test(next.text) &&
              afterNext.text === "ら" &&
              after2Contig &&
              /^れ/.test(after2.text)) ||
            (afterNext.text === "ま" && after2Contig && JP_MASU_SUFFIX_RE.test(after2.text)) ||
            (afterNext.text === "しま" &&
              !(next.text === "か" && JP_GODAN_SU_KA_EXCLUDED_RE.test(`${curText}か`)) &&
              after2Contig &&
              /^(?:した|せん|す|しょう|いま|い|っ)$/.test(after2.text)) ||
            (afterNext.text === "なか" && after2Contig && after2.text === "っ") ||
            (afterNext.text === "か" &&
              !(next.text === "か" && JP_KA_KATTA_EXCLUDED_RE.test(`${curText}か`)) &&
              after2Contig &&
              after2.text === "っ") ||
            (afterNext.text === "っ" && after2Contig && /^(?:た|たら|たり|て)$/.test(after2.text)) ||
            (afterNext.text === "さ" && after2Contig && after2.text === "せ") ||
            (afterNext.text === "せ" &&
              after2Contig &&
              (/^(?:て|てい|てく|た|たら|たり|たい|たか|たく|ます|ました|ません|ましょう|ま|ない|なか|なく|ず|られ|れ)/.test(
                after2.text
              ) ||
                hasNakerebaAt(i + 3) ||
                hasCausativeYouAt(i + 3) ||
                (after2.text === "しま" &&
                  i + 4 < parts.length &&
                  parts[i + 4].isWordLike &&
                  parts[i + 4].start === after2.end &&
                  JP_MASU_SUFFIX_RE.test(parts[i + 4].text)) ||
                (after2.text === "ら" &&
                  i + 4 < parts.length &&
                  parts[i + 4].isWordLike &&
                  parts[i + 4].start === after2.end &&
                  /^れ/.test(parts[i + 4].text)))))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        // Renyou stem before ながら (食べながら), purpose に + motion verb (食べに行く, 会いに来る),
        // or ichidan volitional よう (食べよう). ながら and に stay separate, よう joins the verb.
        if (
          (isSingleKanji || JP_GA_TTE_STEM_RE.test(curText)) &&
          curText !== "今" &&
          !(JP_NON_SURU_STEM_RE.test(curText) && next.text === "し") &&
          /^[いきぎしじちにひびみりえけげせねべめれ]$/.test(next.text) &&
          (afterNext.text === "ながら" ||
            (afterNext.text === "に" &&
              (!after2Contig || /^[行来帰戻出参]/.test(after2.text))) ||
            (afterNext.text === "よう" &&
              /^[いきぎじちびみりえけげせねべめれ]$/.test(next.text) &&
              !(after2Contig && /^(?:に|な|だ|です)/.test(after2.text))))
        ) {
          if (afterNext.text === "よう") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
          } else {
            curEnd = next.end;
            curText += next.text;
            i += 1;
          }
          continue;
        }
        if (
          isSingleKanji &&
          curText !== "今" &&
          /^[いきぎしじちぢひびぴみりえけげせぜねへべぺめれっ]$/.test(next.text) &&
          /^[\u4e00-\u9faf\u3005]が(?:って|った|ったら|ったり|る|り|れ|ら)/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          isSingleKanji &&
          curText !== "今" &&
          /^[いきぎしじちぢひびぴみりえけげせぜねへべぺめれっ]$/.test(next.text) &&
          JP_SINGLE_KANJI_RE.test(afterNext.text) &&
          after2Contig &&
          (next.text !== "い" || JP_NON_ADJ_I_STEM_PREFIXES.has(`${curText}${next.text}`)) &&
          ((after2.text === "が" &&
            (afterNext.text === "方" ||
              (i + 4 < parts.length &&
                parts[i + 4].isWordLike &&
                parts[i + 4].start === after2.end &&
                JP_GARU_FOLLOW_RE.test(parts[i + 4].text)))) ||
            (after2.text === "がれ" &&
              i + 4 < parts.length &&
              parts[i + 4].isWordLike &&
              parts[i + 4].start === after2.end &&
              parts[i + 4].text === "ば"))
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          (isSingleKanji || JP_GA_TTE_STEM_RE.test(curText)) &&
          /^[わまかさたなはばらだがぱ]っ$/.test(next.text) &&
          /^(?:た|たら|たり|て|てい|てく)$/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          (isSingleKanji || JP_GA_TTE_STEM_RE.test(curText)) &&
          /^[わまかさたなはばらだがぱ]っ$/.test(next.text) &&
          afterNext.text === "たん" &&
          after2Contig &&
          /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after2.text)
        ) {
          curEnd = after2.end;
          curText += next.text + afterNext.text + after2.text;
          i += 3;
          continue;
        }
        if (
          (isSingleKanji || JP_GA_TTE_STEM_RE.test(curText)) &&
          /^[わまかさたなはばらだがぱ]っ$/.test(next.text) &&
          afterNext.text === "たま" &&
          after2Contig &&
          after2.text === "まだ"
        ) {
          curEnd = after2.end;
          curText += next.text + afterNext.text + after2.text;
          i += 3;
          continue;
        }
        if (
          (isSingleKanji || JP_GA_TTE_STEM_RE.test(curText)) &&
          !JP_NON_SURU_STEM_RE.test(curText) &&
          /^[\u3041-\u3096]なか$/.test(next.text) &&
          (next.text !== "いなか" || /^[老悔報強用率]$/.test(curText)) &&
          afterNext.text === "っ"
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          (isSingleKanji || JP_GA_TTE_STEM_RE.test(curText)) &&
          !JP_NON_SURU_STEM_RE.test(curText) &&
          /^[あかさたなはまやらわがざだばいきぎしじちぢひびぴみりえけげせぜてでねへべぺめれ]な$/.test(
            next.text
          ) &&
          afterNext.text === "け" &&
          after2Contig &&
          after2.text === "れ" &&
          i + 4 < parts.length &&
          parts[i + 4].isWordLike &&
          parts[i + 4].start === after2.end &&
          parts[i + 4].text === "ば"
        ) {
          curEnd = parts[i + 4].end;
          curText += next.text + afterNext.text + after2.text + parts[i + 4].text;
          i += 4;
          continue;
        }
        if (
          (isSingleKanji || JP_GA_TTE_STEM_RE.test(curText)) &&
          (/^[わまがさたなはばだぱや]ら$/.test(next.text) ||
            (next.text === "から" && /^[分掛懸助預授儲浸受]$/.test(curText))) &&
          (/^(?:ない|なか|なく|ず)/.test(afterNext.text) ||
            hasNakerebaAt(i + 2) ||
            afterNext.text === "せる" ||
            (afterNext.text === "せ" &&
              after2Contig &&
              (/^(?:て|てい|てく|た|たら|たり|たい|たか|たく|ます|ました|ません|ましょう|ま|ない|なか|なく|ず|られ|れ)/.test(
                after2.text
              ) ||
                hasNakerebaAt(i + 3) ||
                hasCausativeYouAt(i + 3) ||
                (after2.text === "ら" &&
                  i + 4 < parts.length &&
                  parts[i + 4].isWordLike &&
                  parts[i + 4].start === after2.end &&
                  /^れ/.test(parts[i + 4].text)))))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          !JP_KA_KATTA_EXCLUDED_RE.test(curText) &&
          next.text === "か" &&
          afterNext.text === "っ" &&
          after2Contig &&
          /^(?:た|たら|たり|て|たん)$/.test(after2.text)
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        const isKuAdjFollow =
          /^(?:ない|なかった|なく|て|なる|なり|なっ|なら)/.test(afterNext.text) ||
          isAfterNextNakereba ||
          (afterNext.text === "な" &&
            after2Contig &&
            /^(?:っ|って|った|る|り|ら)/.test(after2.text)) ||
          (afterNext.text === "なか" && after2Contig && after2.text === "っ");
        if (
          curText !== "今" &&
          next.text === "く" &&
          (isKuAdjFollow ||
            (afterNext.text === "し" &&
              after2Contig &&
              /^(?:て|た|たら|たり|ます|ました|ません|ましょう|ま)/.test(after2.text)) ||
            (afterNext.text === "う" && after2Contig && after2.text === "な"))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          (next.text === "しか" && afterNext.text === "っ") ||
          (next.text === "しく" && isKuAdjFollow) ||
          (next.text === "しそう" &&
            !JP_NON_SURU_STEM_RE.test(curText) &&
            /^(?:な|に|だ|で|です)/.test(afterNext.text)) ||
          (next.text === "か" && afterNext.text === "しそう") ||
          (next.text === "たか" && afterNext.text === "っ") ||
          (isSingleKanji &&
            ((next.text === "たく" && isKuAdjFollow) ||
              (next.text === "かく" && /^[柔温暖細]$/.test(curText) && isKuAdjFollow) ||
              (next.text === "さく" && curText === "小" && isKuAdjFollow) ||
              (curText === "少" &&
                ((next.text === "なか" && afterNext.text === "っ") ||
                  (next.text === "なく" && /^(?:ない|なか|て|なり|なっ|なる|な)/.test(afterNext.text)))) ||
              (/^[わまたかさばなが]れ$/.test(next.text) &&
                (/^(?:た|たら|たり|て|てい|てく|ない|なか|なく|ず|ます|ました|ません|ましょう|ま)/.test(
                  afterNext.text
                ) ||
                  hasNakerebaAt(i + 2))) ||
              (/^[べけせめてねげぜでぺ]ら$/.test(next.text) && /^れ/.test(afterNext.text)) ||
              (next.text === "かさ" &&
                !JP_GODAN_SU_KA_EXCLUDED_RE.test(`${curText}か`) &&
                (/^(?:れ|ない|なか|なく|ず)/.test(afterNext.text) || hasNakerebaAt(i + 2))) ||
              (next.text === "かし" &&
                !JP_GODAN_SU_KA_EXCLUDED_RE.test(`${curText}か`) &&
                /^(?:ながら|て|てい|てく|た|たら|たり|ま|ます|ました|ません|ましょう)/.test(
                  afterNext.text
                )) ||
              (next.text === "してき" &&
                !JP_NON_SURU_STEM_RE.test(curText) &&
                /^(?:た|たら|たり|て|ます|ました|ません|ましょう|ま)/.test(afterNext.text)) ||
              (next.text === "まり" &&
                /^(?:ます|ました|ません|ましょう|ま|て|た)/.test(afterNext.text)) ||
              (next.text === "わり" &&
                curText === "終" &&
                /^(?:ます|ました|ません|ましょう|ま|て|た|な)/.test(afterNext.text)) ||
              (next.text === "かけ" &&
                (/^(?:ます|ました|ません|ましょう|ま|て|た|ない|なか)/.test(afterNext.text) ||
                  hasNakerebaAt(i + 2))) ||
              (next.text === "つけ" &&
                /^[見気思受付傷]$/.test(curText) &&
                (/^(?:ま|ます|ました|ません|ましょう|て|た|な|ず|れば|られる|られた|られない|させる|させた|させない|やす(?:い|か|くない|く|ければ)|にく(?:い|か|く|ければ)|すぎ)/.test(
                  afterNext.text
                ) ||
                  hasCausativeYouAt(i + 2) ||
                  (afterNext.text === "ら" && after2Contig && /^れ/.test(after2.text)) ||
                  (afterNext.text === "さ" && after2Contig && /^せ/.test(after2.text)) ||
                  (afterNext.text === "れ" && after2Contig && after2.text === "ば"))) ||
              (next.text === "つめ" &&
                curText === "見" &&
                /^(?:ま|ます|ました|ません|ましょう|て|た|な|ながら|る)/.test(afterNext.text))))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
      }
      if (hasKanji && !JP_NON_SURU_STEM_RE.test(curText) && next.text === "しそう" && !afterNextContig) {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }
      if (
        isSingleKanji &&
        next.text === "い" &&
        JP_COMMON_STANDALONE_I_ADJ.has(`${curText}い`)
      ) {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }
      if (
        (curText === "小" && next.text === "さく") ||
        (curText === "冷" && next.text === "たく")
      ) {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }
      if (
        isSingleKanji &&
        curText !== "今" &&
        !afterNextContig &&
        (next.text === "まり" ||
          (next.text === "わり" && curText === "終") ||
          (next.text === "つけ" && /^[見気思受付傷]$/.test(curText)) ||
          (next.text === "つめ" && curText === "見") ||
          (next.text === "なく" && curText === "少"))
      ) {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }

      // Godan -su / suru polite & desiderative endings (話しました, 消しました, 成長しました, 注文しました, 勉強したかった, 勉強したくない)
      if (
        isSingleKanji &&
        !JP_NON_SURU_STEM_RE.test(curText) &&
        !JP_GODAN_SU_KA_EXCLUDED_RE.test(curText) &&
        next.text === "しま" &&
        hasNakerebaAt(i + 2)
      ) {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }
      if (
        hasKanji &&
        !JP_NON_SURU_STEM_RE.test(curText) &&
        !JP_GODAN_SU_KA_EXCLUDED_RE.test(curText) &&
        next.text === "しま" &&
        afterNextContig &&
        JP_MASU_SUFFIX_RE.test(afterNext.text)
      ) {
        curEnd = afterNext.end;
        curText += next.text + afterNext.text;
        i += 2;
        continue;
      }
      if (
        hasKanji &&
        !JP_NON_SURU_STEM_RE.test(curText) &&
        !JP_GODAN_SU_KA_EXCLUDED_RE.test(curText) &&
        next.text === "した" &&
        afterNextContig &&
        (afterNext.text === "い" ||
          (afterNext.text === "く" &&
            after2Contig &&
            /^(?:ない|なか|なく|て)$/.test(after2.text)) ||
          (afterNext.text === "か" && after2Contig && after2.text === "っ"))
      ) {
        curEnd = afterNext.end;
        curText += next.text + afterNext.text;
        i += 2;
        continue;
      }
      if (
        /^[\u4e00-\u9faf\u3005]{2,}$/.test(curText) &&
        !JP_NON_SURU_STEM_RE.test(curText) &&
        next.text === "さ" &&
        afterNextContig &&
        /^れ/.test(afterNext.text)
      ) {
        curEnd = afterNext.end;
        curText += next.text + afterNext.text;
        i += 2;
        continue;
      }

      // Progressive / -ite / -imashita forms:
      // - After て/で (読んでいます, 泳いでいました, 泳いでいる)
      // - After single verb kanji (泳いで, 書いていました, 使いました), excluding 今 and multi-kanji nouns (昨日いた, 今日います)
      if (hasKanji && endsWithTeDe) {
        if (
          next.text === "い" &&
          afterNextContig &&
          /^(?:ます(?:ね|よ|か)?|ました|ません|ましょう|た|たら|たり|て|る|ない|なか|なく)$/.test(
            afterNext.text
          )
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          next.text === "い" &&
          afterNextContig &&
          afterNext.text === "たん" &&
          after2Contig &&
          /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after2.text)
        ) {
          curEnd = after2.end;
          curText += next.text + afterNext.text + after2.text;
          i += 3;
          continue;
        }
        if (next.text === "い" && hasNakerebaAt(i + 2)) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          next.text === "い" &&
          afterNextContig &&
          afterNext.text === "れ" &&
          after2Contig &&
          after2.text === "ば"
        ) {
          curEnd = after2.end;
          curText += next.text + afterNext.text + after2.text;
          i += 3;
          continue;
        }
        if (next.text === "いなか" && afterNextContig && afterNext.text === "っ") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (next.text === "いま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (JP_TE_ONLY_PROGRESSIVE_RE.test(next.text)) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
      }
      if (isSingleKanji && curText !== "今" && afterNextContig) {
        if (
          (!JP_NON_SURU_STEM_RE.test(curText) &&
            next.text === "い" &&
            /^(?:で|だ|て|た|たら|たり|てい|てく)$/.test(afterNext.text)) ||
          (next.text === "らい" && /^(?:だ|で|だら|だり)/.test(afterNext.text))
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          !JP_NON_SURU_STEM_RE.test(curText) &&
          next.text === "い" &&
          afterNext.text === "たん" &&
          after2Contig &&
          /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after2.text)
        ) {
          curEnd = after2.end;
          curText += next.text + afterNext.text + after2.text;
          i += 3;
          continue;
        }
        if (next.text === "ん" && /^(?:で|だ|だら|だり)$/.test(afterNext.text)) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          next.text === "ん" &&
          afterNext.text === "でき" &&
          after2Contig &&
          /^(?:た|たら|たり|て|ます|ました|ません|ましょう|ま)/.test(after2.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (next.text === "っ" && /^(?:た|たら|たり|て|てい|てく)$/.test(afterNext.text)) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          next.text === "っ" &&
          afterNext.text === "たま" &&
          after2Contig &&
          after2.text === "まだ"
        ) {
          curEnd = after2.end;
          curText += next.text + afterNext.text + after2.text;
          i += 3;
          continue;
        }
        if (
          next.text === "っ" &&
          afterNext.text === "たん" &&
          after2Contig &&
          /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after2.text)
        ) {
          curEnd = after2.end;
          curText += next.text + afterNext.text + after2.text;
          i += 3;
          continue;
        }
        if (
          /^[べけきげえてめせねれ]たん$/.test(next.text) &&
          /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          JP_ICHIDAN_OR_KURU_KANJI_RE.test(curText) &&
          next.text === "たん" &&
          /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          next.text === "まず" &&
          (afterNext.text === "に" ||
            /^[読飲住休進頼組包積踏編潜望噛挑沈澄染済悩励]$/.test(curText))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          JP_SINGLE_KANJI_GODAN_U_RE.test(curText) &&
          next.text === "い" &&
          afterNext.text === "たか" &&
          after2Contig &&
          after2.text === "っ"
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          JP_SINGLE_KANJI_GODAN_U_RE.test(curText) &&
          next.text === "いたく" &&
          /^(?:ない|なか|なく|て)$/.test(afterNext.text)
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          (JP_SINGLE_KANJI_GODAN_U_RE.test(curText) || /^[老悔報強用率]$/.test(curText)) &&
          next.text === "いま" &&
          JP_MASU_SUFFIX_RE.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          JP_SINGLE_KANJI_GODAN_U_RE.test(curText) &&
          next.text === "い" &&
          /^(?:ます(?:ね|よ|か)?|ました|ません|ましょう|やす(?:い|か|くない|く|ければ)|にく(?:い|か|く|ければ)|すぎる|すぎた|すぎ)$/.test(
            afterNext.text
          )
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
      }

      if (curText === "曲" && next.text === "がり") {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }
      if (
        (curText === "駆" && next.text === "け" && afterNextContig && afterNext.text === "つけ") ||
        (curText === "聞" && next.text === "き" && afterNextContig && afterNext.text === "つけ")
      ) {
        curEnd = afterNext.end;
        curText += next.text + afterNext.text;
        i += 2;
        continue;
      }
      if (curText === "苔" && next.text === "むし") {
        if (afterNextContig && /^(?:た|て)$/.test(afterNext.text)) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
        } else {
          curEnd = next.end;
          curText += next.text;
          i += 1;
        }
        continue;
      }
      if (
        curText === "抱" &&
        next.text === "き" &&
        afterNextContig &&
        /^しめ/.test(afterNext.text)
      ) {
        curEnd = afterNext.end;
        curText += next.text + afterNext.text;
        i += 2;
        continue;
      }

      const prevRawCharBeforeCur = curStart > 0 ? workText[curStart - 1] : "";
      if (
        JP_SINGLE_KANJI_GODAN_SU_RE.test(curText) &&
        !(curText === "回" && /[0-9０-９一二三四五六七八九十百千万何数毎]/.test(prevRawCharBeforeCur))
      ) {
        if (next.text === "した" && afterNextContig && afterNext.text === "り") {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (next.text === "せ" && afterNextContig && afterNext.text === "ば") {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          next.text === "して" ||
          /^した(?:ら|り)?$/.test(next.text) ||
          (next.text === "し" &&
            afterNextContig &&
            /^(?:て|てい|てく|ます|ました|ません|ましょう|ま|た|たら|たり|ながら)/.test(
              afterNext.text
            )) ||
          (next.text === "さ" &&
            afterNextContig &&
            (/^(?:ない|なか|なく|ず|れ)/.test(afterNext.text) || hasNakerebaAt(i + 2))) ||
          (next.text === "さなか" && afterNextContig && afterNext.text === "っ")
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
      }

      // 〜てしまう / 〜起こしました / 〜てくれた / 〜ませんでした / 〜なかった continuations on kanji verbs
      if (hasKanji && canTakeDirectInflection && !JP_NON_SURU_STEM_RE.test(curText)) {
        if (
          !JP_GODAN_SU_KA_EXCLUDED_RE.test(curText) &&
          !JP_NON_SURU_STEM_RE.test(curText) &&
          next.text === "しま" &&
          afterNextContig &&
          (/^(?:した|せん|す|しょう|いま|い|っ|わ)$/.test(afterNext.text) ||
            (afterNext.text === "わな" && hasKerebaAt(i + 3)) ||
            (endsWithTeDe && afterNext.text === "おう") ||
            (endsWithTeDe && afterNext.text === "え" && after2Contig && after2.text === "ば"))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          endsWithTeDe &&
          next.text === "し" &&
          afterNextContig &&
          (afterNext.text === "まっ" ||
            afterNext.text === "まったり" ||
            afterNext.text === "まったら")
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText.endsWith("しま") &&
          next.text === "いま" &&
          afterNextContig &&
          JP_MASU_SUFFIX_RE.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText.endsWith("しま") &&
          next.text === "い" &&
          afterNextContig &&
          /^(?:ます(?:ね|よ|か)?|ました|ません|ましょう|た|て)$/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (curText.endsWith("しま") && next.text === "い" && !afterNextContig) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText.endsWith("しま") &&
          next.text === "わ" &&
          afterNextContig &&
          /^(?:ない|なか|なく|ず)/.test(afterNext.text)
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText.endsWith("しま") && next.text === "わな" && hasKerebaAt(i + 2)) {
          curEnd = parts[i + 4].end;
          curText += next.text + parts[i + 2].text + parts[i + 3].text + parts[i + 4].text;
          i += 4;
          continue;
        }
        if (curText.endsWith("しま") && next.text === "おう") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText.endsWith("しま") &&
          next.text === "え" &&
          afterNextContig &&
          afterNext.text === "ば"
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText.endsWith("しま") &&
          JP_MASU_SUFFIX_RE.test(next.text)
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (next.text === "てく" && afterNextContig && /^れ/.test(afterNext.text)) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (endsWithTeDe && next.text === "く" && afterNextContig && /^れ/.test(afterNext.text)) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (endsWithTeDe && next.text === "くれる") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          endsWithTeDe &&
          next.text === "み" &&
          afterNextContig &&
          afterNext.text === "よう" &&
          !(after2Contig && /^(?:に|な|だ|で)/.test(after2.text))
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (/(?:て|で)くれ$/.test(curText) && next.text === "る") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "曲がり" &&
          next.text === "く" &&
          afterNextContig &&
          afterNext.text === "ね"
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (curText === "握り" && /^しめ/.test(next.text)) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (next.text === "ま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText.endsWith("ません") &&
          next.text === "で" &&
          afterNextContig &&
          afterNext.text === "した"
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          (curText.endsWith("た") || curText.endsWith("か")) &&
          next.text === "く" &&
          afterNextContig &&
          /^(?:ない|なか|なく|て)$/.test(afterNext.text)
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          !JP_NON_SURU_STEM_RE.test(curText) &&
          next.text === "な" &&
          afterNextContig &&
          afterNext.text === "け" &&
          after2Contig &&
          after2.text === "れ" &&
          i + 4 < parts.length &&
          parts[i + 4].isWordLike &&
          parts[i + 4].start === after2.end &&
          parts[i + 4].text === "ば"
        ) {
          curEnd = parts[i + 4].end;
          curText += next.text + afterNext.text + after2.text + parts[i + 4].text;
          i += 4;
          continue;
        }
        if (next.text === "なか" && afterNextContig && afterNext.text === "っ") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (next.text === "っ" && afterNextContig && /^(?:た|たら|たり|て)$/.test(afterNext.text)) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText.endsWith("か") &&
          next.text === "っ" &&
          afterNextContig &&
          afterNext.text === "たん" &&
          after2Contig &&
          /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after2.text)
        ) {
          curEnd = after2.end;
          curText += next.text + afterNext.text + after2.text;
          i += 3;
          continue;
        }
        if (
          endsWithKana &&
          next.text === "たん" &&
          afterNextContig &&
          /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          next.text === "して" &&
          !JP_GODAN_SU_KA_EXCLUDED_RE.test(curText) &&
          !JP_NON_SURU_STEM_RE.test(curText)
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (isGodanSuStem(curText)) {
          if (next.text === "した" && afterNextContig && afterNext.text === "り") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (next.text === "せ" && afterNextContig && afterNext.text === "ば") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            /^した(?:ら|り)?$/.test(next.text) ||
            (next.text === "し" &&
              afterNextContig &&
              /^(?:て|てい|てく|ます|ました|ません|ましょう|ま|た|たら|たり|ながら)/.test(
                afterNext.text
              )) ||
            (next.text === "さ" &&
              afterNextContig &&
              (/^(?:ない|なか|なく|ず|れ)/.test(afterNext.text) || hasNakerebaAt(i + 2))) ||
            (next.text === "さなか" && afterNextContig && afterNext.text === "っ")
          ) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
        }
        if (
          !JP_NON_SURU_STEM_RE.test(curText) &&
          next.text === "さ" &&
          afterNextContig &&
          afterNext.text === "せ" &&
          after2Contig &&
          (/^(?:て|てい|てく|た|たら|たり|たい|たか|たく|ます|ました|ません|ましょう|ま|ない|なか|なく|ず|られ|れ)/.test(
            after2.text
          ) ||
            hasNakerebaAt(i + 3) ||
            hasCausativeYouAt(i + 3) ||
            (after2.text === "しま" &&
              i + 4 < parts.length &&
              parts[i + 4].isWordLike &&
              parts[i + 4].start === after2.end &&
              JP_MASU_SUFFIX_RE.test(parts[i + 4].text)) ||
            (after2.text === "ら" &&
              i + 4 < parts.length &&
              parts[i + 4].isWordLike &&
              parts[i + 4].start === after2.end &&
              /^れ/.test(parts[i + 4].text)))
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          next.text === "せ" &&
          afterNextContig &&
          (/^(?:て|てい|てく|た|たら|たり|たい|たか|たく|ます|ました|ません|ましょう|ま|ない|なか|なく|ず|られ|れ)/.test(
            afterNext.text
          ) ||
            hasNakerebaAt(i + 2) ||
            hasCausativeYouAt(i + 2) ||
            (afterNext.text === "しま" &&
              after2Contig &&
              JP_MASU_SUFFIX_RE.test(after2.text)) ||
            (afterNext.text === "ら" && after2Contig && /^れ/.test(after2.text)))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          (curText.endsWith("せ") ||
            (JP_IE_COL_RE.test(curText) &&
              !curText.endsWith("ない") &&
              !JP_NON_SURU_STEM_RE.test(curText))) &&
          next.text === "よう" &&
          !(afterNextContig && /^(?:に|な|だ|で)/.test(afterNext.text))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          (curText.endsWith("せ") ||
            (JP_IE_COL_RE.test(curText) && !JP_NON_SURU_STEM_RE.test(curText))) &&
          next.text === "ら" &&
          afterNextContig &&
          /^れ/.test(afterNext.text)
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (next.text === "せる" && /[あかさたなはまやらわがざだば]$/.test(curText)) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (next.text === "れ" && afterNextContig && afterNext.text === "ば") {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (next.text === "ば" && JP_E_COL_RE.test(curText)) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          next.text === "すぎ" &&
          afterNextContig &&
          (/^(?:た|たら|たり|て|てい|ます(?:ね|よ|か)?|ました|ません|ましょう|ない|なか|なく|る)/.test(
            afterNext.text
          ) ||
            (afterNext.text === "ま" && after2Contig && JP_MASU_SUFFIX_RE.test(after2.text)) ||
            hasNakerebaAt(i + 2) ||
            (afterNext.text === "れ" && after2Contig && after2.text === "ば"))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          JP_DIRECT_INFLECTION_RE.test(next.text) &&
          !(JP_NON_SURU_STEM_RE.test(curText) && /^させ/.test(next.text))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
      }

      if (
        hasKanji &&
        !JP_NON_SURU_STEM_RE.test(curText) &&
        (endsWithKana ||
          isSingleKanji ||
          JP_GA_TTE_STEM_RE.test(curText) ||
          (curText === "微笑" && (next.text === "んで" || next.text === "んだ"))) &&
        JP_KANJI_OR_KANA_INFLECTION_RE.test(next.text) &&
        !(
          next.text === "んで" &&
          afterNextContig &&
          (afterNext.text === "しょう" ||
            afterNext.text === "した" ||
            /^す(?:ね|よ|か)?$/.test(afterNext.text))
        )
      ) {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }

      if (
        isSingleKanji &&
        JP_SINGLE_KANJI_DIRECT_INFLECTION_RE.test(next.text) &&
        !(curText === "今" && /^(?:き[たて]|こう)$/.test(next.text)) &&
        !(JP_NON_SURU_STEM_RE.test(curText) && next.text === "させる")
      ) {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }

      if (
        isSingleKanji &&
        next.text === "もう" &&
        /^[読飲住休進頼組包積踏編潜望噛挑沈澄染済悩励]$/.test(curText)
      ) {
        curEnd = next.end;
        curText += next.text;
        i += 1;
        continue;
      }

      // Detached kana-only boilerplate auxiliaries (e.g. ていました, しまいました, なかった, ませんでした, てくれた)
      // while preserving standalone words いま, しま, なか, せん when not followed by auxiliary endings.
      if (!hasKanji) {
        if (curText === "ます" && next.text === "ます") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "や" &&
          next.text === "わら" &&
          afterNextContig &&
          /^(?:か|く|い)/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText === "わ" &&
          next.text === "め" &&
          afterNextContig &&
          /^(?:き|い|く|け|か)$/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (curText === "ひび" && /^(?:き|い|く|け|か)$/.test(next.text)) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "くつ" &&
          next.text === "ろ" &&
          afterNextContig &&
          /^(?:い|ぎ|ぐ|げ|が)$/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (curText === "くつろい" && /^(?:で|だ|だら|だり)$/.test(next.text)) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "くつろいで" && next.text === "い") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "くつろいでい" &&
          /^(?:る|た|たら|たり|て|ます(?:ね|よ|か)?|ました|ません|ましょう|ない|なか|なく)$/.test(
            next.text
          )
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "つぶ" &&
          next.text === "や" &&
          afterNextContig &&
          /^(?:い|き|く|け|か)$/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (curText === "つぶやい" && /^(?:て|た|たら|たり)$/.test(next.text)) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "く" &&
          next.text === "っ" &&
          afterNextContig &&
          /^(?:つい|つき|つく|つけ|つか)/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (curText === "くっつい" && /^(?:て|た|たら|たり)$/.test(next.text)) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "ね" &&
          next.text === "む" &&
          afterNextContig &&
          /^(?:って|った|り|る|れ|ら)/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText === "ねむって" &&
          next.text === "いま" &&
          afterNextContig &&
          JP_MASU_SUFFIX_RE.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (curText === "さ" && /^(?:げた|げて|げる|げま|げな|げよ|げ)$/.test(next.text)) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "と" &&
          next.text === "まり" &&
          afterNextContig &&
          (afterNext.text === "ま" || /^(?:ます|ました|ません|ましょう|たい|ながら)$/.test(afterNext.text))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "か" &&
          next.text === "しげ" &&
          afterNextContig &&
          (afterNext.text === "ま" ||
            /^(?:た|て|る|ます|ました|ません|ましょう|ない|なか|なく)$/.test(afterNext.text))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if ((curText === "ま" || curText === "また") && next.text === "がり") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "わ" && next.text === "から" && afterNextContig) {
          if (afterNext.text === "な" && hasKerebaAt(i + 3)) {
            curEnd = parts[i + 5].end;
            curText +=
              next.text +
              afterNext.text +
              parts[i + 3].text +
              parts[i + 4].text +
              parts[i + 5].text;
            i += 5;
            continue;
          }
          if (/^(?:ず|ない|なか|なく)$/.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (curText === "つけ") {
          if (
            /^(?:た|たら|たり|て|てい|る|れば|ます(?:ね|よ|か)?|ました|ません|ましょう|ない|なかった|なく|ず|られる|られた|られない|させる|させた|させない|やすい|にくい|やすければ|にくければ|すぎる|すぎた|やすくない)$/.test(
              next.text
            )
          ) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (
            next.text === "すぎ" &&
            afterNextContig &&
            (/^(?:た|たら|たり|て|てい|ます(?:ね|よ|か)?|ました|ません|ましょう|ない|なか|なく|る)/.test(
              afterNext.text
            ) ||
              (afterNext.text === "ま" && after2Contig && JP_MASU_SUFFIX_RE.test(after2.text)) ||
              hasNakerebaAt(i + 2) ||
              (afterNext.text === "れ" && after2Contig && after2.text === "ば"))
          ) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (
            (next.text === "やすか" || next.text === "にくか") &&
            afterNextContig &&
            afterNext.text === "っ" &&
            after2Contig
          ) {
            if (/^(?:た|たら|たり)$/.test(after2.text)) {
              curEnd = after2.end;
              curText += next.text + afterNext.text + after2.text;
              i += 3;
              continue;
            }
            const after3 = i + 4 < parts.length ? parts[i + 4] : null;
            if (
              after2.text === "たん" &&
              after3 !== null &&
              after3.isWordLike &&
              after3.start === after2.end &&
              /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after3.text)
            ) {
              curEnd = after3.end;
              curText += next.text + afterNext.text + after2.text + after3.text;
              i += 4;
              continue;
            }
          }
          if (next.text === "やすく" || next.text === "にくく") {
            if (afterNextContig && /^(?:ない|て)$/.test(afterNext.text)) {
              curEnd = afterNext.end;
              curText += next.text + afterNext.text;
              i += 2;
              continue;
            }
            if (afterNextContig && afterNext.text === "なく") {
              if (after2Contig && after2.text === "て") {
                curEnd = after2.end;
                curText += next.text + afterNext.text + after2.text;
                i += 3;
              } else {
                curEnd = afterNext.end;
                curText += next.text + afterNext.text;
                i += 2;
              }
              continue;
            }
            if (hasNakerebaAt(i + 2)) {
              curEnd = parts[i + 5].end;
              curText +=
                next.text +
                parts[i + 2].text +
                parts[i + 3].text +
                parts[i + 4].text +
                parts[i + 5].text;
              i += 5;
              continue;
            }
            if (
              afterNextContig &&
              afterNext.text === "なか" &&
              after2Contig &&
              after2.text === "っ"
            ) {
              const after3 = i + 4 < parts.length ? parts[i + 4] : null;
              if (
                after3 !== null &&
                after3.isWordLike &&
                after3.start === after2.end &&
                /^(?:た|たら|たり)$/.test(after3.text)
              ) {
                curEnd = after3.end;
                curText += next.text + afterNext.text + after2.text + after3.text;
                i += 4;
                continue;
              }
            }
            if (!afterNextContig || /^(?:なっ|なり|なる|なら)$/.test(afterNext.text)) {
              curEnd = next.end;
              curText += next.text;
              i += 1;
              continue;
            }
          }
          if (hasCausativeYouAt(i + 1)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "れ" && afterNextContig && afterNext.text === "ば") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "たん" &&
            afterNextContig &&
            /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(afterNext.text)
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (next.text === "ま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (hasNakerebaAt(i + 1)) {
            curEnd = parts[i + 4].end;
            curText += next.text + parts[i + 2].text + parts[i + 3].text + parts[i + 4].text;
            i += 4;
            continue;
          }
          if (
            next.text === "なか" &&
            afterNextContig &&
            afterNext.text === "っ" &&
            after2Contig
          ) {
            if (/^(?:た|たら|たり)$/.test(after2.text)) {
              curEnd = after2.end;
              curText += next.text + afterNext.text + after2.text;
              i += 3;
              continue;
            }
            const after3 = i + 4 < parts.length ? parts[i + 4] : null;
            if (
              after2.text === "たん" &&
              after3 !== null &&
              after3.isWordLike &&
              after3.start === after2.end &&
              /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after3.text)
            ) {
              curEnd = after3.end;
              curText += next.text + afterNext.text + after2.text + after3.text;
              i += 4;
              continue;
            }
          }
          if (
            next.text === "ら" &&
            afterNextContig &&
            afterNext.text === "れ" &&
            after2Contig &&
            (/^(?:た|たら|たり|たん|て|てい|る|れば|ない|なかった|なく|ず|なか|ま|ます|ました|ません|ましょう)/.test(
              after2.text
            ) ||
              hasNakerebaAt(i + 3) ||
              (after2.text === "れ" &&
                i + 4 < parts.length &&
                parts[i + 4].isWordLike &&
                parts[i + 4].start === after2.end &&
                parts[i + 4].text === "ば"))
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "さ" &&
            afterNextContig &&
            afterNext.text === "せ" &&
            after2Contig &&
            (/^(?:た|たら|たり|たん|て|てい|る|れば|ない|なかった|なく|ず|なか|ま|ます|ました|ません|ましょう|られ)/.test(
              after2.text
            ) ||
              hasNakerebaAt(i + 3) ||
              hasCausativeYouAt(i + 3) ||
              (after2.text === "れ" &&
                i + 4 < parts.length &&
                parts[i + 4].isWordLike &&
                parts[i + 4].start === after2.end &&
                parts[i + 4].text === "ば") ||
              (after2.text === "ら" &&
                i + 4 < parts.length &&
                parts[i + 4].isWordLike &&
                parts[i + 4].start === after2.end &&
                /^れ/.test(parts[i + 4].text)))
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (curText === "つけさせ") {
          if (/^(?:られる|られた|られない)$/.test(next.text) || hasCausativeYouAt(i + 1)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (
            next.text === "ら" &&
            afterNextContig &&
            afterNext.text === "れ" &&
            after2Contig &&
            (/^(?:た|たら|たり|たん|て|てい|る|れば|ない|なかった|なく|ず|なか|ま|ます|ました|ません|ましょう)/.test(
              after2.text
            ) ||
              hasNakerebaAt(i + 3) ||
              (after2.text === "れ" &&
                i + 4 < parts.length &&
                parts[i + 4].isWordLike &&
                parts[i + 4].start === after2.end &&
                parts[i + 4].text === "ば"))
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (curText === "めい" && next.text === "ちゃん") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "そう" && next.text === "めん") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "お" &&
          next.text === "わら" &&
          afterNextContig &&
          afterNext.text === "い"
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          (curText === "はじ" && /^(?:まり|まっ|まら|まる|め)/.test(next.text)) ||
          (curText === "お" && /^(?:わり|わっ|わら|わる|ぼえ)/.test(next.text)) ||
          (curText === "こ" && /^(?:まり|まっ|まら|まる)/.test(next.text)) ||
          (curText === "こま" && /^(?:って|った|ら|り|る)$/.test(next.text)) ||
          (curText === "み" && /^(?:つけ|つか)/.test(next.text)) ||
          (curText === "わ" && next.text === "すれ")
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "こま" &&
          next.text === "っ" &&
          afterNextContig &&
          /^(?:た|たら|たり|て)$/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          (curText === "わ" && next.text === "す" && afterNextContig && afterNext.text === "れ") ||
          (curText === "お" &&
            next.text === "ぼ" &&
            afterNextContig &&
            (afterNext.text === "え" || afterNext.text === "えて")) ||
          (curText === "はじ" &&
            next.text === "ま" &&
            afterNextContig &&
            /^(?:って|った|ら|り|る)$/.test(afterNext.text)) ||
          (curText === "お" &&
            next.text === "わ" &&
            afterNextContig &&
            /^(?:って|った|ら|り|る)$/.test(afterNext.text)) ||
          (curText === "みつ" &&
            next.text === "けら" &&
            afterNextContig &&
            afterNext.text === "れ")
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          ((curText === "はじ" && next.text === "ま") || (curText === "お" && next.text === "わ")) &&
          afterNextContig &&
          afterNext.text === "っ" &&
          after2Contig &&
          /^(?:た|たら|たり|て)$/.test(after2.text)
        ) {
          curEnd = after2.end;
          curText += next.text + afterNext.text + after2.text;
          i += 3;
          continue;
        }
        if (/^(?:はじまっ|おわっ|こまっ|みつけ|わすれ|おぼえ|みつけられ|つけられ|つけさせ|つけさせられ|つけすぎ|わかりすぎ)$/.test(curText)) {
          if (/^(?:た|て|たら|たり|てい)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (
            next.text === "たん" &&
            afterNextContig &&
            /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(afterNext.text)
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (/^(?:みつけ|わすれ|おぼえ|みつけられ|つけられ|つけさせ|つけさせられ|つけすぎ|わかりすぎ|はじまら|おわら|こまら)$/.test(curText)) {
          if (/^(?:ない|なかった|なく|ず)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (hasNakerebaAt(i + 1)) {
            curEnd = parts[i + 4].end;
            curText += next.text + parts[i + 2].text + parts[i + 3].text + parts[i + 4].text;
            i += 4;
            continue;
          }
          if (
            next.text === "なか" &&
            afterNextContig &&
            afterNext.text === "っ" &&
            after2Contig
          ) {
            if (/^(?:た|たら|たり)$/.test(after2.text)) {
              curEnd = after2.end;
              curText += next.text + afterNext.text + after2.text;
              i += 3;
              continue;
            }
            const after3 = i + 4 < parts.length ? parts[i + 4] : null;
            if (
              after2.text === "たん" &&
              after3 !== null &&
              after3.isWordLike &&
              after3.start === after2.end &&
              /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after3.text)
            ) {
              curEnd = after3.end;
              curText += next.text + afterNext.text + after2.text + after3.text;
              i += 4;
              continue;
            }
          }
        }
        if (/^(?:みつけ|わすれ|おぼえ|みつけられ|つけられ|つけさせ|つけさせられ|つけすぎ|わかりすぎ|はじまり|おわり|こまり)$/.test(curText)) {
          if (/^(?:ます(?:ね|よ|か)?|ました|ません|ましょう)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (
            next.text === "ま" &&
            afterNextContig &&
            JP_MASU_SUFFIX_RE.test(afterNext.text)
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (/^(?:みつけ|わすれ|おぼえ|みつけられ|つけられ|つけさせ|つけさせられ|つけすぎ|わかりすぎ)$/.test(curText)) {
          if (next.text === "る" || next.text === "れば") {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "れ" && afterNextContig && afterNext.text === "ば") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (
          /(?:^(?:みつけ|わすれ|おぼえ|みつけられ|つけ|つけられ|つけさせ|つけさせられ|つけすぎ|わかりすぎ|わから)|(?:てい|でい|ってい|んでい))なく$/.test(
            curText
          ) &&
          next.text === "て"
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (/^(?:はじまっ|おわっ|こまっ|みつけ|わすれ|おぼえ|つけ|つけられ|つけさせ|つけさせられ|つけすぎ|わかりすぎ)て$/.test(curText)) {
          if (/^(?:いる|いた|います|いました|いません|いない|いなかった)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (
            next.text === "いま" &&
            afterNextContig &&
            JP_MASU_SUFFIX_RE.test(afterNext.text)
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "いなか" &&
            afterNextContig &&
            afterNext.text === "っ" &&
            after2Contig
          ) {
            if (/^(?:た|たら|たり)$/.test(after2.text)) {
              curEnd = after2.end;
              curText += next.text + afterNext.text + after2.text;
              i += 3;
              continue;
            }
            const after3 = i + 4 < parts.length ? parts[i + 4] : null;
            if (
              after2.text === "たん" &&
              after3 !== null &&
              after3.isWordLike &&
              after3.start === after2.end &&
              /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after3.text)
            ) {
              curEnd = after3.end;
              curText += next.text + afterNext.text + after2.text + after3.text;
              i += 4;
              continue;
            }
          }
        }
        if (
          curText.length >= 4 &&
          JP_PURE_HIRAGANA_RE.test(curText) &&
          /(?:てい|でい)$/.test(curText) &&
          !/^(?:たいてい|こうてい|あんてい|せんてい|にんてい|かてい|よてい|しゅうてい|けってい|せってい|そくてい|はいてい|じてい|してい|きゅうてい|みてい|ないてい|ちゅうてい|はってい|まいてい)$/.test(
            curText
          )
        ) {
          if (
            /^(?:ます(?:ね|よ|か)?|ました|ません|ましょう|た|たら|たり|る|て|ない|なかった|なく)$/.test(
              next.text
            )
          ) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (hasNakerebaAt(i + 1)) {
            curEnd = parts[i + 4].end;
            curText += next.text + parts[i + 2].text + parts[i + 3].text + parts[i + 4].text;
            i += 4;
            continue;
          }
          if (next.text === "れ" && afterNextContig && afterNext.text === "ば") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "たん" &&
            afterNextContig &&
            /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(afterNext.text)
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "ま" &&
            afterNextContig &&
            JP_MASU_SUFFIX_RE.test(afterNext.text)
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "なか" &&
            afterNextContig &&
            afterNext.text === "っ" &&
            after2Contig
          ) {
            if (/^(?:た|たら|たり)$/.test(after2.text)) {
              curEnd = after2.end;
              curText += next.text + afterNext.text + after2.text;
              i += 3;
              continue;
            }
            const after3 = i + 4 < parts.length ? parts[i + 4] : null;
            if (
              after2.text === "たん" &&
              after3 !== null &&
              after3.isWordLike &&
              after3.start === after2.end &&
              /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after3.text)
            ) {
              curEnd = after3.end;
              curText += next.text + afterNext.text + after2.text + after3.text;
              i += 4;
              continue;
            }
          }
        }
        // General pure-hiragana polite / desiderative-past verb merge (e.g. ふり|ま|した -> ふりました, いき|たか|っ|た -> いきたかった)
        if (
          curText.length >= 2 &&
          JP_PURE_HIRAGANA_RE.test(curText) &&
          JP_IE_COL_RE.test(curText) &&
          !/^(?:のに|まで|だけ|より|ばかり|くらい|ぐらい|ため|これ|それ|あれ|どれ|ここ|そこ|あそこ|どこ|だれ|なに|いつ|どう|なぜ|しかし|それで|そして|それから|けれど|けれども|だけど|でも|または|あるいは|つまり|たとえば|もし|たとえ)$/.test(
            curText
          )
        ) {
          if (next.text === "ま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (/^(?:ます(?:ね|よ|か)?|ました|ません|ましょう)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "たか" && afterNextContig && afterNext.text === "ったらしい") {
            curEnd = afterNext.start + 2;
            curText += "たかった";
            parts[i + 2] = {
              start: afterNext.start + 2,
              end: afterNext.end,
              text: "らしい",
              isWordLike: true,
            };
            i += 1;
            break;
          }
          if (
            next.text === "たか" &&
            afterNextContig &&
            afterNext.text === "っ" &&
            after2Contig
          ) {
            if (/^(?:た|たら|たり)$/.test(after2.text)) {
              curEnd = after2.end;
              curText += `たかっ${after2.text}`;
              i += 3;
              continue;
            }
            const after3 = i + 4 < parts.length ? parts[i + 4] : null;
            if (
              after2.text === "たん" &&
              after3 !== null &&
              after3.isWordLike &&
              after3.start === after2.end &&
              /^(?:です|でした|でしょう|だ)$/.test(after3.text)
            ) {
              curEnd = after3.end;
              curText += `たかったん${after3.text}`;
              i += 4;
              continue;
            }
          }
        }
        if (
          curText.endsWith("ません") &&
          next.text === "で" &&
          afterNextContig &&
          afterNext.text === "した"
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText === "う" &&
          next.text === "な" &&
          afterNextContig &&
          /^ず/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (curText === "うなず" && /^(?:き|い|く|け|か)$/.test(next.text)) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "うなずか" && (next.text === "ない" || next.text === "なか" || next.text === "なく")) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "うなずき") {
          if (/^(?:ます(?:ね|よ|か)?|ました|ません|ましょう)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "ま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (curText === "うなずい") {
          if (/^(?:て|てい|た|たら|たり)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "てく") {
            curEnd = next.start + 1;
            curText += "て";
            parts[i + 1] = { ...next, start: next.start + 1, text: next.text.slice(1) };
            break;
          }
        }
        if (curText === "うなずいてい") {
          if (
            /^(?:る|た|たら|たり|て|ます(?:ね|よ|か)?|ました|ません|ましょう|ない|なか|なく)$/.test(
              next.text
            )
          ) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "ま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "たん" &&
            afterNextContig &&
            /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(afterNext.text)
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "たん" &&
            afterNextContig &&
            afterNext.text === "で" &&
            after2Contig &&
            /^(?:した|しょう)$/.test(after2.text)
          ) {
            curEnd = after2.end;
            curText += next.text + afterNext.text + after2.text;
            i += 3;
            continue;
          }
        }
        if (
          curText === "い" &&
          next.text === "け" &&
          afterNextContig &&
          /^(?:ない|なか|なく|ません|ま)/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          (curText === "いけなく" ||
            curText === "うなずかなく" ||
            curText === "うなずいていなく" ||
            curText === "きていなく" ||
            curText === "ていなく" ||
            curText === "てくれなく" ||
            curText === "てくれていなく" ||
            curText === "しまわなく" ||
            curText === "くださらなく") &&
          next.text === "て"
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          (curText === "いま" ||
            curText === "ま" ||
            curText === "ありま" ||
            curText === "いけま" ||
            curText === "うなずきま") &&
          JP_MASU_SUFFIX_RE.test(next.text)
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "あり" &&
          /^(?:ます(?:ね|よ|か)?|ました|ません|ましょう)$/.test(next.text)
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "しま") {
          if (JP_MASU_SUFFIX_RE.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "って" || next.text === "った") {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "いま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "い" &&
            afterNextContig &&
            /^(?:ます(?:ね|よ|か)?|ました|ません|ましょう|た|て)$/.test(afterNext.text)
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (next.text === "い" && !afterNextContig) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "っ" && afterNextContig && /^(?:た|たら|たり|て)$/.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "わ" &&
            afterNextContig &&
            (/^(?:ない|なく|ず)$/.test(afterNext.text) ||
              (afterNext.text === "なか" &&
                after2Contig &&
                (after2.text === "っ" || after2.text === "ろう")))
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (next.text === "わな" && hasKerebaAt(i + 2)) {
            curEnd = parts[i + 4].end;
            curText += next.text + parts[i + 2].text + parts[i + 3].text + parts[i + 4].text;
            i += 4;
            continue;
          }
          if (next.text === "おう") {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "え" && afterNextContig && afterNext.text === "ば") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (curText === "き") {
          if (
            next.text === "て" ||
            next.text === "てい" ||
            /^(?:ます(?:ね|よ|か)?|ました|ません|ましょう)$/.test(next.text)
          ) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "ま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (curText === "きてい" || curText === "てくれてい") {
          if (
            /^(?:る|た|たら|たり|て|ます(?:ね|よ|か)?|ました|ません|ましょう|ない|なく)$/.test(
              next.text
            ) ||
            (next.text === "なか" &&
              (curText === "きてい" ||
                (afterNextContig && (afterNext.text === "っ" || afterNext.text === "ろう"))))
          ) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (hasNakerebaAt(i + 1)) {
            curEnd = parts[i + 4].end;
            curText += next.text + parts[i + 2].text + parts[i + 3].text + parts[i + 4].text;
            i += 4;
            continue;
          }
          if (next.text === "れ" && afterNextContig && afterNext.text === "ば") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (next.text === "ま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "たん" &&
            afterNextContig &&
            /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(afterNext.text)
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (curText === "きていなか" && next.text === "っ" && afterNextContig) {
          if (/^(?:た|たら|たり|て)$/.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            afterNext.text === "たん" &&
            after2Contig &&
            /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after2.text)
          ) {
            curEnd = after2.end;
            curText += next.text + afterNext.text + after2.text;
            i += 3;
            continue;
          }
        }
        if (
          (curText === "きません" || curText === "きていません") &&
          next.text === "で" &&
          afterNextContig &&
          afterNext.text === "した"
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText === "きたん" &&
          /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(next.text)
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "し" && (next.text === "まったり" || next.text === "まったら")) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "し" && next.text === "まっ" && afterNextContig) {
          if (/^(?:た|たら|たり|て)$/.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            afterNext.text === "たん" &&
            after2Contig &&
            /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after2.text)
          ) {
            curEnd = after2.end;
            curText += next.text + afterNext.text + after2.text;
            i += 3;
            continue;
          }
        }
        if (
          (curText === "なか" ||
            curText === "いなか" ||
            curText === "いけなか" ||
            curText === "わからなか" ||
            curText === "うなずかなか" ||
            curText === "うなずいていなか" ||
            curText === "てくれなか" ||
            curText === "てくれていなか" ||
            curText === "しまわなか" ||
            curText === "おいしか" ||
            curText === "なつかしか" ||
            curText === "うごめいていなか") &&
          next.text === "っ" &&
          afterNextContig &&
          /^(?:た|たら|たり|て)$/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          (curText === "なか" ||
            curText === "いなか" ||
            curText === "いけなか" ||
            curText === "わからなか" ||
            curText === "うなずかなか" ||
            curText === "うなずいていなか" ||
            curText === "てくれなか" ||
            curText === "てくれていなか" ||
            curText === "しまわなか" ||
            curText === "おいしか" ||
            curText === "なつかしか" ||
            curText === "うごめいていなか") &&
          next.text === "っ" &&
          afterNextContig &&
          afterNext.text === "たん" &&
          after2Contig &&
          /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after2.text)
        ) {
          curEnd = after2.end;
          curText += next.text + afterNext.text + after2.text;
          i += 3;
          continue;
        }
        if (curText === "っ" && /^(?:た|たら|たり|て)$/.test(next.text)) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "あっ") {
          if (/^(?:て|た|たら|たり)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (
            next.text === "たん" &&
            afterNextContig &&
            /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(afterNext.text)
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "たん" &&
            afterNextContig &&
            afterNext.text === "で" &&
            after2Contig &&
            /^(?:した|しょう)$/.test(after2.text)
          ) {
            curEnd = after2.end;
            curText += next.text + afterNext.text + after2.text;
            i += 3;
            continue;
          }
        }
        if (
          (curText === "ません" ||
            curText === "ありません" ||
            curText === "いけません" ||
            curText === "うなずきません" ||
            curText === "うなずいていません" ||
            curText === "てくれません" ||
            curText === "てくれていません" ||
            curText === "うごめいていません" ||
            curText === "おりません" ||
            curText === "おきません" ||
            curText === "くださいません" ||
            curText === "わかっていません") &&
          next.text === "で" &&
          afterNextContig &&
          afterNext.text === "した"
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (curText === "で" && next.text === "しょう") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "なん" &&
          next.text === "だ" &&
          afterNextContig &&
          (afterNext.text === "ろう" || afterNext.text === "ろうと")
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          (curText === "ので" || curText === "なので" || curText === "なんで" || curText === "んで") &&
          (next.text === "しょう" || /^す(?:ね|よ|か)?$/.test(next.text))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "たん" || curText === "てくれたん") {
          if (/^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "で" && afterNextContig && /^(?:した|しょう)$/.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (curText === "てい") {
          if (
            /^(?:ます(?:ね|よ|か)?|ました|ません|ましょう|た|たら|たり|て|る|ない|なく)$/.test(
              next.text
            )
          ) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (hasNakerebaAt(i + 1)) {
            curEnd = parts[i + 4].end;
            curText += next.text + parts[i + 2].text + parts[i + 3].text + parts[i + 4].text;
            i += 4;
            continue;
          }
          if (next.text === "れ" && afterNextContig && afterNext.text === "ば") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (next.text === "ま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "なか" &&
            afterNextContig &&
            afterNext.text === "っ" &&
            after2Contig &&
            after2.text === "た"
          ) {
            curEnd = after2.end;
            curText += next.text + afterNext.text + after2.text;
            i += 3;
            continue;
          }
        }
        if (curText === "て" || curText === "って" || curText === "んで") {
          if (JP_TE_ONLY_PROGRESSIVE_RE.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (curText !== "て") {
            if (
              next.text === "い" &&
              afterNextContig &&
              /^(?:る|た|ます(?:ね|よ|か)?|ました|ません|ない|なく)$/.test(afterNext.text)
            ) {
              curEnd = afterNext.end;
              curText += next.text + afterNext.text;
              i += 2;
              continue;
            }
            if (
              next.text === "いま" &&
              afterNextContig &&
              /^(?:した|せん|す(?:ね|よ|か)?)$/.test(afterNext.text)
            ) {
              curEnd = afterNext.end;
              curText += next.text + afterNext.text;
              i += 2;
              continue;
            }
            if (
              next.text === "いなか" &&
              afterNextContig &&
              afterNext.text === "っ" &&
              after2Contig &&
              after2.text === "た"
            ) {
              curEnd = after2.end;
              curText += next.text + afterNext.text + after2.text;
              i += 3;
              continue;
            }
          }
        }
        if (
          (curText === "て" ||
            curText === "って" ||
            curText === "んで" ||
            (curText === "で" && (prevPart === null || prevPart.text === "い"))) &&
          next.text === "くれる"
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "しな" && hasKerebaAt(i + 1)) {
          curEnd = parts[i + 3].end;
          curText += parts[i + 1].text + parts[i + 2].text + parts[i + 3].text;
          i += 3;
          continue;
        }
        if (curText === "し" && hasNakerebaAt(i + 1)) {
          curEnd = parts[i + 4].end;
          curText += next.text + parts[i + 2].text + parts[i + 3].text + parts[i + 4].text;
          i += 4;
          continue;
        }
        if (curText === "し" && next.text === "なく") {
          if (afterNextContig && afterNext.text === "て") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
          } else {
            curEnd = next.end;
            curText += next.text;
            i += 1;
          }
          continue;
        }
        if (curText === "してき") {
          if (/^(?:た|たら|たり|て|ます(?:ね|よ|か)?|ました|ません|ましょう)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "ま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (curText === "てく" && next.text === "れ") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "てくれ") {
          if (
            /^(?:た|たら|たり|て|てい|たん|る|ない|なく|ます(?:ね|よ|か)?|ました|ません|ましょう)$/.test(
              next.text
            ) ||
            (next.text === "なか" &&
              afterNextContig &&
              (afterNext.text === "っ" || afterNext.text === "ろう"))
          ) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "ま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (
          (curText === "てくれなか" || curText === "てくれていなか" || curText === "しまわなか") &&
          next.text === "ろう"
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "てくれて" && JP_TE_ONLY_PROGRESSIVE_RE.test(next.text)) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "くだ") {
          if (next.text === "さった" || next.text === "さい") {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "さ" && afterNextContig && afterNext.text === "って") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "さら" &&
            afterNextContig &&
            (/^(?:ない|なく|ず)$/.test(afterNext.text) ||
              (afterNext.text === "なか" && after2Contig && after2.text === "っ"))
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (next.text === "さら" && hasNakerebaAt(i + 2)) {
            curEnd = parts[i + 5].end;
            curText +=
              next.text +
              parts[i + 2].text +
              parts[i + 3].text +
              parts[i + 4].text +
              parts[i + 5].text;
            i += 5;
            continue;
          }
        }
        if (curText === "くださった" && (next.text === "ら" || next.text === "り")) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "ください") {
          if (/^(?:ます(?:ね|よ|か)?|ました|ません|ましょう)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "ま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (
          curText === "くださらなか" &&
          next.text === "っ" &&
          afterNextContig &&
          /^(?:た|たら|たり|て)$/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (curText === "おい") {
          if (
            (next.text === "しか" && afterNextContig && afterNext.text === "っ") ||
            next.text === "しく" ||
            next.text === "しそう" ||
            (curPrevEndsWithTeDe && /^(?:た|て|たら|たり)$/.test(next.text))
          ) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "し" && afterNextContig && /^そう/.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            curPrevEndsWithTeDe &&
            next.text === "たん" &&
            afterNextContig &&
            /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(afterNext.text)
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if ((curText === "おり" || curText === "おき") && curPrevEndsWithTeDe) {
          if (/^(?:ます(?:ね|よ|か)?|ました|ません|ましょう)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "ま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (curText === "う" && next.text === "ご" && afterNextContig && /^めい/.test(afterNext.text)) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (curText === "うごめい" && /^(?:て|た|たら|たり)$/.test(next.text)) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "うごめいてい") {
          if (
            /^(?:る|た|たら|たり|て|ます(?:ね|よ|か)?|ました|ません|ましょう|ない)$/.test(
              next.text
            ) ||
            (next.text === "なか" && afterNextContig && afterNext.text === "っ")
          ) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "ま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (curText === "む" && next.text === "こう") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "ま" && next.text === "ぶ" && afterNextContig && afterNext.text === "しく") {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText === "おく" &&
          (prevPart?.text === "乗り" || curPrevEndsWithTeDe) &&
          next.text === "れ"
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "おくれ" && /^(?:て|た|たら|たり)$/.test(next.text)) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "あ" &&
          next.text === "た" &&
          afterNextContig &&
          afterNext.text === "たか" &&
          after2Contig &&
          /^(?:く|い|かっ|そう)/.test(after2.text)
        ) {
          curEnd = after2.end;
          curText += next.text + afterNext.text + after2.text;
          i += 3;
          continue;
        }
        if (curText === "なら" && (next.text === "んで" || next.text === "んだ")) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "いつ" && next.text === "でも") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "うし" &&
          next.text === "ろ" &&
          (!afterNextContig ||
            /^(?:に|の|へ|を|から|まで|で|が|は|も|だ|です|姿|向)/.test(afterNext.text))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "なつ") {
          if (next.text === "かしく") {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "か" && afterNextContig) {
            if (afterNext.text === "しそう") {
              curEnd = afterNext.end;
              curText += next.text + afterNext.text;
              i += 2;
              continue;
            }
            if (afterNext.text === "しか" && after2Contig && after2.text === "っ") {
              curEnd = afterNext.end;
              curText += next.text + afterNext.text;
              i += 2;
              continue;
            }
          }
        }
        if (curText === "ぎ" && next.text === "つね") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "ぬ" && next.text === "すっと") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "き" && next.text === "もち") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "きもち" &&
          next.text === "よ" &&
          afterNextContig &&
          /^(?:さそう|かっ|く|い)/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText === "た" &&
          next.text === "たい" &&
          afterNextContig &&
          /^(?:て|た|たら|たり)$/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (curText === "ぷ" && next.text === "つり") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "め" &&
          next.text === "い" &&
          afterNextContig &&
          afterNext.text === "ちゃん"
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText === "お" &&
          /^(?:ばあちゃん|じいちゃん|かあちゃん|とうちゃん|にいちゃん|ねえちゃん)$/.test(
            next.text
          )
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "けむ" && next.text === "り") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "ちか" &&
          next.text === "づ" &&
          afterNextContig &&
          /^(?:け|き|く|い|か)/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (curText === "ちかづけ") {
          if (next.text === "ま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (/^(?:た|て|る|ます(?:ね|よ|か)?|ました|ません|ない|なかった)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
        }
        if (
          curText === "たま" &&
          next.text === "ら" &&
          afterNextContig &&
          afterNext.text === "なく"
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText === "たまらなく" &&
          next.text === "な" &&
          afterNextContig &&
          afterNext.text === "っ" &&
          after2Contig &&
          /^(?:た|て|たら|たり)$/.test(after2.text)
        ) {
          curEnd = after2.end;
          curText += next.text + afterNext.text + after2.text;
          i += 3;
          continue;
        }
        if (curText === "いき") {
          if (next.text === "ま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (/^(?:ます(?:ね|よ|か)?|ました|ません|ましょう)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
        }
        if (/^[\u30a0-\u30ffー]+$/.test(curText) && next.text === "ン") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "や" &&
          next.text === "さ" &&
          afterNextContig &&
          /^(?:しく|しい|しか)/.test(afterNext.text)
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (curText === "やさしか") {
          if (
            next.text === "っ" &&
            afterNextContig &&
            /^(?:た|たら|たり)$/.test(afterNext.text)
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (/^(?:った|ったら|ったり)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
        }
        if (curText === "な" && next.text === "で" && afterNextContig) {
          if (
            afterNext.text === "ま" &&
            after2Contig &&
            JP_MASU_SUFFIX_RE.test(after2.text)
          ) {
            curEnd = after2.end;
            curText += next.text + afterNext.text + after2.text;
            i += 3;
            continue;
          }
          if (
            /^(?:た|て|る|ます(?:ね|よ|か)?|ました|ません|ましょう|ない|なかった)$/.test(
              afterNext.text
            )
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (curText === "くだ" && next.text === "もの") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "ガ" &&
          next.text === "タンゴ" &&
          afterNextContig &&
          afterNext.text === "トン"
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (
          curText === "じ" &&
          next.text === "ゅ" &&
          afterNextContig &&
          afterNext.text === "わっ" &&
          after2Contig &&
          after2.text === "と"
        ) {
          curEnd = after2.end;
          curText += next.text + afterNext.text + after2.text;
          i += 3;
          continue;
        }
        if (curText === "すうっ" && next.text === "と") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "だ" && (next.text === "ろう" || next.text === "ろうと")) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "おっ" &&
          next.text === "か" &&
          afterNextContig &&
          afterNext.text === "あ"
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (curText === "にゃ" && next.text === "あ") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "じん" && next.text === "わり") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "あっ" && next.text === "という") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "あっ" && next.text === "と") {
          if (afterNextContig && afterNext.text === "いう") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "ね" && next.text === "ぼう") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "つば" && next.text === "き") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "あわ" &&
          ((next.text === "て" &&
            afterNextContig &&
            (afterNext.text === "て" || afterNext.text === "た" || afterNext.text === "る")) ||
            next.text === "てて")
        ) {
          if (next.text === "て" && afterNextContig && afterNext) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
          } else {
            curEnd = next.end;
            curText += next.text;
            i += 1;
          }
          continue;
        }
        if (curText === "ひび" && next.text === "い") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "ひびい" &&
          (next.text === "てい" || next.text === "て" || next.text === "た")
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "ひびいてい" &&
          /^(?:た|る|ます|ました|ません)$/.test(next.text)
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          (curText === "きざ" && next.text === "んで") ||
          (curText === "とも" && next.text === "って") ||
          (curText === "すす" && next.text === "って") ||
          (curText === "くら" && next.text === "んで") ||
          (curText === "めく" && next.text === "って")
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          curText === "きざんで" ||
          curText === "ともって" ||
          curText === "すすって" ||
          curText === "めくって"
        ) {
          if (/^(?:いる|いた|います|いました|いません)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (
            next.text === "い" &&
            afterNextContig &&
            /^(?:た|る|ます|ました|ません)$/.test(afterNext.text)
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
        }
        if (
          (curText === "むし" && next.text === "り") ||
          (curText === "すべ" && next.text === "り") ||
          (curText === "ころ" && next.text === "げ")
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "とか" && next.text === "し") {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (curText === "とかし" && (next.text === "て" || next.text === "た")) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        // Curated kana-only splits in built-in stories (こん|だ, すい|た/て, つい|た/て/てい,
        // あい|てい, ぬい|て, とも|る, まい|れ, いや|しない, つめ|て/てい, わい|て/てい, もれ|て/てい,
        // ちい|さく, まる|く, ま|え|あし, ふ|い|て, ぬ|れ|て,
        // なん|ども, あめ|ちゃん, ぼう|や, すみ|っ|こ, わか|り|ま|せん)
        if (
          (curText === "こん" && next.text === "だ") ||
          (curText === "すい" && (next.text === "た" || next.text === "て")) ||
          (curText === "つい" && (next.text === "た" || next.text === "て" || next.text === "てい")) ||
          (curText === "あい" && next.text === "てい") ||
          (curText === "ぬい" && next.text === "て") ||
          (curText === "つめ" && (next.text === "て" || next.text === "てい")) ||
          (curText === "わい" && (next.text === "て" || next.text === "てい")) ||
          (curText === "もれ" && (next.text === "て" || next.text === "てい")) ||
          (curText === "ちい" && next.text === "さく") ||
          (curText === "まる" && next.text === "く") ||
          (curText === "とも" && next.text === "る") ||
          (curText === "まい" && next.text === "れ" && curPrevEndsWithTeDe) ||
          (curText === "いや" && next.text === "しない") ||
          (curText === "なん" && next.text === "ども") ||
          (curText === "あめ" && next.text === "ちゃん") ||
          (curText === "ぼう" &&
            next.text === "や" &&
            (!afterNextContig || JP_SINGLE_PARTICLE_RE.test(afterNext.text)))
        ) {
          curEnd = next.end;
          curText += next.text;
          i += 1;
          continue;
        }
        if (
          (curText === "すみ" && next.text === "っ" && afterNextContig && afterNext.text === "こ") ||
          (curText === "ま" && next.text === "え" && afterNextContig && afterNext.text === "あし") ||
          (curText === "ふ" &&
            next.text === "い" &&
            afterNextContig &&
            /^(?:て|た|てい)$/.test(afterNext.text)) ||
          (curText === "ぬ" &&
            next.text === "れ" &&
            afterNextContig &&
            /^(?:て|た|てい)$/.test(afterNext.text))
        ) {
          curEnd = afterNext.end;
          curText += next.text + afterNext.text;
          i += 2;
          continue;
        }
        if (curText === "わか") {
          if (
            next.text === "り" &&
            afterNextContig &&
            /^(?:ま|ます|ました|ません|ない|やす(?:い|か|くない|く|ければ)|にく(?:い|か|く|ければ)|すぎ)/.test(
              afterNext.text
            )
          ) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "れ" && afterNextContig && afterNext.text === "ば") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (next.text === "って" || next.text === "った") {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (
            next.text === "っ" &&
            afterNextContig &&
            /^(?:た|たら|たり|て)$/.test(afterNext.text)
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "っ" &&
            afterNextContig &&
            afterNext.text === "たん" &&
            after2Contig &&
            /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after2.text)
          ) {
            curEnd = after2.end;
            curText += next.text + afterNext.text + after2.text;
            i += 3;
            continue;
          }
        }
        if (
          curText === "ついて" ||
          curText === "つめて" ||
          curText === "わいて" ||
          curText === "もれて" ||
          curText === "ふいて" ||
          curText === "ぬれて" ||
          curText === "わかって"
        ) {
          if (/^(?:いる|いた|います|いました|いません|いない|いなかった)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (
            next.text === "い" &&
            afterNextContig &&
            /^(?:ます(?:ね|よ|か)?|ました|ません|ましょう|た|たら|たり|て|る|ない|なかった|なく)$/.test(
              afterNext.text
            )
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "い" &&
            afterNextContig &&
            afterNext.text === "たん" &&
            after2Contig &&
            /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after2.text)
          ) {
            curEnd = after2.end;
            curText += next.text + afterNext.text + after2.text;
            i += 3;
            continue;
          }
          if (next.text === "い" && hasNakerebaAt(i + 2)) {
            curEnd = parts[i + 5].end;
            curText +=
              next.text +
              parts[i + 2].text +
              parts[i + 3].text +
              parts[i + 4].text +
              parts[i + 5].text;
            i += 5;
            continue;
          }
          if (
            next.text === "い" &&
            afterNextContig &&
            afterNext.text === "れ" &&
            after2Contig &&
            after2.text === "ば"
          ) {
            curEnd = after2.end;
            curText += next.text + afterNext.text + after2.text;
            i += 3;
            continue;
          }
          if (
            next.text === "いま" &&
            afterNextContig &&
            JP_MASU_SUFFIX_RE.test(afterNext.text)
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "いなか" &&
            afterNextContig &&
            afterNext.text === "っ" &&
            after2Contig &&
            /^(?:た|たら|たり)$/.test(after2.text)
          ) {
            curEnd = after2.end;
            curText += next.text + afterNext.text + after2.text;
            i += 3;
            continue;
          }
        }
        if (curText === "わかり") {
          if (/^(?:やすい|にくい|すぎる|すぎた|やすくない|やすければ|にくければ)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (
            next.text === "すぎ" &&
            afterNextContig &&
            (/^(?:た|たら|たり|て|てい|ます(?:ね|よ|か)?|ました|ません|ましょう|ない|なか|なく|る)/.test(
              afterNext.text
            ) ||
              (afterNext.text === "ま" && after2Contig && JP_MASU_SUFFIX_RE.test(after2.text)) ||
              hasNakerebaAt(i + 2) ||
              (afterNext.text === "れ" && after2Contig && after2.text === "ば"))
          ) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (
            (next.text === "やすか" || next.text === "にくか") &&
            afterNextContig &&
            afterNext.text === "っ" &&
            after2Contig
          ) {
            if (/^(?:た|たら|たり)$/.test(after2.text)) {
              curEnd = after2.end;
              curText += next.text + afterNext.text + after2.text;
              i += 3;
              continue;
            }
            const after3 = i + 4 < parts.length ? parts[i + 4] : null;
            if (
              after2.text === "たん" &&
              after3 !== null &&
              after3.isWordLike &&
              after3.start === after2.end &&
              /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after3.text)
            ) {
              curEnd = after3.end;
              curText += next.text + afterNext.text + after2.text + after3.text;
              i += 4;
              continue;
            }
          }
          if (next.text === "やすく" || next.text === "にくく") {
            if (afterNextContig && /^(?:ない|て)$/.test(afterNext.text)) {
              curEnd = afterNext.end;
              curText += next.text + afterNext.text;
              i += 2;
              continue;
            }
            if (afterNextContig && afterNext.text === "なく") {
              if (after2Contig && after2.text === "て") {
                curEnd = after2.end;
                curText += next.text + afterNext.text + after2.text;
                i += 3;
              } else {
                curEnd = afterNext.end;
                curText += next.text + afterNext.text;
                i += 2;
              }
              continue;
            }
            if (hasNakerebaAt(i + 2)) {
              curEnd = parts[i + 5].end;
              curText +=
                next.text +
                parts[i + 2].text +
                parts[i + 3].text +
                parts[i + 4].text +
                parts[i + 5].text;
              i += 5;
              continue;
            }
            if (
              afterNextContig &&
              afterNext.text === "なか" &&
              after2Contig &&
              after2.text === "っ"
            ) {
              const after3 = i + 4 < parts.length ? parts[i + 4] : null;
              if (
                after3 !== null &&
                after3.isWordLike &&
                after3.start === after2.end &&
                /^(?:た|たら|たり)$/.test(after3.text)
              ) {
                curEnd = after3.end;
                curText += next.text + afterNext.text + after2.text + after3.text;
                i += 4;
                continue;
              }
            }
            if (!afterNextContig || /^(?:なっ|なり|なる|なら)$/.test(afterNext.text)) {
              curEnd = next.end;
              curText += next.text;
              i += 1;
              continue;
            }
          }
        }
        if (curText === "やすか" || curText === "にくか") {
          if (next.text === "っ" && afterNextContig) {
            if (/^(?:た|たら|たり)$/.test(afterNext.text)) {
              curEnd = afterNext.end;
              curText += next.text + afterNext.text;
              i += 2;
              continue;
            }
            if (
              afterNext.text === "たん" &&
              after2Contig &&
              /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after2.text)
            ) {
              curEnd = after2.end;
              curText += next.text + afterNext.text + after2.text;
              i += 3;
              continue;
            }
          }
        }
        if (curText === "やすく" || curText === "にくく") {
          if (/^(?:ない|て)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "なく") {
            if (afterNextContig && afterNext.text === "て") {
              curEnd = afterNext.end;
              curText += next.text + afterNext.text;
              i += 2;
            } else {
              curEnd = next.end;
              curText += next.text;
              i += 1;
            }
            continue;
          }
          if (hasNakerebaAt(i + 1)) {
            curEnd = parts[i + 4].end;
            curText += next.text + parts[i + 2].text + parts[i + 3].text + parts[i + 4].text;
            i += 4;
            continue;
          }
          if (
            next.text === "なか" &&
            afterNextContig &&
            afterNext.text === "っ" &&
            after2Contig
          ) {
            if (/^(?:た|たら|たり)$/.test(after2.text)) {
              curEnd = after2.end;
              curText += next.text + afterNext.text + after2.text;
              i += 3;
              continue;
            }
            const after3 = i + 4 < parts.length ? parts[i + 4] : null;
            if (
              after2.text === "たん" &&
              after3 !== null &&
              after3.isWordLike &&
              after3.start === after2.end &&
              /^(?:です(?:ね|よ|か)?|でした|でしょう|だ)$/.test(after3.text)
            ) {
              curEnd = after3.end;
              curText += next.text + afterNext.text + after2.text + after3.text;
              i += 4;
              continue;
            }
          }
        }
        if (curText === "すぎ") {
          if (next.text === "なく" && afterNextContig && afterNext.text === "て") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            /^(?:た|たら|たり|て|てい|る|れば|ます(?:ね|よ|か)?|ました|ません|ましょう|ない|なかった|なく)$/.test(
              next.text
            )
          ) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (next.text === "ま" && afterNextContig && JP_MASU_SUFFIX_RE.test(afterNext.text)) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (hasNakerebaAt(i + 1)) {
            curEnd = parts[i + 4].end;
            curText += next.text + parts[i + 2].text + parts[i + 3].text + parts[i + 4].text;
            i += 4;
            continue;
          }
          if (next.text === "れ" && afterNextContig && afterNext.text === "ば") {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            next.text === "なか" &&
            afterNextContig &&
            afterNext.text === "っ" &&
            after2Contig &&
            /^(?:た|たら|たり)$/.test(after2.text)
          ) {
            curEnd = after2.end;
            curText += next.text + afterNext.text + after2.text;
            i += 3;
            continue;
          }
        }
        if (
          curText === "あいてい" ||
          curText === "ついてい" ||
          curText === "つめてい" ||
          curText === "わいてい" ||
          curText === "もれてい" ||
          curText === "ふいてい" ||
          curText === "ぬれてい" ||
          curText === "すぎてい" ||
          curText === "わかり"
        ) {
          if (/^(?:ます|ました|ません|た|る|ない|なかった)$/.test(next.text)) {
            curEnd = next.end;
            curText += next.text;
            i += 1;
            continue;
          }
          if (
            next.text === "ま" &&
            afterNextContig &&
            JP_MASU_SUFFIX_RE.test(afterNext.text)
          ) {
            curEnd = afterNext.end;
            curText += next.text + afterNext.text;
            i += 2;
            continue;
          }
          if (
            curText.endsWith("てい") &&
            next.text === "なか" &&
            afterNextContig &&
            afterNext.text === "っ" &&
            after2Contig &&
            after2.text === "た"
          ) {
            curEnd = after2.end;
            curText += next.text + afterNext.text + after2.text;
            i += 3;
            continue;
          }
        }
      }

      break;
    }

    if (curStart < prefixOffset) continue;
    if (compoundHead) curText = compoundHead + curText;
    if (!JP_PLAIN_NON_TAPPABLE_RE.test(curText)) {
      out.push({
        start: curStart - prefixOffset,
        end: curEnd - prefixOffset,
        text: curText,
      });
    }
  }
  return out;
}

// Ordered longest-first so compound tails like ている / ました / れていました match completely
const JP_VERB_TAIL_RE =
  /^(?:させられませんでした|させられていました|られていませんでした|ておきませんでした|でおきませんでした|れていませんでした|ていませんでした|でいませんでした|せられませんでした|せられていました|させられなければ|させられています|させられていた|させられている|させられなかった|させられなくて|させたくなかった|させたくなくて|させませんでした|させられました|させられません|させられない|させられる|させられた|させられます|させなければ|させていました|させていません|させたかった|させたくない|させなかった|せられなければ|せられています|せられていた|せられている|せられなかった|せられなくて|せたくなかった|せたくなくて|せませんでした|せられました|せられません|せられない|せられる|せられた|せられます|せなければ|せていました|せていません|せたかった|せたくない|せなかった|られていなかった|られませんでした|されませんでした|されていました|されていません|すぎませんでした|にくかったです|やすかったです|にくくなければ|やすくなければ|にくくなかった|やすくなかった|させられて|させています|させていた|させている|させていない|させました|させません|させましょう|させなくて|させながら|させたくて|せられて|せています|せていた|せている|せていない|せました|せません|せましょう|せなくて|せながら|せたくて|ていなかった|でいなかった|たくなかった|たくなくて|ていました|ていません|ておきました|ておきません|ておきましょう|でおきました|でおきません|でおきましょう|てしまった|てください|ませんでした|れていなかった|れませんでした|られていました|られていません|れていました|れていません|られています|られなければ|られていない|られなかった|されています|されていた|されている|されていない|されなかった|されなくて|されなければ|されました|されません|されましょう|すぎなければ|すぎなかった|すぎました|すぎません|にくくなくて|やすくなくて|にくければ|やすければ|すぎなくて|にくかった|にくくない|やすかった|やすくない|ています|ておきます|でおきます|ていない|ておいた|ておいて|でおいた|でおいて|ていった|てしまう|てきた|ていて|ておく|でおく|てくる|ていく|てみる|ている|ていた|でいました|でいません|でいます|でいない|でいる|でいた|でない|られていた|られている|られました|られません|られなくて|れています|れなければ|れていない|れなかった|れていた|れている|れました|れません|れなくて|なければ|なかった|たかった|たくない|られます|られない|られれば|させない|させます|させても|させたら|させたり|させたい|させれば|させよう|させて|させる|させた|せない|せます|せても|せたら|せたり|せたい|せれば|せよう|せて|せる|せた|されます|されない|される|された|されて|すぎます|すぎない|すぎる|すぎた|すぎて|すぎれば|にくくて|やすくて|にくい|にくく|やすい|やすく|ました|ません|ましょう|ながら|なくて|たくて|られる|られた|られて|れます|れない|れれば|れて|れた|れる|ます|ない|たい|たら|たり|ても|だら|だり|でも|れば|よう|すぎ|て|で|た|だ|る|ば|れ|う|す)/;

const JP_I_ADJ_TAIL_RE =
  /^(?:くなければ|くなかった|かったです|くなくて|ければ|くない|かった|くて|そう|く|い|さ)/;

type JpVerbStemRole =
  | "base"
  | "godan_ru_base"
  | "godan_su_base"
  | "masu"
  | "masu_su"
  | "suru"
  | "suru_sa"
  | "a_stem"
  | "a_stem_su"
  | "e_stem"
  | "cond_e_stem"
  | "potential_e_stem"
  | "volitional_o_stem"
  | "te_unvoiced"
  | "te_voiced";

interface JpConjugatedStem {
  stem: string;
  kind: "verb" | "i_adj";
  role?: JpVerbStemRole;
  entry: WordDefinitionEntry;
}

function isValidJpVerbStemTail(role: JpVerbStemRole | undefined, tail: string): boolean {
  if (!role) return true;
  const isVoicedTeTa = /^(?:で|だ)/.test(tail);
  const isUnvoicedTeTa = /^(?:て|た(?!い|かった|くない|くなかった|くなくて|くて))/.test(tail);
  const isDesiderative = /^(?:たい|たかった|たくない|たくなかった|たくなくて|たくて)$/.test(tail);
  const isMasu = /^(?:ます|ました|ません|ましょう|ませんでした)$/.test(tail);
  const isNai = /^(?:ない|なかった|なくて|なければ)$/.test(tail);
  const isGodanPassive = /^れ(?!ば)/.test(tail);
  const isGodanCausative = /^せ/.test(tail);
  const isContractedCausativePassive = /^され/.test(tail);
  const isIchidanPassiveCausative = /^(?:られ|させ)/.test(tail);
  const isAuxVerbAdj =
    /^(?:にくい|にくく|にくくて|にくくない|にくくなくて|にくかった|にくかったです|にくくなかった|にくくなければ|にくければ|やすい|やすく|やすくて|やすくない|やすくなくて|やすかった|やすかったです|やすくなかった|やすくなければ|やすければ|すぎる|すぎた|すぎて|すぎます|すぎました|すぎません|すぎませんでした|すぎない|すぎなかった|すぎなくて|すぎなければ|すぎれば|すぎ)$/.test(
      tail
    );
  const isDictionaryOrCond = tail === "る" || tail === "れば";
  const isVolitional = tail === "よう";
  const isNagara = tail === "ながら";
  const isCondBa = tail === "ば";

  switch (role) {
    case "te_unvoiced":
      return isUnvoicedTeTa;
    case "te_voiced":
      return isVoicedTeTa;
    case "a_stem":
      return isNai || isGodanPassive || isGodanCausative || isContractedCausativePassive;
    case "a_stem_su":
      return isNai || isGodanPassive || isGodanCausative;
    case "suru_sa":
      return isGodanPassive || isGodanCausative;
    case "e_stem":
    case "potential_e_stem":
      return isCondBa || isDictionaryOrCond || isNai || isMasu || isUnvoicedTeTa;
    case "cond_e_stem":
      return isCondBa;
    case "godan_ru_base":
      return isDictionaryOrCond;
    case "godan_su_base":
      return tail === "す";
    case "volitional_o_stem":
      return tail === "う";
    case "masu":
      return isMasu || isDesiderative || isNagara || isAuxVerbAdj;
    case "masu_su":
      return isMasu || isDesiderative || isNagara || isUnvoicedTeTa || isAuxVerbAdj;
    case "suru":
      return (
        isMasu ||
        isDesiderative ||
        isNagara ||
        isUnvoicedTeTa ||
        isNai ||
        isVolitional ||
        isAuxVerbAdj
      );
    case "base":
      return (
        isMasu ||
        isDesiderative ||
        isNagara ||
        isUnvoicedTeTa ||
        isNai ||
        isVolitional ||
        isIchidanPassiveCausative ||
        isDictionaryOrCond ||
        isAuxVerbAdj
      );
  }
}

const JP_GODAN_IE_RU_KANA = new Set([
  "はしる",
  "はいる",
  "まいる",
  "へる",
  "すべる",
  "かぎる",
  "にぎる",
  "あせる",
  "しゃべる",
  "しげる",
  "まじる",
  "うらぎる",
  "くぎる",
  "さえぎる",
  "よぎる",
  "くつがえる",
  "よみがえる",
  "ひるがえる",
]);

const JP_GODAN_IE_RU_KANJI = new Set([
  "走る",
  "入る",
  "帰る",
  "切る",
  "知る",
  "参る",
  "減る",
  "滑る",
  "要る",
  "限る",
  "握る",
  "蹴る",
  "焦る",
  "照る",
  "練る",
  "喋る",
  "湿る",
  "茂る",
  "混じる",
  "交じる",
  "散る",
  "釣る",
  "裏切る",
  "区切る",
  "遮る",
  "過る",
  "嘲る",
  "覆る",
  "蘇る",
  "翻る",
]);

const JP_NON_I_ADJ_KANA = new Set([
  "きれい",
  "きらい",
  "ゆうめい",
  "ていねい",
  "しつれい",
  "におい",
  "おととい",
  "だいたい",
  "さいわい",
  "あいまい",
  "たいがい",
  "がいらい",
  "しょうらい",
  "おいわい",
  "おねがい",
  "おみまい",
  "てつだい",
  "おてつだい",
  "まちがい",
  "かんちがい",
  "しあい",
  "つきあい",
  "わらい",
  "このくらい",
  "そのくらい",
  "あのくらい",
  "どのくらい",
  "どれくらい",
]);

const JP_NON_VERB_TSU_KANA = new Set([
  "ひとつ",
  "ふたつ",
  "みっつ",
  "よっつ",
  "いつつ",
  "むっつ",
  "ななつ",
  "やっつ",
  "ここのつ",
  "いくつ",
  "あいさつ",
  "しんせつ",
  "たいせつ",
  "とくべつ",
  "しゅっぱつ",
  "せいかつ",
  "かいせつ",
  "きせつ",
  "しょうせつ",
  "びじゅつ",
  "ぎじゅつ",
  "けいさつ",
]);

const JP_COMPOUND_GODAN_SU_STEMS = new Set([
  "見渡",
  "見直",
  "見返",
  "見出",
  "出直",
  "手渡",
  "見逃",
  "見落",
  "見過",
  "見放",
  "見下",
  "見殺",
  "見通",
  "見回",
  "見隠",
  "引渡",
  "受渡",
  "売渡",
  "明渡",
  "差出",
  "飛出",
  "押出",
  "抜出",
  "折返",
  "引返",
  "押返",
  "言返",
  "切返",
  "書直",
  "作直",
  "言直",
  "聞直",
]);

function isJpSuruNounStem(stemBase: string): boolean {
  return (
    stemBase.length >= 2 &&
    !JP_COMPOUND_GODAN_SU_STEMS.has(stemBase) &&
    (/^[\u4E00-\u9FFF々]+$/.test(stemBase) || /^[\u30A0-\u30FFー]+$/.test(stemBase))
  );
}

function extractJpKanaConjugationStems(
  kanaWord: string,
  allowShortGlossary = false,
  options?: { forceGodanRu?: boolean; forceGodanSuShimasu?: boolean }
): Array<{ stem: string; kind: "verb" | "i_adj"; role?: JpVerbStemRole }> {
  const clean = kanaWord
    .trim()
    .replace(/[〜～]/g, "")
    .replace(/[（(][^）)]*[）)]/g, "")
    .trim();
  const minLen = allowShortGlossary ? 2 : 3;
  if (!clean || !JP_PURE_HIRAGANA_RE.test(clean) || clean.length < minLen) return [];
  // Interjections ending in う and irregular standalone くる/する must not generate bogus godan stems
  if (clean === "あのう" || clean === "くる" || clean === "する") return [];

  const out: Array<{ stem: string; kind: "verb" | "i_adj"; role?: JpVerbStemRole }> = [];
  const add = (stem: string, kind: "verb" | "i_adj", role?: JpVerbStemRole) => {
    if (stem.length >= 2) out.push({ stem, kind, role });
  };

  if (clean.endsWith("します") && clean.length >= 4) {
    const stemBase = clean.slice(0, -3);
    const isGodanSu = options?.forceGodanSuShimasu ?? stemBase.length <= 2;
    if (isGodanSu) {
      add(`${stemBase}し`, "verb", "masu_su");
      add(`${stemBase}さ`, "verb", "a_stem_su");
      add(`${stemBase}せ`, "verb", "cond_e_stem");
      add(stemBase, "verb", "godan_su_base");
      return out;
    }
    // Suru-verb stem (e.g. べんきょうします -> べんきょうし / べんきょうさ / べんきょうす)
    add(`${stemBase}し`, "verb", "suru");
    add(`${stemBase}さ`, "verb", "suru_sa");
    add(`${stemBase}す`, "verb", "godan_ru_base");
    return out;
  }
  if (clean.endsWith("ます") && clean.length >= 4 && JP_IE_COL_RE.test(clean.slice(0, -2))) {
    // Masu-form verb (e.g. ならべます -> ならべ, ふります -> ふり, あるきます -> あるき)
    // Guarded by JP_IE_COL_RE so dictionary-form godan -ます verbs (すます/だます/はげます) fall through to -す.
    const masuStem = clean.slice(0, -2);
    const last = masuStem.slice(-1);
    const masuRole: JpVerbStemRole = JP_E_COL_RE.test(masuStem)
      ? "base"
      : last === "し"
        ? "masu_su"
        : last === "い"
          ? "masu"
          : "base";
    add(masuStem, "verb", masuRole);
    const root = masuStem.slice(0, -1);
    if (root.length >= 1) {
      if (last === "り" || last === "ち" || last === "い") {
        add(`${root}っ`, "verb", "te_unvoiced");
      } else if (last === "き") {
        add(`${root}い`, "verb", "te_unvoiced");
      } else if (last === "ぎ") {
        add(`${root}い`, "verb", "te_voiced");
      } else if (last === "び" || last === "み" || last === "に") {
        add(`${root}ん`, "verb", "te_voiced");
      }
    }
    return out;
  }

  if (clean.endsWith("する") && clean.length >= 4) {
    const stemBase = clean.slice(0, -2);
    add(`${stemBase}し`, "verb", "suru");
    add(`${stemBase}さ`, "verb", "suru_sa");
    add(`${stemBase}す`, "verb", "godan_ru_base");
    return out;
  }

  if (clean.endsWith("しない") && clean.length >= 4) {
    add(clean.slice(0, -2), "verb", "suru");
    add(clean.slice(0, -1), "i_adj");
    return out;
  }

  if (clean.endsWith("る") && clean.length >= minLen) {
    const base = clean.slice(0, -1);
    const isGodanRu =
      Boolean(options?.forceGodanRu) || JP_GODAN_IE_RU_KANA.has(clean) || !JP_IE_COL_RE.test(base);
    const baseRole: JpVerbStemRole = isGodanRu ? "godan_ru_base" : "base";
    add(base, "verb", baseRole);
    // Godan -ru stems (e.g. ふる -> ふり / ふっ / ふら, なる -> なり / なっ / なら, わかる -> わかり / わかっ / わから)
    if (base.length >= 1 && (isGodanRu || clean === "おる")) {
      add(`${base}り`, "verb", "masu");
      add(`${base}っ`, "verb", "te_unvoiced");
      add(`${base}ら`, "verb", "a_stem");
    }
    return out;
  }

  const last = clean.slice(-1);
  const root = clean.slice(0, -1);
  if (root.length >= (allowShortGlossary ? 1 : 2)) {
    if (last === "く") {
      add(`${root}き`, "verb", "masu");
      add(`${root}い`, "verb", "te_unvoiced");
      add(`${root}か`, "verb", "a_stem");
      return out;
    }
    if (last === "ぐ") {
      add(`${root}ぎ`, "verb", "masu");
      add(`${root}い`, "verb", "te_voiced");
      add(`${root}が`, "verb", "a_stem");
      return out;
    }
    if (last === "す") {
      add(`${root}し`, "verb", "masu_su");
      add(`${root}さ`, "verb", "a_stem_su");
      return out;
    }
    if (last === "つ") {
      if (JP_NON_VERB_TSU_KANA.has(clean)) return out;
      add(`${root}ち`, "verb", "masu");
      add(`${root}っ`, "verb", "te_unvoiced");
      add(`${root}た`, "verb", "a_stem");
      return out;
    }
    if (last === "ぬ") {
      add(`${root}に`, "verb", "masu");
      add(`${root}ん`, "verb", "te_voiced");
      add(`${root}な`, "verb", "a_stem");
      return out;
    }
    if (last === "ぶ") {
      add(`${root}び`, "verb", "masu");
      add(`${root}ん`, "verb", "te_voiced");
      add(`${root}ば`, "verb", "a_stem");
      return out;
    }
    if (last === "む") {
      add(`${root}み`, "verb", "masu");
      add(`${root}ん`, "verb", "te_voiced");
      add(`${root}ま`, "verb", "a_stem");
      return out;
    }
    if (last === "う") {
      add(`${root}い`, "verb", "masu");
      add(`${root}っ`, "verb", "te_unvoiced");
      add(`${root}わ`, "verb", "a_stem");
      return out;
    }
    if (last === "い") {
      if (
        JP_NON_I_ADJ_KANA.has(clean) ||
        /(?:くらい|ぐらい|なさい|ください|みたい)$/.test(clean)
      ) {
        return out;
      }
      add(root, "i_adj");
      return out;
    }
  }

  return out;
}

const SHARED_JP_COMPOUND_WORDS: ReadonlyArray<{
  word: string;
  reading: string;
  meaning: string;
  meaningPt: string;
}> = [
  { word: "落ち着く", reading: "おちつく", meaning: "to calm down, settle", meaningPt: "acalmar-se, ficar tranquilo" },
  { word: "見上げる", reading: "みあげる", meaning: "to look up at", meaningPt: "olhar para cima" },
  { word: "見下ろす", reading: "みおろす", meaning: "to look down at", meaningPt: "olhar para baixo" },
  { word: "見つける", reading: "みつける", meaning: "to find", meaningPt: "encontrar" },
  { word: "見つかる", reading: "みつかる", meaning: "to be found", meaningPt: "ser encontrado" },
  { word: "見つめる", reading: "みつめる", meaning: "to stare at, gaze at", meaningPt: "fitar, olhar fixamente" },
  { word: "見送る", reading: "みおくる", meaning: "to see someone off", meaningPt: "despedir-se, acompanhar até a saída" },
  { word: "見直す", reading: "みなおす", meaning: "to review, look again", meaningPt: "revisar, rever" },
  { word: "思い出す", reading: "おもいだす", meaning: "to remember, recall", meaningPt: "lembrar-se, recordar" },
  { word: "思い出", reading: "おもいで", meaning: "memory, recollection", meaningPt: "lembrança, memória" },
  { word: "思い込む", reading: "おもいこむ", meaning: "to assume, be convinced", meaningPt: "presumir, convencer-se" },
  { word: "引っ越す", reading: "ひっこす", meaning: "to move house", meaningPt: "mudar de casa" },
  { word: "飛び出す", reading: "とびだす", meaning: "to jump out, rush out", meaningPt: "sair correndo, pular para fora" },
  { word: "取り出す", reading: "とりだす", meaning: "to take out, pull out", meaningPt: "tirar de dentro, retirar" },
  { word: "取り替える", reading: "とりかえる", meaning: "to replace, exchange", meaningPt: "trocar, substituir" },
  { word: "振り向く", reading: "ふりむく", meaning: "to turn around, look back", meaningPt: "virar-se, olhar para trás" },
  { word: "振り返る", reading: "ふりかえる", meaning: "to look back, reflect on", meaningPt: "olhar para trás, refletir" },
  { word: "立ち上がる", reading: "たちあがる", meaning: "to stand up", meaningPt: "levantar-se" },
  { word: "持ち帰る", reading: "もちかえる", meaning: "to take home, carry back", meaningPt: "levar para casa" },
  { word: "差し出す", reading: "さしだす", meaning: "to hold out, submit", meaningPt: "estender, entregar" },
  { word: "引き出す", reading: "ひきだす", meaning: "to pull out, withdraw", meaningPt: "puxar para fora, sacar" },
  { word: "引き受ける", reading: "ひきうける", meaning: "to take on, accept", meaningPt: "assumir, aceitar" },
  { word: "気づく", reading: "きづく", meaning: "to notice, realize", meaningPt: "perceber, notar" },
  { word: "気をつける", reading: "きをつける", meaning: "to be careful, pay attention", meaningPt: "tomar cuidado, prestar atenção" },
  { word: "受け取る", reading: "うけとる", meaning: "to receive, accept", meaningPt: "receber, aceitar" },
  { word: "受け入れる", reading: "うけいれる", meaning: "to accept, welcome", meaningPt: "aceitar, acolher" },
  { word: "申し込む", reading: "もうしこむ", meaning: "to apply for, sign up", meaningPt: "inscrever-se, solicitar" },
  { word: "片付ける", reading: "かたづける", meaning: "to tidy up, put away", meaningPt: "arrumar, guardar" },
  { word: "通り過ぎる", reading: "とおりすぎる", meaning: "to pass by, go past", meaningPt: "passar direto, atravessar" },
  { word: "通り抜ける", reading: "とおりぬける", meaning: "to pass through", meaningPt: "atravessar, passar por dentro" },
  { word: "話しかける", reading: "はなしかける", meaning: "to speak to, start a conversation", meaningPt: "puxar assunto, falar com" },
  { word: "出かける", reading: "でかける", meaning: "to go out, leave home", meaningPt: "sair de casa" },
  { word: "手伝う", reading: "てつだう", meaning: "to help, assist", meaningPt: "ajudar" },
  { word: "絵はがき", reading: "えはがき", meaning: "picture postcard", meaningPt: "cartão-postal ilustrado" },
  { word: "書き直す", reading: "かきなおす", meaning: "to rewrite", meaningPt: "reescrever" },
  { word: "読み終わる", reading: "よみおわる", meaning: "to finish reading", meaningPt: "terminar de ler" },
  { word: "食べ終わる", reading: "たべおわる", meaning: "to finish eating", meaningPt: "terminar de comer" },
  { word: "降り出す", reading: "ふりだす", meaning: "to start raining or snowing", meaningPt: "começar a chover ou nevar" },
  { word: "歩き出す", reading: "あるきだす", meaning: "to start walking", meaningPt: "começar a andar" },
  { word: "走り出す", reading: "はしりだす", meaning: "to start running", meaningPt: "começar a correr" },
  { word: "笑い出す", reading: "わらいだす", meaning: "to burst out laughing", meaningPt: "começar a rir" },
  { word: "泣き出す", reading: "なきだす", meaning: "to burst into tears", meaningPt: "começar a chorar" },
  { word: "組み立てる", reading: "くみたてる", meaning: "to assemble, put together", meaningPt: "montar" },
  { word: "切り替える", reading: "きりかえる", meaning: "to switch, change over", meaningPt: "trocar, alternar" },
  { word: "追い越す", reading: "おいこす", meaning: "to overtake, pass", meaningPt: "ultrapassar" },
];

const JP_HAS_KANJI_RE = /[\u4e00-\u9faf\u3005]/;
// Compound kanji-kana-kanji base stem (requires a single non-particle ren'youkei/sokuon connector)
const JP_COMPOUND_SPAN_RE =
  /[\u4e00-\u9faf\u3005]+[いきぎしじちぢひびぴみりえけげせぜねべぺめれっ][\u4e00-\u9faf\u3005]+/g;
const JP_COMPOUND_COUNTER_PREFIX_RE =
  /^[一二三四五六七八九十百千万〇]+[枚回本匹個冊台人日年分時度羽軒杯皿着足件](?=[\u4e00-\u9faf\u3005])/;
const JP_COMPOUND_TE_AUX_SRC =
  "(?:くれ(?:ました|た|て|ます)|き(?:ました|た|て|ます)|いき(?:ました|ます)|い(?:った|く|ました|ます|た|る|ません|ない)|しま(?:いました|った|う|って)|おき(?:ました|ます)|お(?:いた|いて|く)|み(?:ました|た|る|て)|も)?";
const JP_COMPOUND_DE_AUX_SRC =
  "(?:き(?:ました|た|て|ます)|いき(?:ました|ます)|い(?:った|く|ました|ます|た|る|ません|ない)|しま(?:いました|った|う|って)|も)?";
const JP_COMPOUND_PASSIVE_CAUS_SRC =
  "(?:られ(?:ている|ていた|ています|ました|た|て|る|ない)|れ(?:てしま(?:いました|った|う|って)|てい(?:ました|ます|た|る)|ました|た|て|る|ない)|させ(?:ました|た|て|る|ない))";
const JP_COMPOUND_TAIL_RE = new RegExp(
  `^(?:` +
    `なくなりました|なくなったり|なくなった|なくなって|なくなる|なく` +
    `|さま` +
    `|が(?:って${JP_COMPOUND_TE_AUX_SRC}|った(?:ら|り)?|りました|ります|りません|りましょう|り|る|れ(?:ば|る|た|ない)?|ら(?:ない|なかった|なく|ず|れ|せ))` +
    `|っ(?:て${JP_COMPOUND_TE_AUX_SRC}|た(?:ら|り)?)` +
    `|ん(?:で${JP_COMPOUND_DE_AUX_SRC}|だ(?:ら|り)?)` +
    `|い(?:て${JP_COMPOUND_TE_AUX_SRC}|た(?:ら|り)?)` +
    `|[ごたわとまばな]し(?:て${JP_COMPOUND_TE_AUX_SRC}|た(?:ら|り)?|ませんでした|ました|ません|ましょう|ます)?` +
    `|[まらわさかたなばは](?:${JP_COMPOUND_PASSIVE_CAUS_SRC}|せ(?:ました|た|て|る|ない)|ない|なかった|なく|なくて|なければ|ず|ぬ)` +
    `|[まわからとごたなばは](?:りました|ります|りません|りましょう|り|る|す|れ(?:ば|る|た|ない)?)` +
    `|て(?:て${JP_COMPOUND_TE_AUX_SRC}|${JP_COMPOUND_PASSIVE_CAUS_SRC}|ませんでした|ました|ません|ましょう|ます|なかった|ない|なく|なくて|なければ|たかった|たい|たく|たら|たり|れば|ながら|よう|た|る|ば)` +
    `|[いきぎしじちぢひびぴみりえけげせぜねべぺめれ](?:て${JP_COMPOUND_TE_AUX_SRC}|${JP_COMPOUND_PASSIVE_CAUS_SRC}|ませんでした|ました|ません|ましょう|ます|なかった|ない|なく|なくて|なければ|たかった|たい|たく|たら|たり|れば|ながら|よう|て|た|る|ば)?` +
    `|[おこごとのぼろそ]う` +
    `|くなかった|かったです|くなくて|ければ|くない|かった|くて` +
    `|[うくぐすつぬぶむるい]` +
  `)`
);
const JP_ICHIDAN_DIRECT_TAIL_RE = new RegExp(
  `^(?:` +
    `て${JP_COMPOUND_TE_AUX_SRC}` +
    `|${JP_COMPOUND_PASSIVE_CAUS_SRC}` +
    `|ませんでした|ました|ません|ましょう|ます` +
    `|なかった|ない|なく|なくて|なければ` +
    `|たかった|たい|たく` +
    `|た(?:ら|り)?|れば|ながら|よう|る` +
  `)`
);

// Common irregular French glossary verbs (also matched with prefixes like com-, re-, de-, sou-, pro-)
const FR_IRREGULAR_VERB_FORMS: Record<string, readonly string[]> = {
  aller: ["vais", "vas", "va", "allons", "allez", "vont", "allait", "allaient", "allé", "allée", "allés", "allées", "ira", "irai"],
  etre: ["suis", "es", "est", "sommes", "êtes", "sont", "étais", "était", "étions", "étaient", "été", "sera", "serait", "soit"],
  avoir: ["ai", "as", "a", "avons", "avez", "ont", "avais", "avait", "avions", "avaient", "eu", "aura", "aurait", "ait"],
  faire: ["fais", "fait", "faisons", "faites", "font", "faisait", "faisaient", "faite", "faits", "fera", "ferait", "fasse"],
  prendre: ["prends", "prend", "prenons", "prenez", "prennent", "prenait", "prenaient", "pris", "prise", "prises", "prendra"],
  venir: ["viens", "vient", "venons", "venez", "viennent", "venait", "venaient", "venu", "venue", "venus", "venues", "viendra"],
  tenir: ["tiens", "tient", "tenons", "tenez", "tiennent", "tenait", "tenaient", "tenu", "tenue", "tenus", "tiendra"],
  voir: ["vois", "voit", "voyons", "voyez", "voient", "voyait", "voyaient", "vu", "vue", "vus", "vues", "verra"],
  mettre: ["mets", "met", "mettons", "mettez", "mettent", "mettait", "mettaient", "mis", "mise", "mises", "mettra"],
  dire: ["dis", "dit", "disons", "dites", "disent", "disait", "disaient", "dite", "dits", "dira"],
  savoir: ["sais", "sait", "savons", "savez", "savent", "savait", "savaient", "su", "saura", "sache"],
  pouvoir: ["peux", "peut", "pouvons", "pouvez", "peuvent", "pouvait", "pouvaient", "pu", "pourra", "pourrait", "puisse"],
  vouloir: ["veux", "veut", "voulons", "voulez", "veulent", "voulait", "voulaient", "voulu", "voudra", "voudrait"],
  devoir: ["dois", "doit", "devons", "devez", "doivent", "devait", "devaient", "dû", "due", "dus", "devra", "devrait"],
  ouvrir: ["ouvre", "ouvres", "ouvrons", "ouvrez", "ouvrent", "ouvrait", "ouvert", "ouverte", "ouverts", "ouvertes"],
  couvrir: ["couvre", "couvres", "couvrons", "couvrez", "couvrent", "couvrait", "couvert", "couverte", "couverts"],
  partir: ["pars", "part", "partons", "partez", "partent", "partait", "parti", "partie", "partis", "parties"],
  sortir: ["sors", "sort", "sortons", "sortez", "sortent", "sortait", "sorti", "sortie", "sortis", "sorties"],
  dormir: ["dors", "dort", "dormons", "dormez", "dorment", "dormait", "dormi"],
  boire: ["bois", "boit", "buvons", "buvez", "boivent", "buvait", "bu", "bue", "bus"],
  lire: ["lis", "lit", "lisons", "lisez", "lisent", "lisait", "lu", "lue", "lus"],
  ecrire: ["écris", "écrit", "écrivons", "écrivez", "écrivent", "écrivait", "écrite", "écrits"],
  suivre: ["suis", "suit", "suivons", "suivez", "suivent", "suivait", "suivi", "suivie", "suivis"],
  vivre: ["vis", "vit", "vivons", "vivez", "vivent", "vivait", "vécu", "vécue"],
  connaitre: ["connais", "connaît", "connaissons", "connaissez", "connaissent", "connaissait", "connu", "connue", "connus"],
  croire: ["crois", "croit", "croyons", "croyez", "croient", "croyait", "cru", "crue"],
  courir: ["cours", "court", "courons", "courez", "courent", "courait", "couru"],
  recevoir: ["reçois", "reçoit", "recevons", "recevez", "reçoivent", "recevait", "reçu", "reçue", "reçus"],
  cevoir: ["çois", "çoit", "cevons", "cevez", "çoivent", "cevait", "cevaient", "çu", "çue", "çus", "çues", "cevra", "cevrait"],
  asseoir: ["assieds", "assied", "asseyons", "asseyez", "asseyent", "assis", "assise", "assis"],
  soudre: ["sous", "sout", "solvons", "solvez", "solvent", "solvait", "solvaient", "soute", "soutes", "soudra"],
  uire: ["uis", "uit", "uisons", "uisez", "uisent", "uisais", "uisait", "uisions", "uisiez", "uisaient", "uisant", "ui", "uite", "uits", "uites", "uira", "uirait"],
};

const FR_IRREGULAR_BASES_DESC = Object.entries(FR_IRREGULAR_VERB_FORMS).sort(
  (a, b) => b[0].length - a[0].length
);

function stripFrAccents(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function expandFrIrregularForms(infinitiveRaw: string): string[] {
  const clean = normalizeFrMatchKey(infinitiveRaw).replace(/^(?:se\s+|s')/i, "");
  if (!clean || clean.includes(" ")) return [];
  const ascii = stripFrAccents(clean);
  if (Object.hasOwn(FR_IRREGULAR_VERB_FORMS, ascii)) {
    return [...FR_IRREGULAR_VERB_FORMS[ascii]];
  }
  for (const [base, forms] of FR_IRREGULAR_BASES_DESC) {
    if (
      base === "voir" &&
      (ascii.endsWith("mouvoir") || ascii.endsWith("pleuvoir"))
    ) {
      continue;
    }
    if (ascii.endsWith(base) && ascii.length > base.length) {
      const prefix = clean.slice(0, clean.length - base.length);
      if (/^[a-zà-öø-ÿ]{1,8}$/i.test(prefix)) {
        return forms.map((f) => `${prefix}${f}`);
      }
    }
  }
  return [];
}

// Godan verbs whose e-column stem collides with a distinct common transitive/intransitive ichidan
// partner verb (e.g. 込む/込める, 立つ/立てる, 着く/着ける, 進む/進める, 休む/休める, 脱ぐ/脱げる).
// Register cond_e_stem (〜ば) instead of potential_e_stem so unseeded ichidan forms are never hijacked.
const JP_GODAN_POTENTIAL_ICHIDAN_COLLISIONS = new Set([
  "込む",
  "混む",
  "立つ",
  "建つ",
  "育つ",
  "着く",
  "付く",
  "向く",
  "届く",
  "続く",
  "焼く",
  "抜く",
  "解く",
  "砕く",
  "欠く",
  "裂く",
  "剥く",
  "進む",
  "休む",
  "痛む",
  "沈む",
  "縮む",
  "緩む",
  "温む",
  "歪む",
  "挟む",
  "畳む",
  "絡む",
  "潜む",
  "止む",
  "脱ぐ",
  "知る",
  "並ぶ",
  "浮かぶ",
  "切る",
  "割る",
  "折る",
  "売る",
  "取る",
  "釣る",
  "伏す",
]);

/**
 * Derive conjugated stems for kanji-containing Japanese verbs and i-adjectives
 * (e.g. 落ち着く -> 落ち着き/落ち着い/落ち着か, 落とす -> 落とし/落とさ, 思う -> 思い/思っ/思わ, 開ける -> 開け).
 */
function extractJpKanjiConjugationStems(
  word: string
): Array<{ stem: string; kind: "verb" | "i_adj"; role?: JpVerbStemRole }> {
  const clean = word
    .trim()
    .replace(/[〜～]/g, "")
    .replace(/[（(][^）)]*[）)]/g, "")
    .trim();
  if (!clean || !JP_HAS_KANJI_RE.test(clean) || clean.length < 2) return [];

  const out: Array<{ stem: string; kind: "verb" | "i_adj"; role?: JpVerbStemRole }> = [];
  const add = (stem: string, kind: "verb" | "i_adj", role?: JpVerbStemRole) => {
    if (stem.length >= 1) out.push({ stem, kind, role });
  };
  const eStemRole: JpVerbStemRole = JP_GODAN_POTENTIAL_ICHIDAN_COLLISIONS.has(clean)
    ? "cond_e_stem"
    : "potential_e_stem";

  if (clean.endsWith("します") && clean.length >= 4) {
    const stemBase = clean.slice(0, -3);
    if (isJpSuruNounStem(stemBase)) {
      add(`${stemBase}し`, "verb", "suru");
      add(`${stemBase}さ`, "verb", "suru_sa");
      add(`${stemBase}す`, "verb", "godan_ru_base");
    } else {
      add(`${stemBase}し`, "verb", "masu_su");
      add(`${stemBase}さ`, "verb", "a_stem_su");
      add(`${stemBase}せ`, "verb", eStemRole);
      add(`${stemBase}そ`, "verb", "volitional_o_stem");
      add(stemBase, "verb", "godan_su_base");
    }
    return out;
  }
  if (clean.endsWith("ます") && clean.length >= 3) {
    const masuStem = clean.slice(0, -2);
    const last = masuStem.slice(-1);
    if (JP_IE_COL_RE.test(masuStem) || JP_ICHIDAN_OR_KURU_KANJI_RE.test(last)) {
      const masuRole: JpVerbStemRole = JP_E_COL_RE.test(masuStem)
        ? "base"
        : last === "し"
          ? "masu_su"
          : last === "い"
            ? "masu"
            : "base";
      add(masuStem, "verb", masuRole);
      const root = masuStem.slice(0, -1);
      if (root.length >= 1) {
        if (last === "り" || last === "ち" || last === "い") add(`${root}っ`, "verb", "te_unvoiced");
        else if (last === "き") {
          add(`${root}い`, "verb", "te_unvoiced");
          if (clean === "行きます" || clean.endsWith("行きます")) {
            add(`${root}っ`, "verb", "te_unvoiced");
          }
        } else if (last === "ぎ") {
          add(`${root}い`, "verb", "te_voiced");
        } else if (last === "び" || last === "み" || last === "に") {
          add(`${root}ん`, "verb", "te_voiced");
        }
      }
      return out;
    }
  }
  if (clean.endsWith("する") && clean.length >= 3) {
    const stemBase = clean.slice(0, -2);
    add(`${stemBase}し`, "verb", "suru");
    add(`${stemBase}さ`, "verb", "suru_sa");
    add(`${stemBase}す`, "verb", "godan_ru_base");
    return out;
  }
  if (clean.endsWith("しない") && clean.length >= 4) {
    add(clean.slice(0, -2), "verb", "suru");
    add(clean.slice(0, -1), "i_adj");
    return out;
  }
  if (clean.endsWith("る") && clean.length >= 2) {
    const base = clean.slice(0, -1);
    const baseLast = base.slice(-1);
    const isKanjiEndingBase = JP_SINGLE_KANJI_RE.test(baseLast);
    const isGodanRuBase =
      JP_GODAN_IE_RU_KANJI.has(clean) ||
      (isKanjiEndingBase && !JP_ICHIDAN_OR_KURU_KANJI_RE.test(baseLast)) ||
      (/^[\u3041-\u3096]$/.test(baseLast) && !JP_IE_COL_RE.test(base));
    const baseRole: JpVerbStemRole = isGodanRuBase ? "godan_ru_base" : "base";
    add(base, "verb", baseRole);
    if (isGodanRuBase) {
      add(`${base}り`, "verb", "masu");
      add(`${base}っ`, "verb", "te_unvoiced");
      add(`${base}ら`, "verb", "a_stem");
      add(`${base}ろ`, "verb", "volitional_o_stem");
      if (clean.length >= 3 && !isKanjiEndingBase) {
        add(`${base}れ`, "verb", "e_stem");
      } else {
        add(`${base}れ`, "verb", eStemRole);
      }
    }
    return out;
  }

  const last = clean.slice(-1);
  const root = clean.slice(0, -1);
  if (root.length >= 1 && JP_HAS_KANJI_RE.test(root)) {
    if (last === "く") {
      add(`${root}き`, "verb", "masu");
      add(`${root}い`, "verb", "te_unvoiced");
      add(`${root}か`, "verb", "a_stem");
      add(`${root}け`, "verb", eStemRole);
      add(`${root}こ`, "verb", "volitional_o_stem");
      if (clean === "行く" || clean.endsWith("行く")) {
        add(`${root}っ`, "verb", "te_unvoiced");
      }
    } else if (last === "ぐ") {
      add(`${root}ぎ`, "verb", "masu");
      add(`${root}い`, "verb", "te_voiced");
      add(`${root}が`, "verb", "a_stem");
      add(`${root}げ`, "verb", eStemRole);
      add(`${root}ご`, "verb", "volitional_o_stem");
    } else if (last === "す") {
      add(`${root}し`, "verb", "masu_su");
      add(`${root}さ`, "verb", "a_stem_su");
      add(`${root}そ`, "verb", "volitional_o_stem");
      if (clean.length >= 3) {
        add(`${root}せ`, "verb", "e_stem");
      } else {
        add(`${root}せ`, "verb", eStemRole);
      }
    } else if (last === "つ") {
      add(`${root}ち`, "verb", "masu");
      add(`${root}っ`, "verb", "te_unvoiced");
      add(`${root}た`, "verb", "a_stem");
      add(`${root}て`, "verb", eStemRole);
      add(`${root}と`, "verb", "volitional_o_stem");
    } else if (last === "ぬ") {
      add(`${root}に`, "verb", "masu");
      add(`${root}ん`, "verb", "te_voiced");
      add(`${root}な`, "verb", "a_stem");
      add(`${root}ね`, "verb", eStemRole);
      add(`${root}の`, "verb", "volitional_o_stem");
    } else if (last === "ぶ") {
      add(`${root}び`, "verb", "masu");
      add(`${root}ん`, "verb", "te_voiced");
      add(`${root}ば`, "verb", "a_stem");
      add(`${root}べ`, "verb", eStemRole);
      add(`${root}ぼ`, "verb", "volitional_o_stem");
    } else if (last === "む") {
      add(`${root}み`, "verb", "masu");
      add(`${root}ん`, "verb", "te_voiced");
      add(`${root}ま`, "verb", "a_stem");
      add(`${root}め`, "verb", eStemRole);
      add(`${root}も`, "verb", "volitional_o_stem");
    } else if (last === "う") {
      add(`${root}い`, "verb", "masu");
      add(`${root}っ`, "verb", "te_unvoiced");
      add(`${root}わ`, "verb", "a_stem");
      add(`${root}お`, "verb", "volitional_o_stem");
      if (clean.length >= 3) {
        add(`${root}え`, "verb", "e_stem");
      } else {
        add(`${root}え`, "verb", eStemRole);
      }
    } else if (last === "い") {
      add(root, "i_adj");
    }
  }

  return out;
}

export interface ReadingWordLookup {
  exactMap: Map<string, WordDefinitionEntry>;
  /** All reading variants indexed per exact key (glossary first, deduped by reading) */
  exactVariants?: Map<string, WordDefinitionEntry[]>;
  /** Sorted longest-first entries for inline highlighting/matching */
  inlineMatchers: Array<{
    pattern: string;
    entry: WordDefinitionEntry;
    isVerbForm?: boolean;
    startsWithCliticArticle?: boolean;
    strippedFromArticle?: boolean;
  }>;
  /** French verb stem matchers (e.g. guetter -> guett*) for inflected glossary verbs */
  frVerbStems: Array<{ stem: string; group: "er" | "ir" | "re"; entry: WordDefinitionEntry }>;
  /** Japanese kana verb/i-adjective stem matchers indexed by first char */
  jpConjugatedByFirstChar: Map<string, JpConjugatedStem[]>;
  /** Japanese kanji verb/i-adjective stem matchers indexed by first char */
  jpKanjiConjugatedByFirstChar: Map<string, JpConjugatedStem[]>;
}

const JP_AMBIGUOUS_NON_GLOSSARY_KANA_STEMS = new Set([
  "われ", // 割れる collides with passive 〜われている / 〜われました
  "しか", // しかる collides with 〜しかない and -shii past 〜しかった
  "ついてい", // ついています ("to be lucky") collides with ため息をついていました / 気がついていました
  "なれ", // 慣れる collides with potential なれる/なれなかった of なる
  "つかっ", // 使う collides with 浸かる (つかった)
]);

const JP_EXCLUDED_NON_GLOSSARY_INLINE_KANA = new Set([
  "あのう", // Interjection "um" collides with あの + う〜 (e.g. あのうなぎ)
  "ついています", // Idiomatic "to be lucky" collides with 〜ついています verbs
]);

/**
 * Build a fast chapter word lookup from the chapter's curated glossary (highest priority)
 * plus matching language vocabulary from the bundled curriculum.
 */
/**
 * Splits combined kanji-variant curriculum headwords (e.g. `暖かい・温かい`, `治る／直る`,
 * `測る・量る`, `降ろす・下ろす`, `夫／主人`) into individual `(word, reading)` pairs
 * while leaving katakana names (`キャプテン・クック`) and paired-antonym cards untouched.
 */
export function expandJpKanjiVariantHeadwords(
  cleanWord: string,
  cleanReading?: string
): Array<{ word: string; reading?: string }> {
  const optPrefixMatch = cleanWord.match(/^\[([おご])\]([\u4e00-\u9faf\u3005\u3041-\u3096]+)$/);
  if (optPrefixMatch && JP_HAS_KANJI_RE.test(optPrefixMatch[2])) {
    const [, prefix, base] = optPrefixMatch;
    const rawReading = cleanReading?.trim() ?? "";
    let bareReading = rawReading;
    if (rawReading.startsWith(`[${prefix}]`)) {
      bareReading = rawReading.slice(prefix.length + 2).trim();
    } else if (rawReading.startsWith(prefix) && rawReading.length > prefix.length) {
      bareReading = rawReading.slice(prefix.length).trim();
    }
    return [
      { word: `${prefix}${base}`, reading: bareReading ? `${prefix}${bareReading}` : undefined },
      { word: base, reading: bareReading || undefined },
    ];
  }
  if (!/[・／、]/.test(cleanWord)) return [];
  const wordParts = cleanWord
    .split(/[・／、]/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (wordParts.length < 2 || !wordParts.every((p) => JP_HAS_KANJI_RE.test(p))) {
    return [];
  }
  const reading = cleanReading?.trim() ?? "";
  if (!reading || !/[・／/、]/.test(reading)) {
    return wordParts.map((word) => ({ word, reading: reading || undefined }));
  }
  if (cleanWord.includes("／") && !cleanWord.includes("・") && reading.includes("／")) {
    const readingParts = reading
      .split("／")
      .map((s) => s.trim())
      .filter(Boolean);
    if (readingParts.length === wordParts.length) {
      return wordParts.map((word, idx) => ({ word, reading: readingParts[idx] }));
    }
  }
  return [];
}

export function buildReadingWordLookup(opts: {
  language: Language;
  glossary: ReadonlyArray<ReadingGlossaryEntry>;
  allItems: ReadonlyArray<StudyItem>;
  ptGlossaryMeanings?: ReadonlyArray<string>;
  uiLocale?: UiLocale;
}): ReadingWordLookup {
  const { language, glossary, allItems, ptGlossaryMeanings, uiLocale } = opts;
  const exactMap = new Map<string, WordDefinitionEntry>();
  const exactVariants = new Map<string, WordDefinitionEntry[]>();
  const inlineMatchers: Array<{
    pattern: string;
    entry: WordDefinitionEntry;
    isVerbForm?: boolean;
    startsWithCliticArticle?: boolean;
    strippedFromArticle?: boolean;
  }> = [];
  const frVerbStems: Array<{ stem: string; group: "er" | "ir" | "re"; entry: WordDefinitionEntry }> = [];
  const jpConjugatedByFirstChar = new Map<string, JpConjugatedStem[]>();
  const jpKanjiConjugatedByFirstChar = new Map<string, JpConjugatedStem[]>();
  const seenPatterns = new Set<string>();
  const seenJpStems = new Set<string>();
  const seenJpKanjiStems = new Set<string>();

  const registerExact = (key: string, entry: WordDefinitionEntry, overwrite = false) => {
    if (!key) return;
    if (overwrite || !exactMap.has(key)) {
      exactMap.set(key, entry);
    }
    const list = exactVariants.get(key);
    const readingKey = normalizeKanaForCompare(entry.reading ?? "");
    if (!list) {
      exactVariants.set(key, [entry]);
      return;
    }
    const existingIdx = list.findIndex(
      (existing) => normalizeKanaForCompare(existing.reading ?? "") === readingKey
    );
    if (existingIdx >= 0) {
      if (overwrite) {
        list.splice(existingIdx, 1);
        list.unshift(entry);
      }
      return;
    }
    if (overwrite) {
      list.unshift(entry);
    } else {
      list.push(entry);
    }
  };

  const registerInline = (
    pattern: string,
    entry: WordDefinitionEntry,
    isVerbForm = false,
    opts?: { startsWithCliticArticle?: boolean; strippedFromArticle?: boolean }
  ) => {
    const clean = pattern.trim();
    if (!clean) return;
    const dedupeKey =
      language === "FR" ? `${normalizeFrMatchKey(clean)}:${isVerbForm ? "v" : "n"}` : clean;
    if (seenPatterns.has(dedupeKey)) return;
    seenPatterns.add(dedupeKey);
    inlineMatchers.push({
      pattern: clean,
      entry,
      ...(isVerbForm ? { isVerbForm: true } : {}),
      ...(opts?.startsWithCliticArticle ? { startsWithCliticArticle: true } : {}),
      ...(opts?.strippedFromArticle ? { strippedFromArticle: true } : {}),
    });
  };

  const stemAmbiguityGroup = (role: JpVerbStemRole | undefined): string => {
    if (role === "base" || role === "masu" || role === "masu_su" || role === "suru") {
      return "renyou";
    }
    if (role === "a_stem" || role === "a_stem_su" || role === "suru_sa") {
      return "a_stem";
    }
    if (role === "e_stem" || role === "cond_e_stem" || role === "potential_e_stem") {
      return "e_stem";
    }
    return role ?? "";
  };

  const getKanjiKanaStemOptions = (
    kanjiWord: string
  ): { forceGodanRu?: boolean; forceGodanSuShimasu?: boolean } => {
    const clean = kanjiWord
      .trim()
      .replace(/[〜～]/g, "")
      .replace(/[（(][^）)]*[）)]/g, "")
      .trim();
    const forceGodanRu =
      clean.endsWith("る") &&
      (JP_GODAN_IE_RU_KANJI.has(clean) ||
        (clean.length >= 2 &&
          JP_SINGLE_KANJI_RE.test(clean.slice(-2, -1)) &&
          !JP_ICHIDAN_OR_KURU_KANJI_RE.test(clean.slice(-2, -1))));
    const forceGodanSuShimasu =
      clean.endsWith("します") && clean.length >= 4 && !isJpSuruNounStem(clean.slice(0, -3));
    return {
      ...(forceGodanRu ? { forceGodanRu: true } : {}),
      ...(forceGodanSuShimasu ? { forceGodanSuShimasu: true } : {}),
    };
  };

  const registerJpKanaStems = (
    kanaWord: string | undefined,
    entry: WordDefinitionEntry,
    skipKeys?: ReadonlySet<string>,
    allowShortGlossary = false,
    stemOpts?: { forceGodanRu?: boolean; forceGodanSuShimasu?: boolean }
  ) => {
    if (!kanaWord) return;
    for (const s of extractJpKanaConjugationStems(kanaWord, allowShortGlossary, stemOpts)) {
      if (!entry.fromGlossary && JP_AMBIGUOUS_NON_GLOSSARY_KANA_STEMS.has(s.stem)) continue;
      const ambigKey = `${s.kind}:${stemAmbiguityGroup(s.role)}:${s.stem}`;
      if (!entry.fromGlossary && skipKeys?.has(ambigKey)) continue;
      const key = `${s.kind}:${s.role ?? ""}:${s.stem}`;
      if (seenJpStems.has(key)) continue;
      seenJpStems.add(key);
      const first = s.stem[0];
      const bucket = jpConjugatedByFirstChar.get(first);
      if (bucket) {
        bucket.push({ ...s, entry });
      } else {
        jpConjugatedByFirstChar.set(first, [{ ...s, entry }]);
      }
    }
  };

  const registerJpKanjiStems = (
    kanjiWord: string | undefined,
    entry: WordDefinitionEntry
  ): boolean => {
    if (!kanjiWord) return false;
    const stems = extractJpKanjiConjugationStems(kanjiWord);
    if (stems.length === 0) return false;
    const readingKey = normalizeKanaForCompare(entry.reading ?? "");
    for (const s of stems) {
      const key = `${s.kind}:${s.role ?? ""}:${s.stem}:${readingKey}`;
      if (seenJpKanjiStems.has(key)) continue;
      seenJpKanjiStems.add(key);
      const first = s.stem[0];
      const bucket = jpKanjiConjugatedByFirstChar.get(first);
      if (bucket) {
        bucket.push({ ...s, entry });
      } else {
        jpKanjiConjugatedByFirstChar.set(first, [{ ...s, entry }]);
      }
    }
    return true;
  };

  const FR_AL_PLURAL_S = new Set(["bal", "festival", "carnaval", "récital", "chacal", "final"]);
  const pluralizeFrWord = (word: string): string | null => {
    const lower = normalizeFrMatchKey(word);
    if (!lower || lower.length < 3 || /[sxz]$/.test(lower)) return null;
    if (/(?:eau|eu|au)$/.test(lower)) return `${word}x`;
    if (lower.endsWith("al") && lower.length >= 5 && !FR_AL_PLURAL_S.has(lower)) {
      return `${word.slice(0, -2)}aux`;
    }
    return `${word}s`;
  };

  const isPtDirectGloss = uiLocale === "pt" && !ptGlossaryMeanings;
  const ptNonVerbRWords = new Set([
    "ar",
    "bar",
    "lar",
    "mar",
    "par",
    "por",
    "lugar",
    "solar",
    "lunar",
    "polar",
    "militar",
    "escolar",
    "popular",
    "regular",
    "singular",
    "peculiar",
    "familiar",
    "particular",
    "similar",
    "circular",
    "celular",
    "melhor",
    "maior",
    "menor",
    "pior",
    "interior",
    "exterior",
    "superior",
    "inferior",
    "anterior",
    "posterior",
    "mulher",
    "prazer",
    "lazer",
    "cor",
    "flor",
    "dor",
    "amor",
    "calor",
    "valor",
    "sabor",
    "odor",
    "humor",
    "rumor",
    "temor",
    "terror",
    "horror",
    "favor",
    "fator",
    "setor",
    "motor",
    "autor",
    "ator",
    "doutor",
    "professor",
    "diretor",
    "senhor",
    "leitor",
    "escritor",
    "corredor",
    "computador",
  ]);
  const isVerbGlossaryMeaning = (rawMeaning: string): boolean => {
    const trimmed = rawMeaning.trim();
    if (/^to\s/i.test(trimmed)) return true;
    if (!isPtDirectGloss || !trimmed) return false;
    const firstWord = trimmed.split(/[\s/,;(:]/)[0]?.toLowerCase() ?? "";
    if (!firstWord || ptNonVerbRWords.has(firstWord)) return false;
    return /^(?:ir|pôr|ser|ter|ver|dar|vir|[a-záàâãéêíóôõúç]+(?:ar|er|ir|por|pôr))(?:-se)?$/i.test(
      firstWord
    );
  };

  // 1. Curated chapter glossary (highest priority)
  glossary.forEach((g, idx) => {
    const meaning = normalizeCardDefinition(ptGlossaryMeanings?.[idx] ?? g.meaning);
    const baseEntry: WordDefinitionEntry = {
      word: g.word,
      reading: g.reading,
      meaning,
      key: language === "FR" ? normalizeFrMatchKey(g.word) : g.word.trim(),
      fromGlossary: true,
    };

    if (language === "JP") {
      const clean = g.word.trim();
      const isVerbGloss = isVerbGlossaryMeaning(g.meaning);
      registerExact(clean, baseEntry, true);
      registerInline(clean, baseEntry);
      registerJpKanaStems(clean, baseEntry, undefined, isVerbGloss);
      const hasKanjiConjStems = registerJpKanjiStems(clean, baseEntry);
      if (g.reading && hasKanjiConjStems) {
        registerJpKanaStems(
          g.reading,
          baseEntry,
          undefined,
          isVerbGloss,
          getKanjiKanaStemOptions(clean)
        );
      }
      if (clean.endsWith("する") && clean.length > 2) {
        const stem = clean.slice(0, -2);
        registerExact(stem, baseEntry, true);
        registerInline(stem, baseEntry);
      }
      if (clean.startsWith("お") && clean.length > 1) {
        registerExact(clean.slice(1), baseEntry, false);
      }
    } else {
      const clean = g.word.trim();
      const norm = normalizeFrMatchKey(clean);
      registerExact(norm, baseEntry, true);
      const startsWithCliticArticle = /^(?:le\s+|la\s+|les\s+|l['’]|leur\s+)/i.test(clean);
      const stripped = stripFrArticle(clean);
      const hasLeadingArticle = Boolean(stripped && stripped.toLowerCase() !== clean.toLowerCase());
      const singleWord = stripped || clean;
      const bareVerb = !hasLeadingArticle
        ? singleWord.replace(/^(?:se\s+|s['’])/i, "").trim()
        : "";
      const isReflexive = Boolean(
        !hasLeadingArticle && bareVerb && bareVerb.toLowerCase() !== singleWord.toLowerCase()
      );
      const isVerbGloss = !hasLeadingArticle && (isReflexive || isVerbGlossaryMeaning(g.meaning));
      const verbWord = bareVerb || singleWord;
      const verbLower = normalizeFrMatchKey(verbWord);
      const isGlossaryVerbInfinitive =
        isVerbGloss && !verbWord.includes(" ") && /(?:er|ir|re|oir)$/.test(verbLower);
      registerInline(
        clean,
        baseEntry,
        !isReflexive && isGlossaryVerbInfinitive,
        startsWithCliticArticle ? { startsWithCliticArticle: true } : undefined
      );

      if (hasLeadingArticle) {
        registerExact(normalizeFrMatchKey(stripped), baseEntry, true);
        registerInline(stripped, baseEntry, false, { strippedFromArticle: true });
      }

      // Expand parenthetical feminine marker like "enchanté(e)" -> enchanté / enchantée / enchantés / enchantées
      const parenFemMatch = singleWord.match(/^([^\s()]+)\(e\)$/i);
      if (parenFemMatch) {
        const base = parenFemMatch[1];
        for (const form of [base, `${base}e`, `${base}s`, `${base}es`]) {
          registerExact(normalizeFrMatchKey(form), baseEntry, false);
          registerInline(form, baseEntry);
        }
      } else if (hasLeadingArticle) {
        // Register regular plural forms for French nouns and multi-word noun phrases (e.g. un navire -> navires, un panier d'osier -> paniers d'osier)
        if (!singleWord.includes(" ")) {
          const plural = pluralizeFrWord(singleWord);
          if (plural) {
            registerExact(normalizeFrMatchKey(plural), baseEntry, false);
            registerInline(plural, baseEntry, false, { strippedFromArticle: true });
          }
        } else {
          const firstSpace = singleWord.indexOf(" ");
          const head = singleWord.slice(0, firstSpace);
          const rest = singleWord.slice(firstSpace + 1);
          const pluralHead = head.length >= 4 ? pluralizeFrWord(head) : null;
          if (pluralHead && rest) {
            const pluralPhrase = `${pluralHead} ${rest}`;
            registerExact(normalizeFrMatchKey(pluralPhrase), baseEntry, false);
            registerInline(pluralPhrase, baseEntry);
          }
        }
      } else {
        // Support regular conjugated stems and irregular forms of glossary verbs (including reflexive se / s')
        if (isReflexive) {
          registerExact(normalizeFrMatchKey(bareVerb), baseEntry, true);
          registerInline(bareVerb, baseEntry, isGlossaryVerbInfinitive);
        }
        if (isVerbGloss) {
          for (const irrForm of expandFrIrregularForms(verbWord)) {
            registerInline(irrForm, baseEntry, true);
          }
        }
        const isInfinitive =
          isVerbGloss &&
          !verbWord.includes(" ") &&
          verbWord.length >= 5 &&
          !verbLower.endsWith("oir") &&
          (verbLower.endsWith("er") || verbLower.endsWith("ir") || verbLower.endsWith("re"));
        if (isInfinitive) {
          const group = verbLower.slice(-2) as "er" | "ir" | "re";
          const stem = verbLower.slice(0, -2);
          if (stem.length >= 3) {
            frVerbStems.push({ stem, group, entry: baseEntry });
            if (
              group === "er" &&
              (verbLower.endsWith("oyer") ||
                verbLower.endsWith("uyer") ||
                verbLower.endsWith("ayer")) &&
              stem.length >= 3
            ) {
              frVerbStems.push({ stem: `${stem.slice(0, -1)}i`, group: "er", entry: baseEntry });
            }
          }
        } else if (
          !singleWord.includes(" ") &&
          singleWord.length >= 4 &&
          !isReflexive &&
          !(isVerbGloss && /(?:er|ir|re|oir)$/.test(verbLower))
        ) {
          // Non-article adjectives and past participles (e.g. embué -> embuée/embués/embuées, singulier -> singuliers/singulière/singulières)
          const plural = pluralizeFrWord(singleWord);
          if (plural) {
            registerExact(normalizeFrMatchKey(plural), baseEntry, false);
            registerInline(plural, baseEntry);
          }
          if (verbLower.endsWith("er")) {
            const fem = `${singleWord.slice(0, -2)}ère`;
            const femPl = `${singleWord.slice(0, -2)}ères`;
            registerExact(normalizeFrMatchKey(fem), baseEntry, false);
            registerInline(fem, baseEntry);
            registerExact(normalizeFrMatchKey(femPl), baseEntry, false);
            registerInline(femPl, baseEntry);
          } else if (!/[esxz]$/.test(verbLower)) {
            const fem = `${singleWord}e`;
            const femPl = `${singleWord}es`;
            registerExact(normalizeFrMatchKey(fem), baseEntry, false);
            registerInline(fem, baseEntry);
            registerExact(normalizeFrMatchKey(femPl), baseEntry, false);
            registerInline(femPl, baseEntry);
          }
        }
      }
    }
  });

  // 2. Bundled JP curriculum vocabulary (fills in almost all remaining kanji/vocab words)
  if (language === "JP") {
    // Defer kana stems from both pure-hiragana and kanji-written curriculum verbs/i-adjectives
    // so cross-headword collisions (e.g. かける/掛ける, つける/付ける, いれる/入れる, あげる/上げる)
    // are suppressed consistently and resolved contextually instead of first-card-wins.
    const deferredPureHiraStems: Array<{
      reading: string;
      kanjiWord: string;
      entry: WordDefinitionEntry;
    }> = [];
    const deferredPureHiraInlines: Array<{
      word: string;
      entry: WordDefinitionEntry;
    }> = [];
    const deferredKanjiReadingStems: Array<{
      reading: string;
      kanjiWord: string;
      entry: WordDefinitionEntry;
    }> = [];
    const standaloneWordReadings = new Set<string>();
    const deferredKanjiVariants: Array<{
      word: string;
      reading?: string;
      meaning: string;
      parentEntry: WordDefinitionEntry;
      siblingWords: string[];
      deferredReadingsForItem: Set<string>;
    }> = [];
    for (const item of allItems) {
      if (
        item.language !== "JP" ||
        (item.exerciseType !== "vocab" && item.exerciseType !== "kanji_read")
      ) {
        continue;
      }
      const payload = item.payload as VocabPayload;
      const rawWord = payload.word.trim();
      if (!rawWord) continue;
      // Skip bound suffix/counter cards (e.g. 〜人, 〜足, 〜回, 〜年) so they never shadow standalone words
      if (/^[〜～]/.test(rawWord)) continue;
      // Strip parenthetical annotations like "〜" or "(を)"
      const cleanWord = rawWord.replace(/[〜～]/g, "").replace(/[（(][^）)]*[）)]/g, "").trim();
      if (!cleanWord) continue;
      const cleanReading = payload.reading
        ?.trim()
        .replace(/[〜～]/g, "")
        .replace(/[（(][^）)]*[）)]/g, "")
        .trim();
      const ptMeaning =
        uiLocale === "pt" ? getStudyItemPtOverlay(item.id)?.meaning?.trim() : undefined;
      const entry: WordDefinitionEntry = {
        word: rawWord,
        reading: payload.reading,
        meaning: normalizeCardDefinition(ptMeaning || payload.meaning),
        key: cleanWord,
        fromGlossary: false,
      };
      registerExact(cleanWord, entry, false);
      if (cleanWord.endsWith("します") && isJpSuruNounStem(cleanWord.slice(0, -3))) {
        registerExact(cleanWord.slice(0, -3), entry, false);
      }
      if (cleanWord.endsWith("する") && cleanWord.length > 2) {
        registerExact(cleanWord.slice(0, -2), entry, false);
      }
      const variants = expandJpKanjiVariantHeadwords(cleanWord, cleanReading);
      const deferredReadingsForItem = new Set<string>();
      if (variants.length > 0) {
        const siblingWords = variants.map((v) => v.word);
        for (const variant of variants) {
          deferredKanjiVariants.push({
            word: variant.word,
            reading: variant.reading,
            meaning: entry.meaning,
            parentEntry: entry,
            siblingWords,
            deferredReadingsForItem,
          });
        }
      } else {
        standaloneWordReadings.add(`${cleanWord}\0${normalizeKanaForCompare(cleanReading ?? "")}`);
        // Register conjugated kana and kanji stems for actual verbs and i-adjectives only
        // (never derive fake verb/adjective stems from pure-kanji nouns like 時計/子弟/姉妹).
        if (JP_PURE_HIRAGANA_RE.test(cleanWord)) {
          deferredPureHiraStems.push({ reading: cleanWord, kanjiWord: "", entry });
        } else {
          const hasKanjiConjStems = registerJpKanjiStems(cleanWord, entry);
          if (hasKanjiConjStems && cleanReading && cleanReading !== cleanWord) {
            deferredKanjiReadingStems.push({ reading: cleanReading, kanjiWord: cleanWord, entry });
            deferredReadingsForItem.add(cleanReading);
          }
        }
      }
      // Register standalone 3+ char pure-hiragana curriculum words (e.g. わたし, ゆっくり, ありがとう).
      // Defer until cross-headword verb/adjective collisions are known so homophonous verbs
      // (e.g. つける/付ける, かける/掛ける) never slip through inlineMatchers.
      if (
        JP_PURE_HIRAGANA_RE.test(cleanWord) &&
        cleanWord.length >= 3 &&
        !JP_EXCLUDED_NON_GLOSSARY_INLINE_KANA.has(cleanWord)
      ) {
        deferredPureHiraInlines.push({ word: cleanWord, entry });
      }
    }
    for (const variant of deferredKanjiVariants) {
      const variantEntry: WordDefinitionEntry = {
        word: variant.word,
        reading: variant.reading,
        meaning: variant.meaning,
        key: variant.word,
        fromGlossary: false,
      };
      registerExact(variant.word, variantEntry, false);
      if (variant.word.endsWith("します") && isJpSuruNounStem(variant.word.slice(0, -3))) {
        registerExact(variant.word.slice(0, -3), variantEntry, false);
      }
      if (variant.word.endsWith("する") && variant.word.length > 2) {
        registerExact(variant.word.slice(0, -2), variantEntry, false);
      }
      if (JP_PURE_HIRAGANA_RE.test(variant.word)) {
        deferredPureHiraStems.push({ reading: variant.word, kanjiWord: "", entry: variantEntry });
      } else {
        const variantHasKanjiStems = registerJpKanjiStems(variant.word, variantEntry);
        if (
          variantHasKanjiStems &&
          variant.reading &&
          variant.reading !== variant.word &&
          !variant.deferredReadingsForItem.has(variant.reading)
        ) {
          const variantReadingKey = normalizeKanaForCompare(variant.reading);
          const coveredByStandaloneSibling = variant.siblingWords.some((w) =>
            standaloneWordReadings.has(`${w}\0${variantReadingKey}`)
          );
          if (!coveredByStandaloneSibling) {
            deferredKanjiReadingStems.push({
              reading: variant.reading,
              kanjiWord: variant.word,
              entry: variant.parentEntry,
            });
            variant.deferredReadingsForItem.add(variant.reading);
          }
        }
      }
    }
    const allDeferredKanaStems = [...deferredPureHiraStems, ...deferredKanjiReadingStems];
    const deferredHeadwordsByStemKey = new Map<string, Set<string>>();
    const deferredHeadwordsByReading = new Map<string, Set<string>>();
    for (const deferred of allDeferredKanaStems) {
      const stemOpts = deferred.kanjiWord ? getKanjiKanaStemOptions(deferred.kanjiWord) : undefined;
      const extracted = extractJpKanaConjugationStems(deferred.reading, true, stemOpts);
      if (extracted.length > 0) {
        const cleanReadingKey = deferred.reading
          .trim()
          .replace(/[〜～]/g, "")
          .replace(/[（(][^）)]*[）)]/g, "")
          .trim();
        if (cleanReadingKey) {
          let rSet = deferredHeadwordsByReading.get(cleanReadingKey);
          if (!rSet) {
            rSet = new Set<string>();
            deferredHeadwordsByReading.set(cleanReadingKey, rSet);
          }
          rSet.add(deferred.entry.word);
        }
      }
      for (const s of extracted) {
        const key = `${s.kind}:${stemAmbiguityGroup(s.role)}:${s.stem}`;
        let set = deferredHeadwordsByStemKey.get(key);
        if (!set) {
          set = new Set<string>();
          deferredHeadwordsByStemKey.set(key, set);
        }
        set.add(deferred.entry.word);
      }
    }
    const ambiguousDeferredStemKeys = new Set<string>();
    for (const [key, headwords] of deferredHeadwordsByStemKey.entries()) {
      if (headwords.size > 1) ambiguousDeferredStemKeys.add(key);
    }
    for (const deferred of allDeferredKanaStems) {
      registerJpKanaStems(
        deferred.reading,
        deferred.entry,
        ambiguousDeferredStemKeys,
        false,
        deferred.kanjiWord ? getKanjiKanaStemOptions(deferred.kanjiWord) : undefined
      );
    }
    for (const { word, entry } of deferredPureHiraInlines) {
      if ((deferredHeadwordsByReading.get(word)?.size ?? 0) > 1) {
        continue;
      }
      registerInline(word, entry);
    }

    // 3. Shared common JP compound verbs and expressions (0ms, $0 across all stories, no glossary underline)
    for (const c of SHARED_JP_COMPOUND_WORDS) {
      const entry: WordDefinitionEntry = {
        word: c.word,
        reading: c.reading,
        meaning: uiLocale === "pt" ? c.meaningPt : c.meaning,
        key: c.word,
        fromGlossary: false,
      };
      registerExact(c.word, entry, false);
      const hasKanjiConjStems = registerJpKanjiStems(c.word, entry);
      if (hasKanjiConjStems) {
        registerJpKanaStems(
          c.reading,
          entry,
          undefined,
          false,
          getKanjiKanaStemOptions(c.word)
        );
      }
    }
  }

  inlineMatchers.sort((a, b) => {
    if (b.pattern.length !== a.pattern.length) return b.pattern.length - a.pattern.length;
    if (b.entry.fromGlossary !== a.entry.fromGlossary) {
      return Number(b.entry.fromGlossary) - Number(a.entry.fromGlossary);
    }
    return Number(Boolean(b.isVerbForm)) - Number(Boolean(a.isVerbForm));
  });
  frVerbStems.sort((a, b) => b.stem.length - a.stem.length);
  for (const bucket of jpConjugatedByFirstChar.values()) {
    bucket.sort((a, b) => {
      if (b.stem.length !== a.stem.length) return b.stem.length - a.stem.length;
      return Number(b.entry.fromGlossary) - Number(a.entry.fromGlossary);
    });
  }
  for (const bucket of jpKanjiConjugatedByFirstChar.values()) {
    bucket.sort((a, b) => {
      if (b.stem.length !== a.stem.length) return b.stem.length - a.stem.length;
      return Number(b.entry.fromGlossary) - Number(a.entry.fromGlossary);
    });
  }

  return {
    exactMap,
    exactVariants,
    inlineMatchers,
    frVerbStems,
    jpConjugatedByFirstChar,
    jpKanjiConjugatedByFirstChar,
  };
}

const JP_COMMON_STANDALONE_I_ADJ = new Set([
  "深い",
  "黄色い",
  "茶色い",
  "淡い",
  "濃い",
  "鋭い",
  "鈍い",
  "硬い",
  "固い",
  "渋い",
  "薄い",
  "厚い",
  "丸い",
  "古い",
  "白い",
  "赤い",
  "黒い",
  "青い",
  "甘い",
  "若い",
  "長い",
  "遠い",
  "細い",
  "強い",
  "弱い",
  "高い",
  "安い",
  "広い",
  "狭い",
  "暗い",
  "寒い",
  "暑い",
  "重い",
  "軽い",
  "早い",
  "遅い",
  "多い",
  "良い",
  "悪い",
  "低い",
  "痛い",
  "怖い",
  "近い",
  "熱い",
  "太い",
  "凄い",
  "臭い",
  "辛い",
  "苦い",
  "酸い",
  "脆い",
  "緩い",
  "荒い",
  "粗い",
  "賢い",
  "幼い",
  "清い",
  "浅い",
  "憎い",
  "尊い",
  "貴い",
]);

function isStandaloneJpIAdjective(cand: string, lookup?: ReadingWordLookup): boolean {
  if (!cand.endsWith("い") || cand.length < 2) return false;
  if (JP_COMMON_STANDALONE_I_ADJ.has(cand)) return true;
  if (JP_NON_ADJ_I_STEM_PREFIXES.has(cand)) return false;
  return Boolean(lookup?.exactMap.has(cand));
}

function findSpanningCompoundChunk(
  plainSentence: string,
  start: number,
  end: number
): { text: string; start: number; end: number } | null {
  JP_COMPOUND_SPAN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = JP_COMPOUND_SPAN_RE.exec(plainSentence)) !== null) {
    let mStart = match.index;
    let stemText = match[0];
    const counterPrefix = stemText.match(JP_COMPOUND_COUNTER_PREFIX_RE)?.[0];
    if (counterPrefix) {
      mStart += counterPrefix.length;
      stemText = stemText.slice(counterPrefix.length);
    }
    const stemEnd = mStart + stemText.length;
    const afterStem = plainSentence.slice(stemEnd);
    const stdTail = afterStem.match(JP_COMPOUND_TAIL_RE)?.[0] ?? "";
    const ichidanTail = JP_ICHIDAN_OR_KURU_KANJI_RE.test(stemText.slice(-1))
      ? (afterStem.match(JP_ICHIDAN_DIRECT_TAIL_RE)?.[0] ?? "")
      : "";
    const tailMatch = ichidanTail.length > stdTail.length ? ichidanTail : stdTail;
    const mEnd = stemEnd + tailMatch.length;
    if (mStart <= start && mEnd >= end) {
      return { text: stemText + tailMatch, start: mStart, end: mEnd };
    }
  }
  return null;
}

function resolveSpanningCompoundChunk(
  plainSentence: string,
  start: number,
  end: number,
  lookup?: ReadingWordLookup
): { text: string; start: number; end: number } | null {
  const rawCompound = findSpanningCompoundChunk(plainSentence, start, end);
  if (!rawCompound) return null;
  const prefixMatch = /^([\u4e00-\u9faf\u3005]+[\u3041-\u3096])[\u4e00-\u9faf\u3005]/.exec(
    rawCompound.text
  );
  const prefix = prefixMatch?.[1];
  if (prefix) {
    if (
      prefix.endsWith("少し") ||
      prefix.endsWith("同じ") ||
      prefix.endsWith("再び") ||
      prefix.endsWith("余り") ||
      (prefix.endsWith("通り") && !/^[\u4e00-\u9faf\u3005]*通り(?:過|抜)/.test(rawCompound.text))
    ) {
      return null;
    }
    if (prefix.endsWith("い")) {
      const tail1 = prefix.slice(-2);
      const tail2 = prefix.length >= 3 ? prefix.slice(-3) : "";
      if (
        isStandaloneJpIAdjective(prefix, lookup) ||
        isStandaloneJpIAdjective(tail1, lookup) ||
        (tail2 && isStandaloneJpIAdjective(tail2, lookup))
      ) {
        return null;
      }
    }
  }
  return rawCompound;
}

const JP_COMPOUND_AUX_START_RE =
  /^(?:始め|はじ|出し|だし|続け|つづけ|終わ|おわ|かけ|過ぎ|すぎ|直|なお)/;

function matchJpKanjiConjugatedAt(
  text: string,
  pos: number,
  lookup: ReadingWordLookup,
  entryFilter?: (entry: WordDefinitionEntry) => boolean
): { len: number; entry: WordDefinitionEntry } | null {
  const bucket = lookup.jpKanjiConjugatedByFirstChar.get(text[pos]);
  if (!bucket) return null;
  let best: { len: number; entry: WordDefinitionEntry; isPotentialFallback?: boolean } | null = null;
  for (const cand of bucket) {
    if (!text.startsWith(cand.stem, pos)) continue;
    if (entryFilter && !entryFilter(cand.entry)) continue;
    const tailSlice = text.slice(pos + cand.stem.length);
    const tailMatch =
      cand.kind === "verb"
        ? tailSlice.match(JP_VERB_TAIL_RE)
        : tailSlice.match(JP_I_ADJ_TAIL_RE);
    let totalLen = 0;
    if (cand.kind === "verb") {
      if (tailMatch && isValidJpVerbStemTail(cand.role, tailMatch[0])) {
        if (cand.role === "godan_su_base" && /^す[るれら]/.test(tailSlice)) {
          continue;
        }
        if (
          cand.role === "potential_e_stem" &&
          tailMatch[0] !== "ば" &&
          bucket.some(
            (other) =>
              other.role === "base" &&
              other.stem === cand.stem &&
              (!entryFilter || entryFilter(other.entry))
          )
        ) {
          continue;
        }
        totalLen = cand.stem.length + tailMatch[0].length;
      } else if (
        cand.entry.fromGlossary &&
        (cand.role === "masu" || cand.role === "masu_su" || cand.role === "base") &&
        JP_IE_COL_RE.test(cand.stem) &&
        JP_COMPOUND_AUX_START_RE.test(tailSlice)
      ) {
        // Curated glossary verb stem before compound auxiliary verb (e.g. 手繰り上がり始めました -> 手繰り上がる)
        totalLen = cand.stem.length;
      } else if (
        (((cand.role === "masu" || cand.role === "masu_su") && JP_I_COL_RE.test(cand.stem)) ||
          (cand.role === "base" && JP_IE_COL_RE.test(cand.stem))) &&
        (cand.stem.match(/[\u4E00-\u9FFF々]/g)?.length ?? 0) >=
          (cand.entry.fromGlossary ? 1 : 2) &&
        (tailSlice === "" || /^[、。！？「」『』（）()\s]/.test(tailSlice))
      ) {
        // Bare continuative (ren'youkei) stem before punctuation
        // (e.g. 思い出し、 -> 思い出す, 途絶え、 -> 途絶える, 降り、 -> 降りる, 底をつき、 -> 底をつく).
        totalLen = cand.stem.length;
      }
    } else if (tailMatch) {
      totalLen = cand.stem.length + tailMatch[0].length;
    }
    if (totalLen === 0) continue;
    const isPotentialFallback = cand.role === "potential_e_stem" && tailMatch?.[0] !== "ば";
    if (
      !best ||
      totalLen > best.len ||
      (totalLen === best.len &&
        ((cand.entry.fromGlossary && !best.entry.fromGlossary) ||
          (Boolean(cand.entry.fromGlossary) === Boolean(best.entry.fromGlossary) &&
            !isPotentialFallback &&
            best.isPotentialFallback)))
    ) {
      best = { len: totalLen, entry: cand.entry, isPotentialFallback };
    }
  }
  return best ? { len: best.len, entry: best.entry } : null;
}

/**
 * When a tapped kanji segment has no local definition and sits inside a compound
 * kanji-kana-kanji verb/word (e.g. 落ち着いた), return the full compound surface
 * so AI lookup defines the actual compound word rather than a single kanji.
 */
export function extractJpLookupTarget(
  kanji: string,
  plainSentence: string,
  start: number,
  end: number,
  lookup?: ReadingWordLookup
): { word: string; isCompound: boolean } {
  const compound = resolveSpanningCompoundChunk(plainSentence, start, end, lookup);
  if (compound && compound.text.length > kanji.length) {
    return { word: compound.text, isCompound: true };
  }
  return { word: kanji, isCompound: false };
}

function normalizeKanaForCompare(text: string): string {
  return text
    .replace(/[（(][^）)]*[）)]/g, "")
    .replace(/[〜～・\s、。,.!?！？「」『』]/g, "")
    .replace(/[\u30A1-\u30F6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

function matchesKanaWithOptionalRendaku(candidate: string, actual: string): boolean {
  if (!candidate || !actual) return false;
  if (candidate === actual) return true;
  if (candidate.length === actual.length && candidate.slice(1) === actual.slice(1)) {
    return candidate[0].normalize("NFD")[0] === actual[0].normalize("NFD")[0];
  }
  return false;
}

export function jpReadingMatchesFurigana(
  entryReading: string | undefined,
  furigana: string | undefined
): boolean {
  const actual = furigana ? normalizeKanaForCompare(furigana) : "";
  if (!actual || !entryReading?.trim()) return true;
  const variants = entryReading
    .split(/[/／、,・]/)
    .map((part) => normalizeKanaForCompare(part))
    .filter(Boolean);
  if (variants.length === 0) return true;
  return variants.some((v) => matchesKanaWithOptionalRendaku(v, actual));
}

function jpExactEntryMatchesFurigana(
  entry: WordDefinitionEntry,
  cleanKanji: string,
  furigana: string | undefined
): boolean {
  if (entry.fromGlossary) return true;
  if (jpReadingMatchesFurigana(entry.reading, furigana)) return true;
  if (!entry.reading?.trim()) return true;
  const rawStrippedWord = entry.word.replace(/[〜～（()）\s]/g, "");
  if (
    rawStrippedWord === `${cleanKanji}する` ||
    rawStrippedWord === `${cleanKanji}します`
  ) {
    const strippedReading = entry.reading
      .split(/[/／、,・]/)
      .map((part) => part.trim().replace(/(?:する|します)$/, ""))
      .join("/");
    return jpReadingMatchesFurigana(strippedReading, furigana);
  }
  return false;
}

function jpStemReadingMatchesFurigana(
  entry: WordDefinitionEntry,
  cleanKanji: string,
  furigana: string | undefined
): boolean {
  if (entry.fromGlossary) return true;
  const actual = furigana ? normalizeKanaForCompare(furigana) : "";
  if (!actual || !entry.reading?.trim()) return true;
  const cleanWord = entry.word
    .replace(/[〜～]/g, "")
    .replace(/[（(][^）)]*[）)]/g, "")
    .trim();
  if (!cleanWord.startsWith(cleanKanji)) return true;
  if (cleanWord === cleanKanji) {
    return jpReadingMatchesFurigana(entry.reading, furigana);
  }
  const variants = entry.reading
    .split(/[/／、,・]/)
    .map((part) => normalizeKanaForCompare(part))
    .filter(Boolean);
  if (variants.length === 0) return true;
  return variants.some((v) => {
    if (
      cleanKanji === "来" &&
      (actual === "く" || actual === "き" || actual === "こ") &&
      (v.startsWith("く") || v.startsWith("き") || v.startsWith("こ"))
    ) {
      return true;
    }
    return (
      v.length >= actual.length &&
      matchesKanaWithOptionalRendaku(v.slice(0, actual.length), actual)
    );
  });
}

// Complete 〜て / 〜で auxiliary verb phrases skipped as plain text so neither their
// leading stem (閉まる, 生きる, 降りる, 痛い) nor inner substrings (参る inside しまいました) match.
const JP_TE_AUX_SPAN_RE =
  /^(?:しま(?:いました|いませんでした|いません|います|いましょう|った|って|う|わな(?:い|かった|くて|ければ)|えば|おう|い)|い(?:きませんでした|きました|きません|きます|きましょう|った|って|く|かな(?:い|かった|くて|ければ)|けば|こう)|き(?:ませんでした|ました|ません|ます|ましょう|た|て)|く(?:る|れば)|こ(?:ない|なかった|なくて|なければ|よう)|くれ(?:ませんでした|ました|ません|ます|ましょう|なかった|なくて|なければ|ない|た|て|る)|お(?:いた|いて|き(?:ませんでした|ました|ません|ます|ましょう)|く|けば|こう|かな(?:い|かった|くて|ければ)|り(?:ませんでした|ました|ません|ます|ましょう)|った|って|る|らな(?:い|かった|くて|ければ)|れば)|いたそう(?:だ|です|な|に)?)/;

const JP_POST_KANJI_BOUNDARY_RE =
  /[はがをにへとでのもやば、。！？「」『』（）()\s]|[^\u3041-\u3096ー]/;

function findExactVariant(
  lookup: ReadingWordLookup,
  key: string,
  predicate?: (entry: WordDefinitionEntry) => boolean
): WordDefinitionEntry | undefined {
  const variants = lookup.exactVariants?.get(key);
  if (variants && variants.length > 0) {
    return predicate ? variants.find(predicate) : variants[0];
  }
  const single = lookup.exactMap.get(key);
  if (!single) return undefined;
  return !predicate || predicate(single) ? single : undefined;
}

/**
 * Look up a definition for a Japanese kanji segment, checking full-sentence compound
 * spans (e.g. 落ち着いた -> 落ち着く) and conjugated okurigana before bare kanji.
 */
export function lookupJpKanjiDefinition(
  kanji: string,
  followingText: string,
  lookup: ReadingWordLookup,
  sentenceContext?: { plainSentence: string; start: number; end: number; furigana?: string }
): WordDefinitionEntry | undefined {
  const cleanKanji = kanji.trim();
  if (!cleanKanji) return undefined;
  const furigana = sentenceContext?.furigana;
  const startFuriganaFilter = furigana
    ? (entry: WordDefinitionEntry) => jpStemReadingMatchesFurigana(entry, cleanKanji, furigana)
    : undefined;

  // 1. Span-aware check across full plain sentence (handles compound verbs like 落ち着いた -> 落ち着く)
  if (sentenceContext) {
    const { plainSentence, start, end } = sentenceContext;
    const compound = resolveSpanningCompoundChunk(plainSentence, start, end, lookup);
    const scanFrom = Math.max(0, compound ? compound.start : start - 4);
    let bestSpan: { len: number; entry: WordDefinitionEntry } | null = null;

    const isAllowedCompoundMatch = (
      pos: number,
      len: number,
      fromGlossary?: boolean
    ): boolean => {
      if (fromGlossary || !compound || pos <= compound.start) return true;
      const kanjiMatches = plainSentence.slice(pos, pos + len).match(/[\u4E00-\u9FFF々]/g);
      return (kanjiMatches?.length ?? 0) >= 2;
    };

    for (let pos = scanFrom; pos <= start; pos++) {
      // Conjugated kanji verbs/adjectives spanning [start, end)
      const conj = matchJpKanjiConjugatedAt(
        plainSentence,
        pos,
        lookup,
        pos === start ? startFuriganaFilter : undefined
      );
      if (
        conj &&
        pos + conj.len >= end &&
        isAllowedCompoundMatch(pos, conj.len, conj.entry.fromGlossary)
      ) {
        if (
          !bestSpan ||
          conj.len > bestSpan.len ||
          (conj.len === bestSpan.len && conj.entry.fromGlossary && !bestSpan.entry.fromGlossary)
        ) {
          bestSpan = conj;
        }
      }
      // Exact glossary/curriculum multi-char entries spanning [start, end)
      const maxLen = Math.min(8, plainSentence.length - pos);
      for (let len = maxLen; len >= Math.max(2, end - pos); len--) {
        if (pos + len < end) break;
        const allowNonGlossary = isAllowedCompoundMatch(pos, len, false);
        const candidate = plainSentence.slice(pos, pos + len);
        const hit = findExactVariant(lookup, candidate, (entry) => {
          if (!entry.fromGlossary && !allowNonGlossary) return false;
          if (pos === start && furigana) {
            return pos + len === end
              ? jpExactEntryMatchesFurigana(entry, cleanKanji, furigana)
              : jpStemReadingMatchesFurigana(entry, cleanKanji, furigana);
          }
          return true;
        });
        if (hit) {
          if (
            !bestSpan ||
            len > bestSpan.len ||
            (len === bestSpan.len && hit.fromGlossary && !bestSpan.entry.fromGlossary)
          ) {
            bestSpan = { len, entry: hit };
          }
          break;
        }
      }
    }
    if (bestSpan) return bestSpan.entry;

    // If this kanji sits inside an unknown compound kanji-kana-kanji verb/word (e.g. 落ち着いた),
    // defer to contextual AI lookup instead of falling back to an unrelated single-kanji guess.
    if (compound) {
      return undefined;
    }
  }

  // 2. Conjugated kanji verb/i-adjective starting right at this kanji + following kana
  const localSpan = cleanKanji + followingText.slice(0, 12);
  const localConj = matchJpKanjiConjugatedAt(localSpan, 0, lookup, startFuriganaFilter);
  if (localConj) return localConj.entry;

  // 3. Exact kanji + up to 4 following hiragana characters (longest first)
  const kanaTail = followingText.match(/^[\u3041-\u3096]{1,4}/)?.[0] ?? "";
  for (let len = kanaTail.length; len >= 1; len--) {
    const candidate = cleanKanji + kanaTail.slice(0, len);
    const hit = findExactVariant(lookup, candidate, startFuriganaFilter);
    if (hit) {
      return hit;
    }
  }

  // 4. Exact standalone kanji match (nouns/compounds like 棚, 文房具屋, 顔, 私, 何, 土, 十)
  if (
    cleanKanji.length === 1 &&
    !furigana &&
    /^(?:せます|せません|せました|せない|せなかった|せる|れます|れません|れました|れない|れなかった|れる)/.test(
      followingText
    )
  ) {
    return undefined;
  }
  const direct = findExactVariant(
    lookup,
    cleanKanji,
    furigana
      ? (entry) => jpExactEntryMatchesFurigana(entry, cleanKanji, furigana)
      : undefined
  );
  if (direct) {
    return direct;
  }

  return undefined;
}

const FR_WORD_CHAR = /[\p{L}\p{M}]/u;

const FR_STRICT_DETERMINERS = new Set([
  "un",
  "une",
  "des",
  "du",
  "au",
  "aux",
  "ce",
  "cet",
  "cette",
  "ces",
  "mon",
  "ma",
  "mes",
  "ton",
  "ta",
  "tes",
  "son",
  "sa",
  "ses",
  "notre",
  "nos",
  "votre",
  "vos",
  "leurs",
  "d'",
]);

const FR_ARTICLE_OR_CLITIC = new Set(["le", "la", "les", "l'", "leur"]);

const FR_SUBJECT_OR_NEG_BEFORE_CLITIC = new Set([
  "je",
  "tu",
  "il",
  "elle",
  "on",
  "nous",
  "vous",
  "ils",
  "elles",
  "ça",
  "cela",
  "me",
  "te",
  "se",
  "qui",
  "ne",
  "n'",
]);

const FR_CONJ_BEFORE_CLITIC = new Set(["et", "mais", "ou", "puis"]);
const FR_CLITIC_NOUN_HOMOGRAPHS = new Set([
  "nuit",
  "mort",
  "fait",
  "cours",
  "porte",
  "place",
  "marche",
  "garde",
  "suite",
  "vue",
  "prise",
  "sortie",
  "entrée",
  "partie",
  "été",
  "est",
  "mise",
  "allée",
  "tenue",
  "avions",
  "savons",
]);
const FR_VERB_GROUP_SUFFIX_RE: Record<"er" | "ir" | "re", RegExp> = {
  er: /^(?:e|es|ons|ez|ent|ais|ait|ions|iez|aient|ai|as|a|âmes|âtes|èrent|erai|eras|era|erons|erez|eront|erais|erait|erions|eriez|eraient|ant|é|ée|és|ées|eons|eais|eait|eaient|eant|eai|eas|ea|eâmes|eâtes|eèrent)$/,
  ir: /^(?:is|it|issons|issez|issent|issais|issait|issions|issiez|issaient|îmes|îtes|irent|irai|iras|ira|irons|irez|iront|irais|irait|irions|iriez|iraient|issant|i|ie|ies|e|es|ons|ez|ent|ais|ait|ions|iez|aient|ant)$/,
  re: /^(?:s|ons|ez|ent|ais|ait|ions|iez|aient|is|it|îmes|îtes|irent|rai|ras|ra|rons|rez|ront|rais|rait|rions|riez|raient|ant|u|ue|us|ues|e|es)$/,
};

function isValidFrVerbSuffix(
  group: "er" | "ir" | "re",
  stem: string,
  suffix: string
): boolean {
  if (!suffix) {
    return group === "re" && stem.endsWith("d");
  }
  return suffix.length <= 8 && FR_VERB_GROUP_SUFFIX_RE[group].test(suffix);
}

const FR_UNAMBIGUOUS_VERB_SUFFIX_RE =
  /^(?:ais|ait|aient|ons|ez|iez|era|eras|erons|erez|eront|erai|erais|erait|erions|eriez|eraient|issais|issait|issions|issiez|issaient|issons|issez|issent|irai|iras|ira|irons|irez|iront|irais|irait|irions|iriez|iraient|rai|ras|ra|rons|rez|ront|rais|rait|rions|riez|raient|âmes|âtes|èrent|îmes|îtes|irent|eons|eais|eait|eaient)$/;

function readPrecedingFrToken(
  normalizedText: string,
  beforePos: number
): { token: string; tokenStart: number } | null {
  let end = beforePos;
  while (end > 0 && normalizedText[end - 1] === " ") end--;
  if (end <= 0) return null;
  if (normalizedText[end - 1] === "'") {
    let start = end - 1;
    while (start > 0 && FR_WORD_CHAR.test(normalizedText[start - 1])) start--;
    if (start < end - 1) {
      return { token: normalizedText.slice(start, end), tokenStart: start };
    }
    return null;
  }
  if (!FR_WORD_CHAR.test(normalizedText[end - 1])) return null;
  let start = end;
  while (start > 0 && FR_WORD_CHAR.test(normalizedText[start - 1])) start--;
  return { token: normalizedText.slice(start, end), tokenStart: start };
}

const FR_TONIC_PRONOUNS_IN_CLITIC_HOSTS = new Set([
  "elle",
  "elles",
  "nous",
  "vous",
  "lui",
  "ça",
  "cela",
]);
const FR_PREPOSITIONS_BEFORE_TONIC = new Set([
  "chez",
  "avec",
  "pour",
  "sans",
  "par",
  "devant",
  "derrière",
  "après",
  "avant",
  "entre",
  "parmi",
  "selon",
  "malgré",
  "contre",
  "vers",
  "sur",
  "sous",
  "dans",
  "envers",
  "comme",
  "de",
  "d'",
  "à",
]);
const FR_PRENOMINAL_ADJECTIVES = new Set([
  "grand",
  "grande",
  "grands",
  "grandes",
  "petit",
  "petite",
  "petits",
  "petites",
  "bon",
  "bonne",
  "bons",
  "bonnes",
  "beau",
  "bel",
  "belle",
  "beaux",
  "belles",
  "vieux",
  "vieil",
  "vieille",
  "vieilles",
  "nouveau",
  "nouvel",
  "nouvelle",
  "nouveaux",
  "nouvelles",
  "premier",
  "première",
  "premiers",
  "premières",
  "dernier",
  "dernière",
  "derniers",
  "dernières",
  "prochain",
  "prochaine",
  "prochains",
  "prochaines",
  "autre",
  "autres",
  "joli",
  "jolie",
  "jolis",
  "jolies",
  "long",
  "longue",
  "longs",
  "longues",
  "jeune",
  "jeunes",
  "gros",
  "grosse",
  "grosses",
  "mauvais",
  "mauvaise",
  "mauvaises",
  "vrai",
  "vraie",
  "vrais",
  "vraies",
  "seul",
  "seule",
  "seuls",
  "seules",
  "même",
  "mêmes",
]);
const FR_PURE_NOMINAL_PREPOSITIONS = new Set([
  "avec",
  "dans",
  "sur",
  "sous",
  "chez",
  "vers",
  "avant",
  "pendant",
  "malgré",
  "contre",
  "devant",
  "derrière",
  "entre",
  "parmi",
  "selon",
  "envers",
]);
const FR_INF_COMPAT_PREPOSITIONS = new Set(["sans", "par", "pour", "de", "à", "après"]);
const FR_INFINITIVE_CLITIC_PREPS = new Set(["pour", "sans", "de", "à", "par"]);
const FR_INFINITIVE_CLITIC_HOST_VERBS = new Set([
  "vais", "vas", "va", "allons", "allez", "vont", "allais", "allait", "allions", "alliez", "allaient",
  "irai", "iras", "ira", "irons", "irez", "iront", "irais", "irait", "irions", "iriez", "iraient", "aller",
  "peux", "peut", "pouvons", "pouvez", "peuvent", "pouvais", "pouvait", "pouvions", "pouviez", "pouvaient",
  "pourrai", "pourras", "pourra", "pourrons", "pourrez", "pourront", "pourrais", "pourrait", "pourrions", "pourriez", "pourraient",
  "puisse", "puisses", "puissions", "puissiez", "puissent", "pu", "pouvoir",
  "dois", "doit", "devons", "devez", "doivent", "devais", "devait", "devions", "deviez", "devaient",
  "devrai", "devras", "devra", "devrons", "devrez", "devront", "devrais", "devrait", "devrions", "devriez", "devraient",
  "doive", "doives", "dû", "devoir",
  "veux", "veut", "voulons", "voulez", "veulent", "voulais", "voulait", "voulions", "vouliez", "voulaient",
  "voudrai", "voudras", "voudra", "voudrons", "voudrez", "voudront", "voudrais", "voudrait", "voudrions", "voudriez", "voudraient",
  "veuille", "veuilles", "veuillez", "voulu", "vouloir",
  "faut", "fallait", "faudra", "faudrait", "faille", "fallu",
  "sais", "sait", "savons", "savez", "savent", "savais", "savait", "savions", "saviez", "savaient",
  "saurai", "sauras", "saura", "saurons", "saurez", "sauront", "saurais", "saurait", "saurions", "sauriez", "sauraient", "su", "savoir",
  "laisse", "laisses", "laissons", "laissez", "laissent", "laissais", "laissait", "laissions", "laissiez", "laissaient",
  "laisserai", "laisseras", "laissera", "laisserons", "laisserez", "laisseront", "laisserais", "laisserait", "laissé", "laisser",
  "fais", "fait", "faisons", "faites", "font", "faisais", "faisait", "faisions", "faisiez", "faisaient",
  "ferai", "feras", "fera", "ferons", "ferez", "feront", "ferais", "ferait", "fasse", "fasses", "fassent", "faire",
  "vois", "voit", "voyons", "voyez", "voient", "voyais", "voyait", "voyions", "voyiez", "voyaient",
  "verrai", "verras", "verra", "verrons", "verrez", "verront", "verrais", "verrait", "vu", "voir",
  "entends", "entend", "entendons", "entendez", "entendent", "entendais", "entendait", "entendions", "entendiez", "entendaient",
  "entendrai", "entendras", "entendra", "entendu", "entendre",
  "regarde", "regardes", "regardons", "regardez", "regardent", "regardais", "regardait", "regardé", "regarder",
  "écoute", "écoutes", "écoutons", "écoutez", "écoutent", "écoutais", "écoutait", "écouté", "écouter",
  "sens", "sent", "sentons", "sentez", "sentent", "sentais", "sentait", "senti", "sentir",
]);

function isFrInfinitiveCliticHost(
  normalizedText: string,
  tok: { token: string; tokenStart: number }
): boolean {
  if (FR_INFINITIVE_CLITIC_PREPS.has(tok.token)) return true;
  if (FR_INFINITIVE_CLITIC_HOST_VERBS.has(tok.token)) return true;
  if (
    tok.token === "pas" ||
    tok.token === "plus" ||
    tok.token === "jamais" ||
    tok.token === "rien"
  ) {
    const beforeNeg = readPrecedingFrToken(normalizedText, tok.tokenStart);
    if (beforeNeg && FR_INFINITIVE_CLITIC_HOST_VERBS.has(beforeNeg.token)) {
      return true;
    }
  }
  return false;
}

function isFrCliticHostToken(
  normalizedText: string,
  tok: { token: string; tokenStart: number }
): boolean {
  if (!FR_SUBJECT_OR_NEG_BEFORE_CLITIC.has(tok.token)) return false;
  if (tok.tokenStart > 0 && normalizedText[tok.tokenStart - 1] === "-") return false;
  if (FR_TONIC_PRONOUNS_IN_CLITIC_HOSTS.has(tok.token)) {
    const beforeTok = readPrecedingFrToken(normalizedText, tok.tokenStart);
    if (beforeTok && FR_PREPOSITIONS_BEFORE_TONIC.has(beforeTok.token)) {
      return false;
    }
  }
  return true;
}

function isPrecededByFrenchNominalDeterminer(
  normalizedText: string,
  pos: number,
  wordLower?: string,
  verbSuffix?: string
): boolean {
  const prev = readPrecedingFrToken(normalizedText, pos);
  if (!prev) return false;
  const isInfinitive = Boolean(verbSuffix && /^(?:er|ir|re|oir)$/.test(verbSuffix));
  if (FR_STRICT_DETERMINERS.has(prev.token)) {
    if (prev.token === "d'" && isInfinitive) return false;
    return true;
  }
  if (FR_PURE_NOMINAL_PREPOSITIONS.has(prev.token)) {
    return true;
  }
  if (FR_INF_COMPAT_PREPOSITIONS.has(prev.token)) {
    return !isInfinitive;
  }
  if (FR_PRENOMINAL_ADJECTIVES.has(prev.token)) {
    const prevPrev = readPrecedingFrToken(normalizedText, prev.tokenStart);
    if (
      prevPrev &&
      (FR_STRICT_DETERMINERS.has(prevPrev.token) ||
        prevPrev.token === "en" ||
        FR_PURE_NOMINAL_PREPOSITIONS.has(prevPrev.token) ||
        FR_INF_COMPAT_PREPOSITIONS.has(prevPrev.token))
    ) {
      return true;
    }
    if (prevPrev && FR_ARTICLE_OR_CLITIC.has(prevPrev.token)) {
      const prevPrevPrev = readPrecedingFrToken(normalizedText, prevPrev.tokenStart);
      if (!prevPrevPrev || !isFrCliticHostToken(normalizedText, prevPrevPrev)) {
        return true;
      }
    }
  }
  if (FR_ARTICLE_OR_CLITIC.has(prev.token)) {
    if (verbSuffix && FR_UNAMBIGUOUS_VERB_SUFFIX_RE.test(verbSuffix)) {
      return false;
    }
    const prevPrev = readPrecedingFrToken(normalizedText, prev.tokenStart);
    if (isInfinitive) {
      return !(prevPrev && isFrInfinitiveCliticHost(normalizedText, prevPrev));
    }
    if (prevPrev && isFrCliticHostToken(normalizedText, prevPrev)) {
      return false;
    }
    if (
      prev.token === "leur" &&
      prevPrev &&
      (prevPrev.token === "le" || prevPrev.token === "la" || prevPrev.token === "les")
    ) {
      const prevPrevPrev = readPrecedingFrToken(normalizedText, prevPrev.tokenStart);
      if (prevPrevPrev && isFrCliticHostToken(normalizedText, prevPrevPrev)) {
        return false;
      }
    }
    const isCliticNounHomograph = Boolean(
      wordLower &&
        (FR_CLITIC_NOUN_HOMOGRAPHS.has(wordLower) ||
          (prev.token === "les" &&
            wordLower.endsWith("s") &&
            FR_CLITIC_NOUN_HOMOGRAPHS.has(wordLower.slice(0, -1))))
    );
    if (
      prevPrev &&
      FR_CONJ_BEFORE_CLITIC.has(prevPrev.token) &&
      verbSuffix !== undefined &&
      !isCliticNounHomograph
    ) {
      return false;
    }
    return true;
  }
  return false;
}

/**
 * Split a plain Japanese kana run or French paragraph into plain text and
 * tappable glossary-matched word segments.
 */
export function tokenizeTextWithGlossary(
  text: string,
  language: Language,
  lookup: ReadingWordLookup,
  options?: { startsAfterKanji?: boolean }
): TextWordSegment[] {
  if (!text) return [];
  if (
    lookup.inlineMatchers.length === 0 &&
    lookup.frVerbStems.length === 0 &&
    lookup.jpConjugatedByFirstChar.size === 0
  ) {
    return [{ text }];
  }

  if (language === "JP") {
    const jpMatchers = lookup.inlineMatchers;
    if (jpMatchers.length === 0 && lookup.jpConjugatedByFirstChar.size === 0) {
      return [{ text }];
    }

    // Leading hiragana immediately following a <ruby> kanji is usually its okurigana
    // (e.g. 見[み]つけました, 見[み]つかりました, 貧[まず]しかった, 浮[う]かぶよう).
    // Do not anchor non-glossary matches inside that okurigana run before a particle/punctuation boundary.
    let nonGlossaryMinPos = 0;
    if (options?.startsAfterKanji) {
      let k = text.startsWith("んで") || text.startsWith("いで") ? 2 : 0;
      while (k < text.length && !JP_POST_KANJI_BOUNDARY_RE.test(text[k])) {
        k++;
      }
      nonGlossaryMinPos = k;
    }

    const segments: TextWordSegment[] = [];
    let pos = 0;
    let plainBuf = "";

    while (pos < text.length) {
      let matched: { len: number; entry: WordDefinitionEntry } | null = null;
      const allowNonGlossary = pos >= nonGlossaryMinPos;

      // Skip full 〜て / 〜で auxiliary verb spans (〜てしまいました, 〜ておりました, 〜ていたそう,
      // 〜ていきました, 〜てきました) as plain text unless a curated glossary entry or longer word starts here.
      if (
        pos > 0 &&
        (text[pos - 1] === "て" || text[pos - 1] === "で") &&
        !(text[pos - 1] === "て" && text.slice(Math.max(0, pos - 3), pos) === "そして")
      ) {
        const auxMatch = text.slice(pos).match(JP_TE_AUX_SPAN_RE);
        if (auxMatch) {
          const auxText = auxMatch[0];
          const afterAux = text.slice(pos + auxText.length);
          const continuesIntoOtherWord =
            (auxText === "いく" && /^[らつ]/.test(afterAux)) ||
            (auxText === "おく" && /^[りれっらる]/.test(afterAux)) ||
            (auxText === "くる" && /^ま/.test(afterAux)) ||
            (auxText === "きた" && /^な/.test(afterAux));
          const hasGlossaryOrLongerHere =
            jpMatchers.some(
              (m) =>
                (m.entry.fromGlossary || (allowNonGlossary && m.pattern.length > auxText.length)) &&
                text.startsWith(m.pattern, pos)
            ) ||
            (lookup.jpConjugatedByFirstChar
              .get(text[pos])
              ?.some((c) => c.entry.fromGlossary && text.startsWith(c.stem, pos)) ??
              false);
          if (!continuesIntoOtherWord && !hasGlossaryOrLongerHere) {
            plainBuf += auxText;
            pos += auxText.length;
            continue;
          }
        }
      }

      // 1. Check conjugated hiragana verbs and i-adjectives (e.g. ならべている, ふりました, うれしかった)
      const stemBucket = lookup.jpConjugatedByFirstChar.get(text[pos]);
      if (stemBucket) {
        for (const cand of stemBucket) {
          if (!cand.entry.fromGlossary && !allowNonGlossary) continue;
          if (!text.startsWith(cand.stem, pos)) continue;
          // Require a non-hiragana or particle/clause boundary before non-glossary kana stems so
          // neither short stems (びいた inside ひびいた) nor multi-char stems (きをつけ inside でんきをつけました,
          // でかけ inside いえでかけました) slice mid-word or swallow location particle で.
          if (
            !cand.entry.fromGlossary &&
            pos > 0 &&
            /[\u3041-\u3096]/.test(text[pos - 1])
          ) {
            const precededBySingleParticle = cand.stem.startsWith("で")
              ? /[はがをにへとのもや]/.test(text[pos - 1])
              : /[はがをにへとでもや]/.test(text[pos - 1]);
            const precededByMultiParticle =
              /(?:から|まで|より|けど|けれど|ながら|だけ|って|ので|のに|て)$/.test(
                text.slice(0, pos)
              );
            if (cand.stem.length <= 2) {
              if (!precededBySingleParticle) continue;
            } else if (!precededBySingleParticle && !precededByMultiParticle && plainBuf !== "") {
              continue;
            }
          }
          // Immediately after a kanji noun, は + いりません ("don't need") must not match 入る (はいる)
          if (
            !cand.entry.fromGlossary &&
            (cand.stem === "はいり" || cand.stem === "はいっ" || cand.stem === "はいら") &&
            ((pos === 0 && options?.startsAfterKanji) ||
              (pos > 0 && JP_HAS_KANJI_RE.test(text[pos - 1])))
          ) {
            continue;
          }
          const tailSlice = text.slice(pos + cand.stem.length);
          const tailMatch =
            cand.kind === "verb"
              ? tailSlice.match(JP_VERB_TAIL_RE)
              : tailSlice.match(JP_I_ADJ_TAIL_RE);
          const tail = tailMatch?.[0];
          if (
            !tail ||
            (cand.kind === "verb" && !isValidJpVerbStemTail(cand.role, tail)) ||
            (cand.role === "godan_su_base" && /^す[るれら]/.test(tailSlice))
          ) {
            if (
              cand.kind === "verb" &&
              cand.entry.fromGlossary &&
              (cand.role === "masu" || cand.role === "masu_su" || cand.role === "base") &&
              JP_IE_COL_RE.test(cand.stem) &&
              JP_COMPOUND_AUX_START_RE.test(tailSlice)
            ) {
              const totalLen = cand.stem.length;
              if (!matched || totalLen > matched.len) {
                matched = { len: totalLen, entry: cand.entry };
              }
            }
            continue;
          }
          // かわいそう ("pitiful") is a distinct adjective, not かわいい ("cute") + そう
          if (!cand.entry.fromGlossary && cand.stem === "かわい" && tail === "そう") continue;
          // Location particle に + いたくなかった / いたそうだ is existential いる, not 痛い ("painful")
          if (
            !cand.entry.fromGlossary &&
            cand.stem === "いた" &&
            pos > 0 &&
            text[pos - 1] === "に"
          ) {
            continue;
          }
          // はじめて ("for the first time") and かえって ("on the contrary") collide with 始める/帰る + て
          if (
            !cand.entry.fromGlossary &&
            tail === "て" &&
            (cand.stem === "はじめ" || cand.stem === "かえっ")
          ) {
            continue;
          }
          // Auxiliary 〜なくなる (e.g. たまらなくなった, 見えなくなった) must not match standalone なくなる ("run out")
          if (
            !cand.entry.fromGlossary &&
            cand.stem.startsWith("なくな") &&
            pos > 0 &&
            /[\u3041-\u3096]/.test(text[pos - 1]) &&
            !/[はがをにへとでもや]/.test(text[pos - 1])
          ) {
            continue;
          }
          // Exclamation しまった ("Oh no!") at clause start must not match しまう ("put away")
          if (
            !cand.entry.fromGlossary &&
            cand.stem === "しまっ" &&
            tail === "た" &&
            (pos === 0 || /[「『（(、。！？\s]/.test(text[pos - 1])) &&
            (tailSlice.length === 1 || /^[、。！？!?]/.test(tailSlice.slice(1)))
          ) {
            continue;
          }
          // Require a >=2-char inflection tail on short 2-char non-glossary stems to avoid particle false positives
          if (!cand.entry.fromGlossary && cand.stem.length <= 2 && tail.length < 2) continue;
          const totalLen = cand.stem.length + tail.length;
          if (!matched || totalLen > matched.len) {
            matched = { len: totalLen, entry: cand.entry };
          }
        }
      }

      // 2. Check exact glossary / 3+ char kana curriculum matches (prefer glossary or longer match)
      for (const m of jpMatchers) {
        if (!m.entry.fromGlossary && !allowNonGlossary) continue;
        if (!text.startsWith(m.pattern, pos)) continue;
        if (!m.entry.fromGlossary && JP_PURE_HIRAGANA_RE.test(m.pattern)) {
          if (
            m.pattern.length <= 3 &&
            pos > 0 &&
            plainBuf !== "" &&
            /[\u3041-\u3096]/.test(text[pos - 1]) &&
            !/[はがをにへとのもやで]/.test(text[pos - 1]) &&
            !/(?:から|まで|より|けど|けれど|ながら|だけ|って|ので|のに|て)$/.test(
              text.slice(0, pos)
            )
          ) {
            continue;
          }
          if (m.pattern === "きょう") {
            const afterKyou = text.slice(pos + m.pattern.length);
            if (
              afterKyou &&
              /[\u3041-\u3096]/.test(afterKyou[0]) &&
              !/^(?:[はがをにへとのもや]|で(?:す|し|は|も|な)?|だ(?:け|っ|ろ|ね|よ|と|$)|か(?:ら|な|$)|ま(?:で|だ)|こそ|ぐらい|くらい|より|など|なら|ほど|ね|よ|さ)/.test(
                afterKyou
              )
            ) {
              continue;
            }
          }
          if (m.pattern === "しかし") {
            const atClauseStart =
              (pos === 0 && !options?.startsAfterKanji) ||
              (pos > 0 && /[、。！？「」『』（）()\s]/.test(text[pos - 1]));
            const afterShikashi = text.slice(pos + m.pattern.length);
            if (!atClauseStart || /^[てた]/.test(afterShikashi)) {
              continue;
            }
          }
          if (m.pattern === "それで") {
            const afterSorede = text.slice(pos + m.pattern.length);
            if (
              afterSorede.startsWith("は") ||
              (pos > 0 && /[\u3041-\u3096]/.test(text[pos - 1]))
            ) {
              continue;
            }
          }
          if (m.pattern === "すると") {
            const atClauseStart =
              (pos === 0 && !options?.startsAfterKanji) ||
              (pos > 0 && /[、。！？「」『』（）()\s]/.test(text[pos - 1]));
            if (!atClauseStart) {
              continue;
            }
          }
          if (
            m.pattern === "におい" &&
            text.startsWith("においで", pos) &&
            !text.startsWith("においです", pos) &&
            (pos === 0 || text[pos - 1] !== "の")
          ) {
            continue;
          }
          if (m.pattern === "どこか" && text.startsWith("どこから", pos)) {
            continue;
          }
          if (m.pattern === "あとで" && text.startsWith("あとです", pos)) {
            continue;
          }
        }
        if (
          !matched ||
          (m.entry.fromGlossary && !matched.entry.fromGlossary) ||
          m.pattern.length > matched.len
        ) {
          matched = { len: m.pattern.length, entry: m.entry };
        }
        break;
      }

      if (matched) {
        if (plainBuf) {
          segments.push({ text: plainBuf });
          plainBuf = "";
        }
        segments.push({
          text: text.slice(pos, pos + matched.len),
          entry: matched.entry,
        });
        pos += matched.len;
      } else {
        plainBuf += text[pos];
        pos++;
      }
    }
    if (plainBuf) segments.push({ text: plainBuf });
    return segments;
  }

  // French: match multi-word glossary phrases and single words on word boundaries
  const normalizedText = text.toLowerCase().replace(/[’']/g, "'");
  const segments: TextWordSegment[] = [];
  let pos = 0;
  let plainBuf = "";

  const isBoundaryBefore = (idx: number) => idx === 0 || !FR_WORD_CHAR.test(text[idx - 1]);
  const isBoundaryAfter = (idx: number) => idx >= text.length || !FR_WORD_CHAR.test(text[idx]);

  while (pos < text.length) {
    let matched: { len: number; entry: WordDefinitionEntry } | null = null;

    if (isBoundaryBefore(pos)) {
      for (const m of lookup.inlineMatchers) {
        const patNorm = normalizeFrMatchKey(m.pattern);
        if (
          normalizedText.startsWith(patNorm, pos) &&
          isBoundaryAfter(pos + patNorm.length)
        ) {
          if (m.startsWithCliticArticle) {
            const prev = readPrecedingFrToken(normalizedText, pos);
            if (prev && isFrCliticHostToken(normalizedText, prev)) {
              continue;
            }
            if (prev && isFrInfinitiveCliticHost(normalizedText, prev)) {
              const strippedPat = stripFrArticle(patNorm);
              if (
                strippedPat &&
                /(?:oir|er|ir|re)$/.test(strippedPat) &&
                lookup.inlineMatchers.some(
                  (other) => other.isVerbForm && normalizeFrMatchKey(other.pattern) === strippedPat
                )
              ) {
                continue;
              }
            }
          }
          if (m.strippedFromArticle && !patNorm.includes(" ")) {
            let hasValidVerbStem = false;
            for (const vs of lookup.frVerbStems) {
              if (!patNorm.startsWith(vs.stem)) continue;
              const suffix = patNorm.slice(vs.stem.length);
              if (!isValidFrVerbSuffix(vs.group, vs.stem, suffix)) continue;
              if (!isPrecededByFrenchNominalDeterminer(normalizedText, pos, patNorm, suffix)) {
                hasValidVerbStem = true;
                break;
              }
            }
            if (hasValidVerbStem) {
              continue;
            }
          }
          if (m.isVerbForm) {
            const isInfinitiveForm = /(?:oir|er|ir|re)$/.test(patNorm);
            const rawIrrSuffix = isInfinitiveForm
              ? (patNorm.match(/(?:oir|er|ir|re)$/)?.[0] ?? "")
              : (patNorm.match(
                  /(?:ais|ait|aient|ions|ons|iez|ez|âmes|âtes|èrent|îmes|îtes|irent)$/
                )?.[0] ?? "");
            const irrSuffix = isInfinitiveForm
              ? rawIrrSuffix
              : rawIrrSuffix &&
                  !FR_CLITIC_NOUN_HOMOGRAPHS.has(patNorm) &&
                  !patNorm.endsWith("fait") &&
                  patNorm.length - rawIrrSuffix.length >= 2
                ? rawIrrSuffix
                : "";
            if (isPrecededByFrenchNominalDeterminer(normalizedText, pos, patNorm, irrSuffix)) {
              continue;
            }
          }
          matched = { len: patNorm.length, entry: m.entry };
          break;
        }
      }

      // Check inflected French glossary verbs (e.g. guette -> guetter) unless preceded by a nominal determiner
      if (!matched && FR_WORD_CHAR.test(text[pos])) {
        let wordEnd = pos;
        while (wordEnd < text.length && FR_WORD_CHAR.test(text[wordEnd])) {
          wordEnd++;
        }
        const wordLower = normalizedText.slice(pos, wordEnd);
        for (const vs of lookup.frVerbStems) {
          if (!wordLower.startsWith(vs.stem)) continue;
          const suffix = wordLower.slice(vs.stem.length);
          if (!isValidFrVerbSuffix(vs.group, vs.stem, suffix)) continue;
          if (!isPrecededByFrenchNominalDeterminer(normalizedText, pos, wordLower, suffix)) {
            matched = { len: wordEnd - pos, entry: vs.entry };
            break;
          }
        }
      }
    }

    if (matched) {
      if (plainBuf) {
        segments.push({ text: plainBuf });
        plainBuf = "";
      }
      segments.push({
        text: text.slice(pos, pos + matched.len),
        entry: matched.entry,
      });
      pos += matched.len;
    } else {
      plainBuf += text[pos];
      pos++;
    }
  }

  if (plainBuf) segments.push({ text: plainBuf });
  return segments;
}

const FR_AVOIR_PRE_ETE_RE =
  /(?<![\p{L}])(?:ai|as|a|avons|avez|ont|avais|avait|avions|aviez|avaient|aurai|auras|aura|aurons|aurez|auront|aurais|aurait|aurions|auriez|auraient|aie|aies|ait|ayons|ayez|aient|avoir|ayant)(?:-(?:je|tu|il|elle|on|nous|vous|ils|elles|t-il|t-elle|t-on))?\s+((?:[\p{L}'’-]+\s+){0,4})$/iu;
const FR_SUMMER_DETERMINER_RE =
  /^(?:l['’]|d['’]|le|du|au|les|des|un|cet|chaque|mon|ton|son|notre|votre|leur|bel|bon|chaud|dernier|prochain|premier|petit|grand|nouvel|vieil|joli|long|plein|quel|ce|autre|autres)$/iu;

export function isFrenchEtePastParticiple(
  normKey: string,
  sentence: string,
  precedingText?: string
): boolean {
  if (normKey !== "été") return false;
  const checkPrefix = (prefix: string): boolean => {
    if (/[’']\s*$/u.test(prefix)) return false;
    const match = FR_AVOIR_PRE_ETE_RE.exec(prefix);
    if (!match) return false;
    const between = (match[1] ?? "").trim();
    if (!between) return true;
    const cleanedBetween = between
      .replace(/(?<=(?:^|\s)(?:pas|plus|jamais|rien|point|guère)\s+)du\s+tout(?=$|\s)/giu, " ")
      .replace(
        /(?:^|(?<=\s))(?:au\s+(?:moins|contraire|début|fond|final|total|maximum|minimum|juste|fait)|un\s+peu|des\s+fois)(?=$|\s)/giu,
        " "
      )
      .replace(/(?:^|(?<=\s))le\s+(?:plus\s+souvent|plus|moins|mieux)$/iu, " ")
      .trim();
    if (!cleanedBetween) return true;
    const words = cleanedBetween.split(/\s+/).filter(Boolean);
    if (words[words.length - 1]?.toLowerCase() === "en") return false;
    return words.every((rawWord) => {
      if (FR_SUMMER_DETERMINER_RE.test(rawWord)) return false;
      const strippedElision = rawWord.replace(/^(?:d|l|qu|j|c|n|s|m|t)['’]/iu, "");
      if (strippedElision !== rawWord && FR_SUMMER_DETERMINER_RE.test(strippedElision)) {
        return false;
      }
      return true;
    });
  };
  if (typeof precedingText === "string") {
    return checkPrefix(precedingText);
  }
  const eteRe = /(?<![\p{L}])été(?![\p{L}])/giu;
  let eteMatch: RegExpExecArray | null;
  while ((eteMatch = eteRe.exec(sentence)) !== null) {
    if (checkPrefix(sentence.slice(0, eteMatch.index))) return true;
  }
  return false;
}

const FR_CONTEXT_HOMOGRAPHS = new Set([
  "est",
  "suis",
  "son",
  "porte",
  "fait",
  "ferme",
  "tour",
  "cours",
  "glace",
  "vers",
  "fin",
  "nuit",
  "livre",
  "passe",
  "marche",
  "garde",
  "compte",
  "montre",
  "temps",
  "point",
  "place",
  "forme",
  "suite",
  "vue",
  "part",
  "sort",
  "lit",
  "vol",
  "pas",
  "poste",
]);

// Text ending in a subject, negation, or clitic pronoun means a following le/la/les/en/l'
// is an object clitic attached to a verb rather than an article.
const FR_CLITIC_HOST_RE =
  /(?:(?:^|[^\p{L}-])(?:je|tu|il|elle|on|nous|vous|ils|elles|ça|cela|ne|me|te|se|lui|qui|y)|(?:^|[^\p{L}-])(?:j|n|m|t|s|qu)['’])\s*$/iu;
const FR_PREP_BEFORE_TONIC_HOST_RE =
  /(?:(?:^|[^\p{L}])(?:chez|avec|pour|sans|par|devant|derrière|après|avant|entre|parmi|selon|malgré|contre|vers|sur|sous|dans|envers|comme|de|à)\s+|(?:^|[^\p{L}])d['’])(?:elle|elles|nous|vous|lui|ça|cela)\s*$/iu;

function hasFrCliticHost(prefix: string): boolean {
  return FR_CLITIC_HOST_RE.test(prefix) && !FR_PREP_BEFORE_TONIC_HOST_RE.test(prefix);
}

export function getFrenchHomographCacheScope(
  word: string,
  precedingText: string
): string | undefined {
  const norm = word.trim().toLowerCase();
  if (!norm) return undefined;
  if (norm === "été") {
    return isFrenchEtePastParticiple("été", `${precedingText}été`, precedingText)
      ? "aux"
      : "noun";
  }
  if (!FR_CONTEXT_HOMOGRAPHS.has(norm)) return undefined;
  const trimmedPrev = precedingText.trimEnd();
  if (/[’']$/u.test(trimmedPrev)) {
    if (/(?:^|[^\p{L}])l['’]$/iu.test(trimmedPrev)) {
      // "elle l’est", "je l’ai", "ça l’est" use l’ as an object clitic before a verb
      return hasFrCliticHost(trimmedPrev.slice(0, -2)) ? "verb" : "nom";
    }
    if (/(?:^|[^\p{L}])d['’]$/iu.test(trimmedPrev)) return "nom";
    if (/(?:^|[^\p{L}])(?:c|j|n|m|t|s|qu)['’]$/iu.test(trimmedPrev)) return "verb";
    return "ctx";
  }
  // Include the preceding function word so gendered or prepositional senses
  // (le tour / la tour, le son / dans son, la suite / de suite) stay distinct.
  const nomMatch =
    /(?:^|[^\p{L}])(le|la|les|un|une|des|du|au|aux|ce|cet|cette|ces|mon|ton|son|ma|ta|sa|mes|tes|ses|notre|votre|leur|nos|vos|leurs|chaque|quel|quelle|quels|quelles|de|à|en|sur|sous|dans|par|pour|avec|sans|chez|vers|bon|bonne|grand|grande|petit|petite|beau|bel|belle|nouveau|nouvel|nouvelle|dernier|dernière|prochain|prochaine|autre|autres|même|mêmes|deux|trois|premier|première|plein|pleine)$/iu.exec(
      trimmedPrev
    );
  if (nomMatch) {
    const fnWord = nomMatch[1].toLowerCase();
    // "je te le montre", "je leur montre", "je le leur montre", "elle leur en fait",
    // "il en porte", "nous les gardons": object clitics before a verb
    if (
      fnWord === "le" ||
      fnWord === "la" ||
      fnWord === "les" ||
      fnWord === "leur" ||
      fnWord === "en"
    ) {
      const beforeFn = trimmedPrev.slice(0, trimmedPrev.length - fnWord.length);
      const hostPrefix =
        fnWord === "leur"
          ? beforeFn.replace(/(?:^|[^\p{L}])(?:le|la|les)\s+$/iu, (m) =>
              m.slice(0, m.search(/(?:le|la|les)/i))
            )
          : fnWord === "en"
            ? beforeFn.replace(/(?:^|[^\p{L}])leur\s+$/iu, (m) =>
                m.slice(0, m.search(/leur/i))
              )
            : beforeFn;
      if (hasFrCliticHost(hostPrefix)) {
        return `verb:${fnWord}`;
      }
    }
    return `nom:${fnWord}`;
  }
  const verbMatch =
    /(?:^|[^\p{L}])(je|tu|il|elle|on|nous|vous|ils|elles|ça|cela|qui|ne|ai|as|a|avons|avez|ont|avais|avait|avions|aviez|avaient|est|sont|était|étaient|me|te|se|lui|y|en|jamais|toujours|souvent|déjà|encore|bien|mal|trop|très)$/iu.exec(
      trimmedPrev
    );
  if (verbMatch) {
    return `verb:${verbMatch[1].toLowerCase()}`;
  }
  return "ctx";
}

