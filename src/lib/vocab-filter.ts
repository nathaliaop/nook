import { toHiragana } from "wanakana";
import { expandHiraganaLongVowels, finalizeJapaneseRomaji } from "@/lib/romaji";
import type { KanjiPayload, StudyItem, VocabPayload } from "@/types/nook";

/**
 * Grammar metalanguage or formula syntax that should never appear as the
 * headword of a `vocab` card (these belong in `cloze` / `nuance` / `transform`).
 * Uses Unicode-aware boundaries instead of ASCII `\b` so accented terms like
 * `passé composé` match reliably at end-of-string and before punctuation.
 */
const GRAMMAR_FORMULA_RE =
  /(?:^|\s)\+(?:\s|$)|(?:^|[^\p{L}\p{N}])(?:subjonctif|indicatif|infinitif|imparfait|conditionnel|passé\s+composé|plus-que-parfait|gérondif|participe|futur\s+simple|futur\s+proche|pronom\s+(?:relatif|cod|coi))(?=$|[^\p{L}\p{N}])|(?:辞書形|普通形|て形|た形|ない形|ます形|可能形|受身形|使役形|意向形|命令形|禁止形|条件形)/iu;

/**
 * Japanese vocab headword starting with a bare grammar particle followed by
 * whitespace (e.g. `と 言いました`, `に なります`, `て ください`, `から 来ました`).
 */
const JP_LEADING_PARTICLE_SPACE_RE =
  /^[〜～…・_＿\[\]()（）\s　]*(?:と|に|を|が|で|へ|から|まで|より|ほど|ばかり|ながら|のに|ので|なら|たら|ても|でも|ては|て)[\s　]+/;

/**
 * Japanese quoting / reporting grammar fragment starting with `と` directly
 * attached to a reporting or thinking verb (e.g. `と言いました`, `と言っていました`,
 * `と思います`, `と伝えていただけませんか`, `と書いてあります`).
 * Kana-only verb branches require explicit inflection suffixes so standalone
 * hiragana nouns like `とかい` (都会) are never misclassified.
 */
const JP_QUOTING_VERB_FRAGMENT_RE =
  /^[〜～…・_＿\[\]()（）\s　]*と[\s　]*(?:言[いっう]|い(?:って|った|いま|う|わな)|思[いっう]|おも(?:って|った|いま|う|わな)|伝[え]|つた(?:えて|えた|えま|える)|書[いけ]|か(?:いて|いた|きま|く|け(?:て|た|ま|る|ば))|聞[いけ]|き(?:いて|いた|きま|く|け(?:て|た|ま|る|ば))|呼[びぶ]|よ(?:んで|んだ|びま|ぶ|べ))/;

/**
 * Japanese placeholder-prefixed grammar patterns (`〜` / `～` / `…` + particle,
 * conjunction, or auxiliary verb frame). Counters (`〜人`, `〜枚`, `〜時間`,
 * `〜ばん`, `〜ばい`) and lexical affixes (`〜さん`, `〜語`, `〜屋`, `〜中`)
 * are intentionally excluded.
 */
