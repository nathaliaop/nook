import type { StudyItem, VocabPayload } from "@/types/nook";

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
  /^(?:は|が|を|に|で|へ|と|や|も|の|か|ね|よ|わ|ぞ|ぜ|さ|から|まで|までに|より|ほど|ばかり|だけ|しか|くらい|ぐらい|ごろ|ずつ|など|なんか|なんて|のに|ので|けど|けれど|けれども|ながら|たり|たら|なら|ば|ても|ては|って|て|について|によって|によると|による|に関して|に対して|にとって|として|という|といった|ために|ように|はず|つもり|らしい|みたい|そうだ|ようだ|かもしれない|かもしれません|にちがいない|ほうがいい|のほうが|ほうが|なければ|なくても|ことができる|ことがある|ことになる|ことにする|てしまう|ておく|てみる|てある|てくる|ていく|てほしい|てもらう|てあげる|てくれる|てください|てもいい|てはいけない|ています|ている)[。！？!?]*$/;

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

/**
 * Runtime guard for untrusted StudyItem entries stored in JSON blobs
 * (e.g. backup payloads and `doc_sync_cursors.synced_block_hashes.items`).
 */
export function isValidDocSyncStudyItem(value: unknown): value is StudyItem {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== "string" || item.id.trim().length === 0) return false;
  if (typeof item.unitId !== "string" || item.unitId.trim().length === 0) return false;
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
 * Returns true if a `nuance` card is malformed (for JP, any option written
 * purely in English grammar trivia or romaji without Japanese script).
 */
export function isMalformedNuanceCard(item: StudyItem | null | undefined): boolean {
  if (!item || typeof item !== "object") return false;
  if (item.exerciseType !== "nuance") return false;
  if (item.language !== "JP") return false;
  const payload = item.payload as { options?: Array<{ text?: unknown }> } | undefined;
  if (!payload || !Array.isArray(payload.options) || payload.options.length === 0) return true;
  return payload.options.some(
    (opt) => typeof opt?.text !== "string" || !JP_SCRIPT_RE.test(opt.text)
  );
}

/**
 * Returns true if the given StudyItem is a `vocab` card whose headword is
 * actually a grammar pattern (not a standalone word or fixed expression), or
 * a malformed JP `nuance` card with English/romaji-only options.
 */
export function isGrammarPatternVocabCard(item: StudyItem | null | undefined): boolean {
  if (!item || typeof item !== "object") return false;
  if (item.exerciseType === "nuance") {
    return isMalformedNuanceCard(item);
  }
  if (item.exerciseType !== "vocab") return false;
  const payload = item.payload as VocabPayload | undefined;
  if (!payload || typeof payload.word !== "string") return false;
  return isGrammarPatternVocabWord(payload.word, item.language);
}