const JP_PLACEHOLDER_GRAMMAR_RE =
  /^[〜～…・]+[\s　]*(?:から|まで|までに|より|と[〜～…]|が[、,][〜～…]|や[〜～…](?:など)?|か[〜～…]|けど|けれど|けれども|のに|ので|なら|たら|ても|でも|ながら|たり|ば(?=$|[\s　〜～…、,。！？!?（(]|いい|よ[いかく])|について|によって|によると|による|に関して|に対して|にとって|として|しか|だけ|ばかり|ほど|ぐらい|くらい|ごろ|ずつ|という|といった|がする|方|の方|の一つ|の所|て(?:います|いました|いる|いた|ください|しまう|しまった|おく|おいた|みる|みた|ある|あった|くる|きた|いく|いった|ほしい|もらう|もらえる|あげる|くれる|いただけませんか|もいい|はいけない)|なければ|なくても|ほうがいい|かもしれない|かもしれません|にちがいない|ように|ことに|はず|つもり|らしい|みたい|そうだ|ようだ|ました|ません|ましょう)/;

/**
 * Bare standalone Japanese grammar particles, conjunctive particles, and
 * auxiliary grammar endings that belong in grammar exercises rather than vocab
 * (e.g. `より`, `から`, `まで`, `ほど`, `しか`, `だけ`, `のに`, `ので`, `について`).
 * Standalone lexical conjunctions (`でも`, `では`) and nouns (`ころ`) are excluded.
 */
const JP_BARE_GRAMMAR_PARTICLE_RE =
  /^(?:は|が|を|に|で|へ|と|や|も|の|か|ね|よ|わ|ぞ|ぜ|さ|から|まで|までに|より|ほど|ばかり|だけ|しか|くらい|ぐらい|ごろ|ずつ|など|なんか|なんて|のに|ので|けど|けれど|けれども|ながら|たり|たら|なら|ば|ても|ては|って|て|について|によって|によると|による|に関して|に対して|にとって|として|という|といった|ために|為に|ように|はず|つもり|らしい|みたい|そうだ|ようだ|かもしれない|かもしれません|にちがいない|ほうがいい|方がいい|のほうが|の方が|の方がいい|ほうが|方が|なければ|なくても|ことができる|事ができる|ことがある|事がある|ことになる|事になる|ことにする|事にする|てしまう|ておく|てみる|てある|てくる|ていく|てほしい|てもらう|てあげる|てくれる|てください|てもいい|てはいけない|ています|ている)[。！？!?]*$/;

/**
 * Bare French grammar particles, negation frames, and relative/object pronouns
 * that belong in grammar exercises rather than standalone vocab.
 */
const FR_BARE_GRAMMAR_RE =
  /^(?:ne\s*(?:\.\.\.|…)\s*(?:pas|plus|jamais|rien|personne|que)|qui|que|dont|où|lequel|laquelle|lesquels|lesquelles|auquel|duquel|en|y|se|ne|pas|à|de|du|des|au|aux)$/i;

/**
 * Bracketed grammar slot notation (e.g. `[〜を] ください。`, `[〜は] いかがですか。`).
 */
const JP_BRACKET_SLOT_RE = /\[[^\]]*[〜～][^\]]*\]/;

/**
 * Multi-placeholder grammar frames like `いくら〜ても`, `〜たり〜たり`, `もう〜です`.
 */
const JP_SPLIT_GRAMMAR_FRAME_RE =
  /(?:いくら|どんなに|もし|たとえ)[\s　]*[〜～…]+[\s　]*(?:ても|でも|たら|ば)|[〜～…]+[\s　]*たり[\s　]*[〜～…]+[\s　]*たり/;

const VALID_DOC_SYNC_EXERCISE_TYPES = new Set([
  "vocab",
  "kanji",
  "cloze",
  "nuance",
  "transform",
  "produce",
  "listen",
  "speak",
]);

const UNSAFE_STUDY_ITEM_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/**
 * Verifies that optional string term fields on `vocab`, `kanji_read`, and `kanji`
 * payloads are actually strings when present (allowing `undefined` to preserve
 * partial `read-vocab-*` backup fixtures).
 */
export function hasValidStudyItemTermFields(item: {
  exerciseType: string;
  payload: Record<string, unknown>;
}): boolean {
  const p = item.payload;
  if (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") {
    return (
      (p.word === undefined || typeof p.word === "string") &&
      (p.reading === undefined || typeof p.reading === "string")
    );
  }
  if (item.exerciseType === "kanji") {
    return (
      (p.targetKanji === undefined || typeof p.targetKanji === "string") &&
      (p.fullWord === undefined || typeof p.fullWord === "string") &&
      (p.promptKana === undefined || typeof p.promptKana === "string")
    );
  }
  return true;
}

/**
 * Runtime guard for untrusted StudyItem entries stored in JSON blobs
 * (e.g. backup payloads and `doc_sync_cursors.synced_block_hashes.items`).
 */
export function isValidDocSyncStudyItem(value: unknown): value is StudyItem {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  if (
    typeof item.id !== "string" ||
    item.id.trim().length === 0 ||
    UNSAFE_STUDY_ITEM_KEYS.has(item.id.trim())
  ) {
    return false;
  }
  if (
    typeof item.unitId !== "string" ||
    item.unitId.trim().length === 0 ||
    UNSAFE_STUDY_ITEM_KEYS.has(item.unitId.trim())
  ) {
    return false;
  }
  if (item.language !== "JP" && item.language !== "FR") return false;
  if (
    typeof item.exerciseType !== "string" ||
    !VALID_DOC_SYNC_EXERCISE_TYPES.has(item.exerciseType)
  ) {
    return false;
  }
  if (!item.payload || typeof item.payload !== "object" || Array.isArray(item.payload)) {
    return false;
  }
  if (
    !hasValidStudyItemTermFields({
      exerciseType: item.exerciseType,
      payload: item.payload as Record<string, unknown>,
    })
  ) {
    return false;
  }
  if (item.sourceRef !== undefined && typeof item.sourceRef !== "string") {
    return false;
  }
  return true;
}

/**
 * Detect whether a `vocab` StudyItem is actually a grammar pattern, particle
 * rule, or conjugated clause fragment rather than a standalone vocabulary word
 * or fixed idiom.
 */
export function isGrammarPatternVocabWord(word: string, language: "JP" | "FR"): boolean {
  const trimmed = word.trim();
  if (!trimmed) return false;

  if (GRAMMAR_FORMULA_RE.test(trimmed)) return true;

  if (language === "JP") {
    if (JP_LEADING_PARTICLE_SPACE_RE.test(trimmed)) return true;
    if (JP_QUOTING_VERB_FRAGMENT_RE.test(trimmed)) return true;
    if (JP_PLACEHOLDER_GRAMMAR_RE.test(trimmed)) return true;
    if (JP_BARE_GRAMMAR_PARTICLE_RE.test(trimmed)) return true;
    if (JP_BRACKET_SLOT_RE.test(trimmed)) return true;
    if (JP_SPLIT_GRAMMAR_FRAME_RE.test(trimmed)) return true;
  }

  if (language === "FR") {
    if (FR_BARE_GRAMMAR_RE.test(trimmed)) return true;
  }

  return false;
}

const JP_SCRIPT_RE = /[\u3040-\u30ff\u3400-\u9fff]/;

/**
 * Grammar formula / placeholder notation that should never appear inside a Cloze
 * sentence's `before` or `after` text (e.g. `Vて [___] ください`, `Sub + [___]`, `〜て`).
 */
const CLOZE_FORMULA_PLACEHOLDER_RE =
  /(?:^|[\s　])(?:V(?:て|た|ない|る|ます|じ|辞書|普通)|Adj\.?|Sub\.?|N\d?)(?=$|[\s　+＋→・(（])|(?:^|[\s　])[+＋→](?:$|[\s　])|\[blank\]|_{3,}|[〜～]/i;

const CLOZE_SYMBOL_ONLY_ANSWER_RE = /^[\s+＋→\-〜～.,。、!?！？()（）\[\]]+$/;

/**
 * Returns true if a `nuance` card is malformed (missing/empty options for any
 * language, or for JP, any option written purely in English grammar trivia or
 * romaji without Japanese script).
 */
export function isMalformedNuanceCard(item: StudyItem | null | undefined): boolean {
  if (!item || typeof item !== "object") return false;
  if (item.exerciseType !== "nuance") return false;
  const payload = item.payload as { options?: Array<{ text?: unknown }> } | undefined;
  if (!payload || !Array.isArray(payload.options) || payload.options.length === 0) return true;
  if (
    payload.options.some(
      (opt) => !opt || typeof opt !== "object" || typeof opt.text !== "string" || !opt.text.trim()
    )
  ) {
    return true;
  }
  if (item.language !== "JP") return false;
  return payload.options.some(
    (opt) => typeof opt?.text !== "string" || !JP_SCRIPT_RE.test(opt.text)
  );
}

const JP_DOC_ROMAJI_LEAK_RE =
  /\b(?:desu|masu|dekimasu|imasu|arimasu|kudasai|shimasu|koto\s+ga|ga\s+dekimasu|hou\s+ga|te\s+imasu|te\s+kudasai|ta\s+koto|nai\s+de|nakereba|sou\s+desu|kamo\s+shiremasen|ja\s+arimasen|wa\s+arimasen)\b/i;

/**
 * Returns true if a `cloze` card is malformed (e.g. a raw grammar formula like
 * `Vて [___] ください`, symbol-only answer like `+`, romaji-only JP cloze,
 * duplicated blank text in `before`/`after`, or romaji leaks in JP doc-sync cues).
 */
export function isMalformedClozeCard(item: StudyItem | null | undefined): boolean {
  if (!item || typeof item !== "object") return false;
  if (item.exerciseType !== "cloze") return false;
  const payload = item.payload as
    | {
        cue?: unknown;
        before?: unknown;
        after?: unknown;
        baseVerb?: unknown;
        answerDisplay?: unknown;
        acceptedAnswers?: unknown;
        explanation?: unknown;
      }
    | undefined;
  if (!payload || typeof payload !== "object") return true;
  const cue = typeof payload.cue === "string" ? payload.cue.trim() : "";
  const before = typeof payload.before === "string" ? payload.before.trim() : "";
  const after = typeof payload.after === "string" ? payload.after.trim() : "";
  const baseVerb = typeof payload.baseVerb === "string" ? payload.baseVerb.trim() : "";
  const explanation = typeof payload.explanation === "string" ? payload.explanation.trim() : "";
  const answerDisplay =
    typeof payload.answerDisplay === "string" ? payload.answerDisplay.trim() : "";
  const accepted = Array.isArray(payload.acceptedAnswers)
    ? payload.acceptedAnswers.filter((a): a is string => typeof a === "string" && a.trim().length > 0)
    : [];

  if (!before && !after) return true;
  if (!answerDisplay || accepted.length === 0) return true;
  if (CLOZE_FORMULA_PLACEHOLDER_RE.test(before) || CLOZE_FORMULA_PLACEHOLDER_RE.test(after)) {
    return true;
  }
  if (
    CLOZE_SYMBOL_ONLY_ANSWER_RE.test(answerDisplay) ||
    accepted.every((a) => CLOZE_SYMBOL_ONLY_ANSWER_RE.test(a.trim()))
  ) {
    return true;
  }
  const isDocItem = typeof item.id === "string" && item.id.startsWith("doc-");
  if (item.language === "JP") {
    if (!JP_SCRIPT_RE.test(answerDisplay)) return true;
    // Reject romaji-only Japanese sentences (e.g. "Akaunt ga ii, [___] ashita mo yasumi desu.")
    if (!JP_SCRIPT_RE.test(`${before}${after}`)) return true;
    if (
      isDocItem &&
      (JP_DOC_ROMAJI_LEAK_RE.test(cue) || JP_DOC_ROMAJI_LEAK_RE.test(explanation))
    ) {
      return true;
    }
  }
  // Reject doc-sync Cloze cards where the blanked answer is already duplicated at the
  // boundary of `before` or `after` (e.g. `くるまをうんてんする [こと] ことができます`).
  if (isDocItem) {
    const answerLower = answerDisplay.toLowerCase();
    if (answerLower.length >= 2) {
      const beforeLower = before.toLowerCase();
      const afterLower = after.toLowerCase();
      if (item.language === "FR") {
        const isWordChar = (ch: string | undefined) => Boolean(ch && /[\p{L}\p{N}]/u.test(ch));
        const dupAfter =
          afterLower.startsWith(answerLower) && !isWordChar(afterLower[answerLower.length]);
        const isReflexivePronoun = answerLower === "nous" || answerLower === "vous";
        const dupBefore =
          !isReflexivePronoun &&
          beforeLower.endsWith(answerLower) &&
          !isWordChar(beforeLower[beforeLower.length - answerLower.length - 1]);
        if (dupAfter || dupBefore) {
          return true;
        }
      } else if (afterLower.startsWith(answerLower) || beforeLower.endsWith(answerLower)) {
        return true;
      }
    }
  }
  // Reject Cloze cards whose baseVerb literally gives away the exact answer
  if (
    baseVerb &&
    (baseVerb.toLowerCase() === answerDisplay.toLowerCase() ||
      accepted.some((a) => a.trim().toLowerCase() === baseVerb.toLowerCase()))
  ) {
    return true;
  }
  return false;
}

/**
 * Returns true if the given StudyItem is a `vocab` card whose headword is
 * actually a grammar pattern (not a standalone word or fixed expression), or
 * a malformed doc-sync `nuance` or `cloze` card.
 */
export function isGrammarPatternVocabCard(item: StudyItem | null | undefined): boolean {
  if (!item || typeof item !== "object") return false;
  if (item.exerciseType === "nuance") {
    return isMalformedNuanceCard(item);
  }
  if (item.exerciseType === "cloze") {
    return isMalformedClozeCard(item);
  }
  if (item.exerciseType !== "vocab") return false;
  const payload = item.payload as VocabPayload | undefined;
  if (!payload || typeof payload.word !== "string") return false;
  return isGrammarPatternVocabWord(payload.word, item.language);
}

const DEDUP_KANJI_REGEX = /[\u4E00-\u9FFF\u3400-\u4DBF]/u;

function normalizeJpTerm(raw: unknown): string {
  if (typeof raw !== "string" || !raw) return "";
  return raw
    .normalize("NFC")
    .replace(/[０-９Ａ-Ｚａ-ｚ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[（(][^）)]*[）)]/g, "")
    .replace(/[\[\]]/g, "")
    .replace(/[\s~～〜・、。！？!?,.\-－\u2013\u2014\u2212'’‘＇「」『』/／]/g, "")
    .trim();
}

function normalizeJpKanaVariants(raw: unknown): string[] {
  if (typeof raw !== "string" || !raw) return [];
  const prepped = raw
    .normalize("NFC")
    .replace(/[（(][^）)]*[）)]/g, "")
    .replace(/[\[\]]/g, "")
    .replace(/[０-９Ａ-Ｚａ-ｚ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[’‘＇]/g, "'")
    .replace(/[－\u2013\u2014\u2212]/g, "-");
  const withRomajiFinalized = /[A-Za-z]/.test(prepped)
    ? prepped.replace(/[A-Za-z][A-Za-z'-]*/g, (token) =>
        finalizeJapaneseRomaji(token.toLowerCase())
      )
    : prepped;
  const cleaned = normalizeJpTerm(withRomajiFinalized);
  if (!cleaned) return [];
  const hira = toHiragana(cleaned, {
    passRomaji: true,
    convertLongVowelMark: false,
  });
  const variantU = expandHiraganaLongVowels(hira, "u");
  if (!hira.includes("ー")) {
    return variantU ? [variantU] : [];
  }
  const variantO = expandHiraganaLongVowels(hira, "o");
  if (variantO && variantO !== variantU) {
    return variantU ? [variantU, variantO] : [variantO];
  }
  return variantU ? [variantU] : [];
}

function normalizeFrTerm(raw: unknown): string {
  if (typeof raw !== "string" || !raw) return "";
  let text = raw
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/[’‘`]/g, "'")
    .replace(/\([^)]*\)/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
  // Strip leading French articles (keep reflexive se/s' since it changes verb meaning, and
  // keep d' since it usually belongs to a fixed expression: d'ailleurs vs ailleurs, d'accord vs accord)
  text = text.replace(/^(?:(?:le|la|les|un|une|des|du|de\s+la)\s+|(?:de\s+l'|l')\s*)+/i, "");
  return text.replace(/[^a-z0-9]+/g, "").trim();
}

function getItemWordAndReading(item: StudyItem): { word: string; reading: string } | null {
  if (!item?.payload || typeof item.payload !== "object") return null;
  if (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") {
    const p = item.payload as Partial<VocabPayload>;
    return {
      word: typeof p.word === "string" ? p.word : "",
      reading: typeof p.reading === "string" ? p.reading : "",
    };
  }
  if (item.exerciseType === "kanji") {
    const p = item.payload as Partial<KanjiPayload>;
    if (typeof p.targetKanji !== "string" || !DEDUP_KANJI_REGEX.test(p.targetKanji)) return null;
    return {
      word: typeof p.fullWord === "string" ? p.fullWord : "",
      reading: typeof p.promptKana === "string" ? p.promptKana : "",
    };
  }
  return null;
}

export interface CurriculumVocabIndex {
  existingIds: Set<string>;
  jpKanjiWords: Set<string>;
  jpKanaWords: Set<string>;
  jpAllReadings: Set<string>;
  frTerms: Set<string>;
}

const JP_CHAR_RE = /[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF]/u;

function expandOptionalJpBracketForms(
  rawWord: string,
  rawReading: string
): Array<[string, string]> {
  if (!/\[[^\]]+\]/.test(rawWord)) {
    return [[rawWord, rawReading]];
  }
  const withPrefixWord = rawWord.replace(/\[([^\]]+)\]/g, "$1").trim();
  const withPrefixReading = rawReading.replace(/\[([^\]]+)\]/g, "$1").trim();
  const withoutPrefixWord = rawWord.replace(/\[[^\]]+\]/g, "").trim();
  let withoutPrefixReading = "";
  if (/\[[^\]]+\]/.test(rawReading)) {
    withoutPrefixReading = rawReading.replace(/\[[^\]]+\]/g, "").trim();
  } else if (rawReading) {
    const leadingBracket = /^\[([^\]]+)\]/.exec(rawWord.trim());
    if (leadingBracket && !DEDUP_KANJI_REGEX.test(leadingBracket[1])) {
      const bracketKana = toHiragana(leadingBracket[1].trim(), {
        passRomaji: true,
        convertLongVowelMark: false,
      });
      const trimmedReading = rawReading.trim();
      const hiraReading = toHiragana(trimmedReading, {
        passRomaji: true,
        convertLongVowelMark: false,
      });
      if (bracketKana && hiraReading.startsWith(bracketKana)) {
        const stripped = trimmedReading.slice(bracketKana.length).trim();
        if (stripped) withoutPrefixReading = stripped;
      }
    }
  }
  const forms: Array<[string, string]> = [[withPrefixWord, withPrefixReading]];
  if (withoutPrefixWord && withoutPrefixWord !== withPrefixWord) {
    forms.push([withoutPrefixWord, withoutPrefixReading]);
  }
  return forms;
}

function extractJpReadingVariants(raw: string | undefined): string[] {
  if (!raw) return [];
  const cleaned = raw.replace(/[（(][^）)]*[）)]/g, "").trim();
  if (!cleaned) return [];
  const parts = cleaned
    .split(/[\/／]/)
    .map((p) => p.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  for (const part of parts) {
    for (const v of normalizeJpKanaVariants(part)) {
      if (v) seen.add(v);
    }
  }
  return Array.from(seen);
}

function addSingleJpTermToIndex(
  index: CurriculumVocabIndex,
  word: string | undefined,
  reading?: string
): void {
  const normWord = normalizeJpTerm(word);
  const readingVariants = extractJpReadingVariants(
    reading || (DEDUP_KANJI_REGEX.test(normWord) ? "" : word)
  );
  if (normWord) {
    if (DEDUP_KANJI_REGEX.test(normWord)) {
      index.jpKanjiWords.add(normWord);
    } else {
      for (const kanaWord of normalizeJpKanaVariants(word)) {
        index.jpKanaWords.add(kanaWord);
      }
    }
  }
  for (const normReading of readingVariants) {
    if (!DEDUP_KANJI_REGEX.test(normReading)) {
      index.jpAllReadings.add(normReading);
    }
  }
}

function splitPairedJpTerm(
  rawWord: string,
  rawReading: string
): Array<[string, string]> | null {
  const withoutParensWord = rawWord.replace(/[（(][^）)]*[）)]/g, "").trim();
  const withoutParensReading = rawReading.replace(/[（(][^）)]*[）)]/g, "").trim();
  if (!withoutParensWord) return null;

  const readingParts = withoutParensReading
    .split(/[\/／・、]/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Paired vocab cards joined by " と " with slash-separated readings (e.g. "隅 と 角" + "すみ / かど").
  if (!/[\/／・、]/.test(withoutParensWord) && /\s+と\s+/.test(withoutParensWord)) {
    const pairedWords = withoutParensWord
      .split(/\s+と\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (
      pairedWords.length >= 2 &&
      (readingParts.length === pairedWords.length ||
        (readingParts.length === 0 && pairedWords.every((p) => DEDUP_KANJI_REGEX.test(p))))
    ) {
      return pairedWords.map((w, i) => [w, readingParts[i] ?? ""]);
    }
  }

  if (/[\/／・、]/.test(withoutParensWord)) {
    const wordParts = withoutParensWord
      .split(/[\/／・、]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const hasSlashSep = /[\/／]/.test(withoutParensWord);
    const noLeadingDigit = wordParts.every((p) => !/^[0-9０-９]/.test(p));
    const allKanjiParts = wordParts.every((p) => DEDUP_KANJI_REGEX.test(p));
    const canSplitPair =
      wordParts.length >= 2 &&
      noLeadingDigit &&
      (allKanjiParts
        ? readingParts.length === wordParts.length || readingParts.length <= 1
        : hasSlashSep && (readingParts.length === wordParts.length || readingParts.length === 0));
    if (canSplitPair) {
      return wordParts.map((w, i) => [
        w,
        readingParts.length === wordParts.length
          ? readingParts[i]
          : readingParts.length === 1
            ? readingParts[0]
            : "",
      ]);
    }
  }

  return null;
}

function addExpandedJpTermToIndex(
  index: CurriculumVocabIndex,
  rawWord: string,
  rawReading: string
): void {
  // Index parenthetical Japanese alternatives (e.g. "トイレ（お手洗い）" / "トイレ（おてあらい）").
  const wordParens = [...rawWord.matchAll(/[（(]([^）)]+)[）)]/g)].map((m) => m[1].trim());
  const readingParens = [...rawReading.matchAll(/[（(]([^）)]+)[）)]/g)].map((m) => m[1].trim());
  for (let i = 0; i < wordParens.length; i += 1) {
    const innerWord = wordParens[i];
    if (!JP_CHAR_RE.test(innerWord) || /[A-Za-z]/.test(innerWord)) continue;
    const innerReading = readingParens[i] ?? "";
    addExpandedJpTermToIndex(index, innerWord, innerReading);
  }

  const withoutParensWord = rawWord.replace(/[（(][^）)]*[）)]/g, "").trim();
  const withoutParensReading = rawReading.replace(/[（(][^）)]*[）)]/g, "").trim();
  if (!withoutParensWord) return;

  const paired = splitPairedJpTerm(withoutParensWord, withoutParensReading);
  if (paired) {
    // Also retain the combined kanji headword (without concatenating readings into jpAllReadings)
    // so paired entries self-match directly as well as via their individual sub-terms.
    for (const [combinedWord] of expandOptionalJpBracketForms(withoutParensWord, "")) {
      const normCombined = normalizeJpTerm(combinedWord);
      if (normCombined && DEDUP_KANJI_REGEX.test(normCombined)) {
        index.jpKanjiWords.add(normCombined);
      }
    }
    for (const [pw, pr] of paired) {
      for (const [vw, vr] of expandOptionalJpBracketForms(pw, pr)) {
        addSingleJpTermToIndex(index, vw, vr);
      }
    }
    return;
  }

  for (const [vw, vr] of expandOptionalJpBracketForms(withoutParensWord, withoutParensReading)) {
    addSingleJpTermToIndex(index, vw, vr);
  }
}

function addTermToCurriculumIndex(
  index: CurriculumVocabIndex,
  language: "JP" | "FR",
  word: string | undefined,
  reading?: string
): void {
  if (language === "JP") {
    if (typeof word === "string" && word.trim()) {
      addExpandedJpTermToIndex(index, word, typeof reading === "string" ? reading : "");
    } else if (typeof reading === "string" && reading.trim()) {
      addSingleJpTermToIndex(index, word, reading);
    }
  } else if (language === "FR") {
    const normFr = normalizeFrTerm(word);
    if (normFr) index.frTerms.add(normFr);
  }
}

export function buildCurriculumVocabIndex(items: StudyItem[]): CurriculumVocabIndex {
  const index: CurriculumVocabIndex = {
    existingIds: new Set<string>(),
    jpKanjiWords: new Set<string>(),
    jpKanaWords: new Set<string>(),
    jpAllReadings: new Set<string>(),
    frTerms: new Set<string>(),
  };
  for (const item of items) {
    index.existingIds.add(item.id);
    const terms = getItemWordAndReading(item);
    if (!terms) continue;
    addTermToCurriculumIndex(index, item.language, terms.word, terms.reading);
  }
  return index;
}

function isSingleJpWordInCurriculumIndex(
  word: string | undefined,
  reading: string | undefined,
  index: CurriculumVocabIndex
): boolean {
  const normWord = normalizeJpTerm(word);
  const readingVariants = extractJpReadingVariants(
    reading || (DEDUP_KANJI_REGEX.test(normWord) ? "" : word)
  );
  if (!normWord) return false;
  if (DEDUP_KANJI_REGEX.test(normWord)) {
    if (index.jpKanjiWords.has(normWord)) return true;
    if (
      readingVariants.some(
        (normReading) => !DEDUP_KANJI_REGEX.test(normReading) && index.jpKanaWords.has(normReading)
      )
    ) {
      return true;
    }
    return false;
  }
  const kanaVariants = normalizeJpKanaVariants(word);
  return kanaVariants.some(
    (kanaWord) => index.jpKanaWords.has(kanaWord) || index.jpAllReadings.has(kanaWord)
  );
}

export function isWordInCurriculumIndex(
  word: string | undefined,
  reading: string | undefined,
  language: "JP" | "FR",
  index: CurriculumVocabIndex
): boolean {
  if (language === "JP") {
    if (isSingleJpWordInCurriculumIndex(word, reading, index)) return true;
    if (typeof word === "string" && word.trim()) {
      const paired = splitPairedJpTerm(word, typeof reading === "string" ? reading : "");
      if (paired && paired.length >= 2) {
        return paired.every(([pw, pr]) => isSingleJpWordInCurriculumIndex(pw, pr, index));
      }
    }
    return false;
  }

  const normFr = normalizeFrTerm(word);
  return Boolean(normFr && index.frTerms.has(normFr));
}

/**
 * Filter Google Docs, Story, or extra vocab cards so they never duplicate words/expressions
 * already present in the textbook curriculum (`SEED_STUDY_ITEMS`), previously synced
 * Doc cursors, or earlier cards from the same list.
 *
 * - JP: matches kanji-bearing words by normalized kanji form (preserving homophones
 *   like 橋 vs 箸) and kana-only entries against existing kana words or readings.
 * - FR: normalizes case, diacritics, punctuation, and leading articles (le/la/les/l'/un/une/des/du)
 *   while keeping reflexive se/s' distinct.
 */
export function deduplicateExtractedDocItems(
  extracted: StudyItem[],
  existingItems: StudyItem[]
): StudyItem[] {
  const index = buildCurriculumVocabIndex(existingItems);

  const kept: StudyItem[] = [];
  for (const item of extracted) {
    if (index.existingIds.has(item.id)) continue;

    const terms = getItemWordAndReading(item);
    if (terms && isWordInCurriculumIndex(terms.word, terms.reading, item.language, index)) {
      continue;
    }

    kept.push(item);
    index.existingIds.add(item.id);
    if (terms) {
      addTermToCurriculumIndex(index, item.language, terms.word, terms.reading);
    }
  }

  return kept;
}
