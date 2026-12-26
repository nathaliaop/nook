import { SEED_STUDY_ITEMS } from "@/data/curriculum-seed";
import { MASTERED_INTERVAL_DAYS } from "@/lib/fsrs";
import type { KanjiPayload, ReviewState, StudyItem, UnitStatus, VocabPayload } from "@/types/nook";

export interface RubySegment {
  text: string;
  furigana?: string;
}

export interface MasteredJapaneseWords {
  /** Exact normalized kanji words/compounds the learner has mastered in FSRS */
  exactWords: Set<string>;
  /**
   * Primary readings recorded for mastered bare kanji words (e.g. "熱" -> {"ねつ"})
   * so mastering a single-kanji noun does not hide unrelated readings like 熱[あつ]い.
   */
  exactWordReadings?: Map<string, Set<string>>;
  /**
   * Conjugatable verb / i-adjective stems in `${kanjiRun}|${stemReading}` form
   * (e.g. "決|き" from 決める / きめる) so inflected forms like 決めて, 決めた,
   * 決めない match while unrelated compounds like 決定 stay annotated.
   */
  stemReadings: Set<string>;
}

const KANJI_CHAR_RE = /[\u4E00-\u9FFF]/;
const KANJI_RUN_RE = /[\u4E00-\u9FFF々]+/g;
const HIRAGANA_START_RE = /^[\u3041-\u3096]/;

function katakanaToHiragana(text: string): string {
  return text.replace(/[\u30A1-\u30F6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

/**
 * Returns true if the given text contains any kanji character that has NOT
 * been studied yet in the unlocked Basic Kanji Book units.
 */
export function hasUnstudiedKanji(text: string, studiedKanji: Set<string>): boolean {
  for (const ch of text) {
    if (KANJI_CHAR_RE.test(ch) && !studiedKanji.has(ch)) {
      return true;
    }
  }
  return false;
}

/**
 * Collect every targetKanji from unlocked (sprint or maintenance) kanji units across
 * all kanji textbooks (Basic Kanji Book, future Intermediate Kanji Book, etc.).
 * Any kanji outside this set receives automatic furigana on Japanese cards.
 */
export function getStudiedBkbKanjiSet(
  unitStates: Record<string, UnitStatus>,
  items: StudyItem[] = SEED_STUDY_ITEMS
): Set<string> {
  const studied = new Set<string>();
  for (const item of items) {
    if (item.exerciseType !== "kanji") continue;
    const status = Object.hasOwn(unitStates, item.unitId) ? unitStates[item.unitId] : "locked";
    if (status === "locked") continue;
    const payload = item.payload as KanjiPayload;
    if (payload.targetKanji && KANJI_CHAR_RE.test(payload.targetKanji)) {
      studied.add(payload.targetKanji);
    }
  }
  return studied;
}

/**
 * Map each kanji character from any kanji textbook unit to its canonical unit code (e.g. "BKB L5").
 */
export function getBkbKanjiUnitCodeMap(
  items: StudyItem[] = SEED_STUDY_ITEMS
): Map<string, string> {
  const map = new Map<string, string>();
  for (const item of items) {
    if (item.exerciseType !== "kanji") continue;
    const payload = item.payload as KanjiPayload;
    if (!payload.targetKanji || !KANJI_CHAR_RE.test(payload.targetKanji) || map.has(payload.targetKanji)) {
      continue;
    }
    const match = item.unitId.match(/^([a-z]+)-(\d+)$/i);
    const code = match
      ? `${match[1].toUpperCase()} L${match[2]}`
      : item.unitId.toUpperCase();
    map.set(payload.targetKanji, code);
  }
  return map;
}

/**
 * Strictly filter LLM-reported `kanaForLearnedKanji` entries so:
 * - only entries whose `kana` actually appears in the essay and whose `kanji` was not already used remain,
 * - EVERY kanji character in `entry.kanji` belongs to the learner's actually unlocked BKB kanji set,
 * - canonical BKB lesson codes are attached cleanly.
 */
export function filterKanaFlagsToStudiedKanji(params: {
  flags: Array<{ kana?: string; kanji?: string; unitCode?: string }>;
  essayText: string;
  studiedKanji: Set<string>;
  unitCodeMap?: Map<string, string>;
}): Array<{ kana: string; kanji: string; unitCode: string }> {
  if (params.studiedKanji.size === 0 || params.flags.length === 0) return [];
  const codeMap = params.unitCodeMap ?? getBkbKanjiUnitCodeMap();
  const seen = new Set<string>();
  const kept: Array<{ kana: string; kanji: string; unitCode: string }> = [];

  for (const raw of params.flags) {
    if (!raw || typeof raw !== "object") continue;
    const kana = typeof raw.kana === "string" ? raw.kana.trim() : "";
    const kanji = typeof raw.kanji === "string" ? raw.kanji.trim() : "";
    if (!kana || !kanji || seen.has(kanji)) continue;
    if (!params.essayText.includes(kana) || params.essayText.includes(kanji)) continue;

    const kanjiChars = Array.from(kanji).filter((ch) => KANJI_CHAR_RE.test(ch));
    if (kanjiChars.length === 0) continue;
    if (!kanjiChars.every((ch) => params.studiedKanji.has(ch))) continue;

    seen.add(kanji);
    const derivedUnit =
      kanjiChars.map((ch) => codeMap.get(ch)).find(Boolean) ??
      ((typeof raw.unitCode === "string" ? raw.unitCode.trim() : "") || "BKB");
    kept.push({ kana, kanji, unitCode: derivedUnit });
  }

  return kept;
}

/**
 * Summarize a learner's actually unlocked lessons for a given language
 * (e.g. "MNN L1–L33, BKB L1–L16 (Sprint: MNN L33, BKB L16)" or "Défi 2 U1–3 U6").
 */
export function summarizeUnlockedCurriculum(
  units: Array<{ id: string; track: string; language: "JP" | "FR"; code: string; sortOrder: number }>,
  unitStates: Record<string, UnitStatus>,
  language: "JP" | "FR"
): string {
  const unlocked = units
    .filter(
      (u) =>
        u.language === language &&
        (Object.hasOwn(unitStates, u.id) ? unitStates[u.id] : "locked") !== "locked"
    )
    .sort((a, b) => a.sortOrder - b.sortOrder);

  if (unlocked.length === 0) {
    return language === "JP"
      ? "Beginner Japanese (no textbook lessons unlocked yet)"
      : "Beginner French (no textbook lessons unlocked yet)";
  }

  const byTrack = new Map<string, typeof unlocked>();
  for (const u of unlocked) {
    const list = byTrack.get(u.track) ?? [];
    list.push(u);
    byTrack.set(u.track, list);
  }

  const TRACK_LABELS: Record<string, string> = {
    mnn: "MNN",
    bkb: "BKB",
    defi: "Défi",
  };

  const isAlreadyPrefixed = (code: string, label: string) =>
    code.toLowerCase().startsWith(label.toLowerCase()) ||
    /^(?:hiragana|katakana)\b/i.test(code);

  const formatCode = (u: { track: string; code: string }) => {
    const label = Object.hasOwn(TRACK_LABELS, u.track)
      ? TRACK_LABELS[u.track]
      : u.track.toUpperCase();
    return isAlreadyPrefixed(u.code, label) ? u.code : `${label} ${u.code}`;
  };

  const parts: string[] = [];
  for (const [track, list] of byTrack.entries()) {
    const first = list[0];
    const last = list[list.length - 1];
    const label = Object.hasOwn(TRACK_LABELS, track) ? TRACK_LABELS[track] : track.toUpperCase();
    const range = list.length === 1 ? first.code : `${first.code}–${last.code}`;
    parts.push(isAlreadyPrefixed(first.code, label) ? range : `${label} ${range}`);
  }

  const sprintUnits = unlocked.filter(
    (u) => Object.hasOwn(unitStates, u.id) && unitStates[u.id] === "sprint"
  );
  const rangeSummary = parts.join(", ");
  if (sprintUnits.length > 0 && sprintUnits.length < unlocked.length) {
    const sprintSummary = sprintUnits.slice(-3).map(formatCode).join(", ");
    return `${rangeSummary} (current Sprint: ${sprintSummary})`;
  }
  return rangeSummary;
}

/**
 * Clean a vocab reading field to its primary kana reading (before any slashes/notes).
 */
function primaryReading(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[\[\]]/g, "")
    .replace(/^[〜～・\s]+/, "")
    .split(/[・／\/、\s（(]/)[0]
    .replace(/[〜～。！？!?]+$/, "");
  return cleaned;
}

/**
 * Normalize a Japanese word for exact word-level mastery matching
 * (strips optional-prefix brackets, leading/trailing wave dashes, spaces, and parenthetical notes).
 */
function normalizeJapaneseWord(raw: string): string {
  return raw
    .trim()
    .replace(/[\[\]]/g, "")
    .replace(/^[〜～・\s]+/, "")
    .replace(/[（(][^）)]*[）)]/g, "")
    .replace(/[〜～。！？!?\s]+$/g, "")
    .trim();
}

function expandOptionalBracketForms(
  rawWord: string,
  rawReading: string
): Array<[string, string]> {
  if (!/\[[^\]]+\]/.test(rawWord)) {
    return [[rawWord, rawReading]];
  }
  const withPrefixWord = rawWord.replace(/[\[\]]/g, "");
  const withPrefixReading = rawReading.replace(/[\[\]]/g, "");
  const withoutPrefixWord = rawWord.replace(/\[[^\]]+\]/g, "").trim();
  let withoutPrefixReading = "";
  if (/\[[^\]]+\]/.test(rawReading)) {
    withoutPrefixReading = rawReading.replace(/\[[^\]]+\]/g, "").trim();
  } else {
    // When rawReading omits brackets (e.g. word: "[どうも]お疲れさまでした。",
    // reading: "どうもおつかれさまでした"), strip matching leading bracket kana from reading.
    const leadingBracket = /^\[([^\]]+)\]/.exec(rawWord.trim());
    if (leadingBracket && !KANJI_CHAR_RE.test(leadingBracket[1])) {
      const bracketKana = katakanaToHiragana(leadingBracket[1].trim());
      const trimmedReading = rawReading.trim();
      const hiraReading = katakanaToHiragana(trimmedReading);
      if (bracketKana && hiraReading.startsWith(bracketKana)) {
        const stripped = trimmedReading.slice(bracketKana.length).trim();
        if (stripped) {
          withoutPrefixReading = stripped;
        }
      }
    }
  }
  const forms: Array<[string, string]> = [[withPrefixWord, withPrefixReading]];
  if (withoutPrefixWord && withoutPrefixWord !== withPrefixWord) {
    forms.push([withoutPrefixWord, withoutPrefixReading]);
  }
  return forms;
}

function extractAlternateReadings(rawReading: string): string[] {
  const withoutParens = rawReading.replace(/[（(][^）)]*[）)]/g, "").trim();
  if (!withoutParens) return [];
  const parts = withoutParens
    .split(/[\/／]/)
    .map((part) => primaryReading(part))
    .filter(Boolean);
  return Array.from(new Set(parts));
}

function isReviewMastered(rev: ReviewState | undefined): boolean {
  if (!rev) return false;
  if (rev.weakSpot?.active === true) return false;
  const hasMasteredAt = typeof rev.masteredAt === "string" && rev.masteredAt.trim().length > 0;
  const scheduledDays =
    typeof rev.fsrsCard?.scheduled_days === "number" &&
    Number.isFinite(rev.fsrsCard.scheduled_days)
      ? rev.fsrsCard.scheduled_days
      : 0;
  return hasMasteredAt || scheduledDays >= MASTERED_INTERVAL_DAYS;
}

function addExactWordReading(
  target: MasteredJapaneseWords,
  word: string,
  reading: string
): void {
  if (!reading) return;
  if (!target.exactWordReadings) {
    target.exactWordReadings = new Map<string, Set<string>>();
  }
  let set = target.exactWordReadings.get(word);
  if (!set) {
    set = new Set<string>();
    target.exactWordReadings.set(word, set);
  }
  set.add(katakanaToHiragana(reading));
}

function registerSingleMasteredWord(
  rawWord: string,
  rawReading: string,
  target: MasteredJapaneseWords,
  studiedKanji?: Set<string>
): void {
  for (const [variantWord, variantReading] of expandOptionalBracketForms(rawWord, rawReading)) {
    const word = normalizeJapaneseWord(variantWord);
    if (!word || !KANJI_CHAR_RE.test(word)) continue;
    if (studiedKanji && hasUnstudiedKanji(word, studiedKanji)) continue;

    target.exactWords.add(word);

    const readings = extractAlternateReadings(variantReading);
    for (const r of readings) {
      addExactWordReading(target, word, r);
    }
    const runs = [...word.matchAll(KANJI_RUN_RE)];
    if (runs.length === 0) continue;

    const firstRun = runs[0];
    const lastRun = runs[runs.length - 1];
    const idx = firstRun.index ?? 0;
    const lastEnd = (lastRun.index ?? 0) + lastRun[0].length;
    const prefix = word.slice(0, idx);
    const kanjiPart = word.slice(idx, lastEnd);
    const suffix = word.slice(lastEnd);

    if (!prefix && !suffix) continue;

    if (!prefix && suffix) {
      // Suru verbs (compound 2+ kanji for polite 〜します, any length for 〜する)
      // and na/no adjectives also master their kanji stem noun.
      // Single-kanji 〜します (e.g. 話します, 出します) are mostly godan -su verbs and
      // register as verb stems below instead of bogus standalone noun readings.
      if (
        runs.length === 1 &&
        (suffix === "する" ||
          (suffix === "します" && kanjiPart.length >= 2) ||
          suffix === "な" ||
          suffix === "の")
      ) {
        target.exactWords.add(kanjiPart);
        for (const cleanReading of readings) {
          const hiraReading = katakanaToHiragana(cleanReading);
          if (hiraReading.endsWith(suffix)) {
            addExactWordReading(
              target,
              kanjiPart,
              hiraReading.slice(0, hiraReading.length - suffix.length)
            );
          }
        }
        continue;
      }
      for (const cleanReading of readings) {
        const hiraReading = katakanaToHiragana(cleanReading);
        if (hiraReading.endsWith(suffix)) {
          const stemReading = hiraReading.slice(0, hiraReading.length - suffix.length);
          if (stemReading) {
            target.stemReadings.add(`${kanjiPart}|${stemReading}`);
            // Irregular 来る (くる) shifts kanji reading to き (来ます/来て/来た) and こ (来ない/来よう)
            if (word === "来る" || word.endsWith("来る")) {
              const basePrefix = stemReading.slice(0, -1);
              target.stemReadings.add(`${kanjiPart}|${basePrefix}き`);
              target.stemReadings.add(`${kanjiPart}|${basePrefix}こ`);
            }
          }
        }
      }
    }
  }
}

function registerMasteredWord(
  rawWord: string,
  rawReading: string,
  target: MasteredJapaneseWords,
  studiedKanji?: Set<string>
): void {
  // Also register any kanji-bearing parenthetical alternatives (e.g. "トイレ（お手洗い）" / "トイレ（おてあらい）")
  const wordParens = [...rawWord.matchAll(/[（(]([^）)]+)[）)]/g)].map((m) => m[1].trim());
  const readingParens = [...rawReading.matchAll(/[（(]([^）)]+)[）)]/g)].map((m) => m[1].trim());
  for (let i = 0; i < wordParens.length; i += 1) {
    const innerWord = wordParens[i];
    if (!KANJI_CHAR_RE.test(innerWord)) continue;
    const innerReading = readingParens[i] ?? "";
    registerMasteredWord(innerWord, innerReading, target, studiedKanji);
  }

  const withoutParens = rawWord
    .replace(/[（(][^）)]*[）)]/g, "")
    .replace(/^[〜～・\s]+/, "")
    .trim();
  const readingParts = rawReading
    .replace(/[（(][^）)]*[）)]/g, "")
    .replace(/^[〜～・\s]+/, "")
    .split(/[\/／・、]/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Paired vocab cards joined by " と " with slash-separated readings (e.g. "隅 と 角" + "すみ / かど")
  if (!/[\/／・、]/.test(withoutParens) && /\s+と\s+/.test(withoutParens)) {
    const pairedWords = withoutParens
      .split(/\s+と\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (pairedWords.length >= 2 && readingParts.length === pairedWords.length) {
      for (let i = 0; i < pairedWords.length; i += 1) {
        registerSingleMasteredWord(pairedWords[i], readingParts[i], target, studiedKanji);
      }
      return;
    }
  }

  if (!/[\/／・、]/.test(withoutParens)) {
    registerSingleMasteredWord(rawWord, rawReading, target, studiedKanji);
    return;
  }
  const wordParts = withoutParens
    .split(/[\/／・、]/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (wordParts.some((p) => /^[0-9０-９]/.test(p))) {
    const intactWord = normalizeJapaneseWord(withoutParens);
    if (
      intactWord &&
      KANJI_CHAR_RE.test(intactWord) &&
      (!studiedKanji || !hasUnstudiedKanji(intactWord, studiedKanji))
    ) {
      target.exactWords.add(intactWord);
      const cleanRawReading = rawReading
        .replace(/[（(][^）)]*[）)]/g, "")
        .replace(/^[〜～・\s]+/, "")
        .replace(/[〜～。！？!?\s]+$/g, "")
        .trim();
      if (cleanRawReading) {
        addExactWordReading(target, intactWord, cleanRawReading);
        const compactReading = cleanRawReading.replace(/[、・\s]+/g, "");
        if (compactReading && compactReading !== cleanRawReading) {
          addExactWordReading(target, intactWord, compactReading);
        }
      }
    }
    return;
  }
  for (let i = 0; i < wordParts.length; i += 1) {
    const pairedReading =
      readingParts.length === wordParts.length
        ? readingParts[i]
        : readingParts.length === 1
          ? readingParts[0]
          : "";
    registerSingleMasteredWord(wordParts[i], pairedReading, target, studiedKanji);
  }
}

/**
 * Collect every Japanese word (plus verb/adjective conjugation stems) the learner
 * has actually mastered in FSRS (21+ day interval or masteredAt set).
 * Used by Smart Furigana on Study cards and Read so furigana only hides on
 * mastered words and their conjugations, never on unmastered compounds sharing a kanji.
 *
 * When `studiedKanji` is provided, mastered Japanese words (`vocab`, `kanji_read`,
 * and `kanji`) whose kanji have NOT all been studied in BKB (e.g. `宝くじ` when `宝`
 * is unstudied, or `航空便` when `航`/`空` are unstudied) are excluded so furigana
 * stays visible until the learner has actually studied every kanji in the word.
 */
export function getMasteredJapaneseWords(
  reviewStates: Record<string, ReviewState>,
  items: StudyItem[] = SEED_STUDY_ITEMS,
  studiedKanji?: Set<string>
): MasteredJapaneseWords {
  const result: MasteredJapaneseWords = {
    exactWords: new Set<string>(),
    exactWordReadings: new Map<string, Set<string>>(),
    stemReadings: new Set<string>(),
  };

  for (const item of items) {
    if (item.language !== "JP") continue;
    const rev = Object.hasOwn(reviewStates, item.id) ? reviewStates[item.id] : undefined;
    if (!isReviewMastered(rev)) continue;

    if (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") {
      const payload = item.payload as VocabPayload;
      if (payload.word) {
        registerMasteredWord(payload.word, payload.reading ?? "", result, studiedKanji);
      }
    } else if (item.exerciseType === "kanji") {
      const payload = item.payload as KanjiPayload;
      if (payload.fullWord) {
        registerMasteredWord(payload.fullWord, payload.promptKana ?? "", result, studiedKanji);
      }
    }
  }

  return result;
}

function isExactWordReadingCompatible(
  word: string,
  furigana: string | undefined,
  mastered: MasteredJapaneseWords
): boolean {
  if (!mastered.exactWords.has(word)) return false;
  if (!furigana) return true;
  const knownReadings = mastered.exactWordReadings?.get(word);
  if (!knownReadings || knownReadings.size === 0) return true;
  return knownReadings.has(katakanaToHiragana(furigana));
}

/**
 * Returns true if an inline ruby token (e.g. `決[き]` followed by `めていません`,
 * or `日本[にほん]`) belongs to a Japanese word or conjugation the learner has mastered.
 */
export function isRubyTokenMastered(
  kanji: string,
  furigana: string | undefined,
  followingText: string,
  mastered: MasteredJapaneseWords
): boolean {
  if (!kanji) return false;
  if (isExactWordReadingCompatible(kanji, furigana, mastered)) return true;
  if (furigana && HIRAGANA_START_RE.test(followingText)) {
    if (mastered.stemReadings.has(`${kanji}|${katakanaToHiragana(furigana)}`)) {
      return true;
    }
  }
  return false;
}

const PARTICLE_ANCHOR_RE = /^(?:が|を|に|の|と|へ|で|は|も|から|まで|な|する|さん)$/;

function isPlainWordMastered(
  surface: string,
  kanjiPart: string,
  furigana: string,
  followingText: string,
  mastered: MasteredJapaneseWords,
  isDerivedStem = false
): boolean {
  const kIdx = surface.indexOf(kanjiPart);
  const surfaceAfterKanji = kIdx >= 0 ? surface.slice(kIdx + kanjiPart.length) : "";
  const surfaceReading =
    kIdx >= 0 ? surface.slice(0, kIdx) + furigana + surfaceAfterKanji : furigana;
  if (surface === kanjiPart) {
    if (isExactWordReadingCompatible(kanjiPart, furigana, mastered)) {
      return true;
    }
  } else if (isExactWordReadingCompatible(surface, surfaceReading, mastered)) {
    return true;
  } else if (
    (!HIRAGANA_START_RE.test(surfaceAfterKanji) ||
      (kIdx === 0 &&
        !isDerivedStem &&
        (PARTICLE_ANCHOR_RE.test(surfaceAfterKanji) ||
          (surfaceAfterKanji === "します" && kanjiPart.length >= 2)))) &&
    isExactWordReadingCompatible(kanjiPart, furigana, mastered)
  ) {
    return true;
  }
  const afterKanji =
    kIdx >= 0 ? surfaceAfterKanji + followingText : followingText;
  if (
    HIRAGANA_START_RE.test(afterKanji) &&
    mastered.stemReadings.has(`${kanjiPart}|${katakanaToHiragana(furigana)}`)
  ) {
    return true;
  }
  return false;
}

function isWordMasteredForDisplay(
  word: string,
  reading: string,
  masteredWords: MasteredJapaneseWords
): boolean {
  const normalized = normalizeJapaneseWord(word);
  if (!normalized || !KANJI_CHAR_RE.test(normalized)) return true;
  const cleanFullReading = reading
    .trim()
    .replace(/[\[\]]/g, "")
    .replace(/[（(][^）)]*[）)]/g, "")
    .replace(/^[〜～・\s]+/, "")
    .replace(/[〜～。！？!?\s]+$/g, "")
    .trim();
  if (cleanFullReading) {
    if (isExactWordReadingCompatible(normalized, cleanFullReading, masteredWords)) {
      return true;
    }
    const compactReading = cleanFullReading.replace(/[、・\s]+/g, "");
    if (
      compactReading &&
      compactReading !== cleanFullReading &&
      isExactWordReadingCompatible(normalized, compactReading, masteredWords)
    ) {
      return true;
    }
  }
  const cleanReading = primaryReading(reading);
  if (isExactWordReadingCompatible(normalized, cleanReading || undefined, masteredWords)) {
    return true;
  }
  const runs = [...normalized.matchAll(KANJI_RUN_RE)];
  if (runs.length >= 1 && cleanReading) {
    const firstRun = runs[0];
    const lastRun = runs[runs.length - 1];
    const idx = firstRun.index ?? 0;
    const lastEnd = (lastRun.index ?? 0) + lastRun[0].length;
    const prefix = normalized.slice(0, idx);
    const kanjiPart = normalized.slice(idx, lastEnd);
    const suffix = normalized.slice(lastEnd);
    const hiraReading = katakanaToHiragana(cleanReading);
    if (!prefix && suffix && HIRAGANA_START_RE.test(suffix) && hiraReading.endsWith(suffix)) {
      const stemReading = hiraReading.slice(0, hiraReading.length - suffix.length);
      if (
        masteredWords.stemReadings.has(`${kanjiPart}|${stemReading}`) ||
        (runs.length === 1 &&
          (PARTICLE_ANCHOR_RE.test(suffix) ||
            (suffix === "します" && kanjiPart.length >= 2)) &&
          isExactWordReadingCompatible(kanjiPart, stemReading, masteredWords))
      ) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Align a Japanese word (e.g. "伝える", "間に合う", "非常口") against its kana reading
 * ("つたえる", "まにあう", "ひじょうぐち") and attach furigana to kanji runs.
 * When `masteredWords` is provided (and `showAll` is false), furigana hides only
 * if this specific word (or its verb/adjective stem) has been mastered in FSRS.
 */
let cachedKnownKanjiReadings: Map<string, Set<string>> | null = null;

/** Known readings per kanji run, harvested from the sentence dictionary. */
function getKnownKanjiReadings(): Map<string, Set<string>> {
  if (cachedKnownKanjiReadings) return cachedKnownKanjiReadings;
  const map = new Map<string, Set<string>>();
  for (const entry of getSentenceDict()) {
    let set = map.get(entry.kanjiPart);
    if (!set) {
      set = new Set<string>();
      map.set(entry.kanjiPart, set);
    }
    set.add(katakanaToHiragana(entry.furigana));
  }
  cachedKnownKanjiReadings = map;
  return map;
}

function scoreKnownKanjiReadings(segments: RubySegment[]): number {
  const known = getKnownKanjiReadings();
  let score = 0;
  for (const seg of segments) {
    if (seg.furigana && known.get(seg.text)?.has(katakanaToHiragana(seg.furigana))) score += 1;
  }
  return score;
}

export function segmentWordWithReading(
  word: string,
  reading: string,
  studiedKanji: Set<string>,
  masteredWords?: MasteredJapaneseWords,
  showAll = false
): RubySegment[] {
  if (!word || !KANJI_CHAR_RE.test(word)) {
    return [{ text: word }];
  }

  const fullReading = reading.trim();
  const cleanReading = primaryReading(reading);

  if (!showAll) {
    if (masteredWords) {
      // Check parenthetical kanji alternatives (e.g. "トイレ（お手洗い）" / "トイレ（おてあらい）")
      const wordParens = [...word.matchAll(/[（(]([^）)]+)[）)]/g)].map((m) => m[1].trim());
      const readingParens = [...fullReading.matchAll(/[（(]([^）)]+)[）)]/g)].map((m) =>
        m[1].trim()
      );
      const hasKanjiParens = wordParens.some((p) => KANJI_CHAR_RE.test(p));
      const allKanjiParensMastered =
        !hasKanjiParens ||
        wordParens.every(
          (innerWord, idx) =>
            !KANJI_CHAR_RE.test(innerWord) ||
            isWordMasteredForDisplay(innerWord, readingParens[idx] ?? "", masteredWords)
        );

      const withoutParens = word
        .replace(/[（(][^）)]*[）)]/g, "")
        .replace(/^[〜～・\s]+/, "")
        .trim();

      const pairedSepRe = /[\/／・、]/.test(withoutParens)
        ? /(\s*[\/／・、]\s*)/
        : /\s+と\s+/.test(withoutParens)
          ? /(\s+と\s+)/
          : null;

      if (pairedSepRe) {
        const wordTokens = word.split(pairedSepRe);
        const subWords = wordTokens.filter((_, idx) => idx % 2 === 0);
        const subReadings = fullReading
          .replace(/[（(][^）)]*[）)]/g, "")
          .replace(/^[〜～・\s]+/, "")
          .split(/\s*[\/／・、]\s*/)
          .map((s) => s.trim())
          .filter(Boolean);
        if (
          subWords.length >= 2 &&
          subWords.every((p) => p.length > 0 && !/^[0-9０-９]/.test(p)) &&
          (subReadings.length === subWords.length || subReadings.length === 1)
        ) {
          const getSubReading = (i: number) =>
            subReadings.length === subWords.length ? subReadings[i] : subReadings[0];
          const allPartsMastered =
            allKanjiParensMastered &&
            subWords.every((sw, i) => isWordMasteredForDisplay(sw, getSubReading(i), masteredWords));
          if (allPartsMastered) {
            return [{ text: word }];
          }
          const somePartMastered = subWords.some(
            (sw, i) =>
              KANJI_CHAR_RE.test(sw) &&
              isWordMasteredForDisplay(sw, getSubReading(i), masteredWords)
          );
          if (somePartMastered) {
            const merged: RubySegment[] = [];
            for (let idx = 0; idx < wordTokens.length; idx += 1) {
              if (idx % 2 === 1) {
                merged.push({ text: wordTokens[idx] });
              } else {
                const subIdx = idx / 2;
                merged.push(
                  ...segmentWordWithReading(
                    subWords[subIdx],
                    getSubReading(subIdx),
                    studiedKanji,
                    masteredWords,
                    showAll
                  )
                );
              }
            }
            return merged;
          }
        }
      }
      if (
        allKanjiParensMastered &&
        isWordMasteredForDisplay(word, fullReading, masteredWords)
      ) {
        return [{ text: word }];
      }
    } else if (!hasUnstudiedKanji(word, studiedKanji)) {
      // Legacy character-level BKB mode when masteredWords is not provided
      return [{ text: word }];
    }
  }

  if (!fullReading && !cleanReading) {
    return [{ text: word }];
  }

  // Tokenize word into alternating non-kanji and kanji-run pieces
  const parts: Array<{ text: string; isKanji: boolean }> = [];
  let lastIdx = 0;
  for (const m of word.matchAll(KANJI_RUN_RE)) {
    const idx = m.index ?? 0;
    if (idx > lastIdx) {
      parts.push({ text: word.slice(lastIdx, idx), isKanji: false });
    }
    parts.push({ text: m[0], isKanji: true });
    lastIdx = idx + m[0].length;
  }
  if (lastIdx < word.length) {
    parts.push({ text: word.slice(lastIdx), isKanji: false });
  }

  const tryAlign = (candidate: string): RubySegment[] | null => {
    if (!candidate) return null;
    const normCandidate = candidate.replace(/～/g, "〜");
    const hiraCandidate = katakanaToHiragana(normCandidate);
    const results: RubySegment[][] = [];
    // Bounds backtracking over ambiguous kana anchors (e.g. 国に帰る: くに|にかえ vs く|にかえ).
    let budget = 64;

    const kanjiSegment = (text: string, from: number, to: number): RubySegment => {
      const furi = normCandidate.slice(from, to);
      const shouldAnnotate =
        showAll || Boolean(masteredWords) || hasUnstudiedKanji(text, studiedKanji);
      return furi && shouldAnnotate ? { text, furigana: furi } : { text };
    };

    const alignFrom = (startIdx: number, startPos: number, prefix: RubySegment[]): void => {
      const aligned = prefix.slice();
      let rPos = startPos;
      for (let i = startIdx; i < parts.length; i++) {
        const part = parts[i];
        if (!part.isKanji) {
          const normPart = katakanaToHiragana(part.text.replace(/～/g, "〜"));
          if (hiraCandidate.startsWith(normPart, rPos)) {
            rPos += normPart.length;
            aligned.push({ text: part.text });
            continue;
          }
          const strippedAnchor = normPart.replace(/〜/g, "");
          if (!strippedAnchor) {
            aligned.push({ text: part.text });
            continue;
          }
          if (hiraCandidate.startsWith(strippedAnchor, rPos)) {
            rPos += strippedAnchor.length;
            aligned.push({ text: part.text });
          } else {
            return;
          }
        } else {
          const nextPart = parts[i + 1];
          let endRPos = normCandidate.length;
          if (nextPart && !nextPart.isKanji) {
            const nextNorm = katakanaToHiragana(nextPart.text.replace(/～/g, "〜"));
            const isTrailingSuffix = i + 1 === parts.length - 1;
            if (isTrailingSuffix) {
              let found = -1;
              if (hiraCandidate.endsWith(nextNorm) && hiraCandidate.length - nextNorm.length > rPos) {
                found = hiraCandidate.length - nextNorm.length;
              } else {
                const nextStripped = nextNorm.replace(/〜/g, "");
                if (
                  nextStripped &&
                  hiraCandidate.endsWith(nextStripped) &&
                  hiraCandidate.length - nextStripped.length > rPos
                ) {
                  found = hiraCandidate.length - nextStripped.length;
                }
              }
              if (found === -1) return;
              endRPos = found;
            } else {
              // Try every later occurrence of the following kana anchor and let the
              // caller pick the alignment best supported by known kanji readings.
              let needle = nextNorm;
              let found = hiraCandidate.indexOf(needle, rPos + 1);
              if (found === -1) {
                const nextStripped = nextNorm.replace(/〜/g, "");
                if (nextStripped) {
                  needle = nextStripped;
                  found = hiraCandidate.indexOf(needle, rPos + 1);
                }
              }
              const head = [...aligned, { text: part.text }];
              while (found !== -1 && budget > 0) {
                budget -= 1;
                head[head.length - 1] = kanjiSegment(part.text, rPos, found);
                alignFrom(i + 1, found, head);
                found = hiraCandidate.indexOf(needle, found + 1);
              }
              return;
            }
          }
          aligned.push(kanjiSegment(part.text, rPos, endRPos));
          rPos = endRPos;
        }
      }
      if (rPos === normCandidate.length) results.push(aligned);
    };

    alignFrom(0, 0, []);
    if (results.length === 0) return null;
    if (results.length === 1) return results[0];
    // Prefer the alignment whose kanji readings match the most known dictionary readings,
    // keeping the earliest (previous greedy) alignment on ties.
    let best = results[0];
    let bestScore = scoreKnownKanjiReadings(best);
    for (let r = 1; r < results.length; r++) {
      const score = scoreKnownKanjiReadings(results[r]);
      if (score > bestScore) {
        best = results[r];
        bestScore = score;
      }
    }
    return best;
  };

  // Try exact alignment against the full reading first (preserves spaces, slashes,
  // parentheses, and wave-dash anchors like "〜年〜組" or "男の 人"), then fall
  // back to primaryReading (strips trailing notes/alternate readings).
  const fullAligned = tryAlign(fullReading);
  if (fullAligned) return fullAligned;

  const primaryAligned = cleanReading !== fullReading ? tryAlign(cleanReading) : null;
  if (primaryAligned) return primaryAligned;

  // Paired vocab cards with delimiter-separated readings (e.g. "隅 と 角" + "すみ / かど",
  // "涼しい・暖かい" + "すずしい / あたたかい", "夫／主人" + "おっと・しゅじん",
  // "暑い、寒い" + "あつい、さむい（note）") or shared-reading homophone pairs
  // (e.g. "暑い、熱い" + "あつい", "治る／直る" + "なおる"): align each sub-word against its
  // reading while preserving numeric/irregular pairs ("1日／2日", "2、3日").
  const readingCore = fullReading.replace(/[（(][^）)]*[）)]/g, "").trim();
  const readingParts = readingCore
    .split(/\s*[/／・、]\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (readingParts.length >= 2) {
    for (const sepRe of [/(\s+と\s+)/, /(\s*・\s*)/, /(\s*[/／]\s*)/, /(\s*、\s*)/]) {
      const tokens = word.split(sepRe);
      const wordParts = tokens.filter((_, idx) => idx % 2 === 0);
      if (
        wordParts.length === readingParts.length &&
        wordParts.every((p) => p.length > 0 && !/^[0-9０-９]/.test(p))
      ) {
        const merged: RubySegment[] = [];
        for (let idx = 0; idx < tokens.length; idx++) {
          if (idx % 2 === 1) {
            merged.push({ text: tokens[idx] });
          } else {
            const subIdx = idx / 2;
            merged.push(
              ...segmentWordWithReading(
                wordParts[subIdx],
                readingParts[subIdx],
                studiedKanji,
                masteredWords,
                showAll
              )
            );
          }
        }
        return merged;
      }
    }
  } else if (readingParts.length === 1 && !/[・、\/／]/.test(readingCore)) {
    const sharedReading = cleanReading || readingParts[0];
    for (const sepRe of [/(\s*[/／]\s*)/, /(\s*・\s*)/, /(\s*、\s*)/]) {
      const tokens = word.split(sepRe);
      const wordParts = tokens.filter((_, idx) => idx % 2 === 0);
      if (
        wordParts.length >= 2 &&
        wordParts.every((p) => p.length > 0 && KANJI_CHAR_RE.test(p) && !/^[0-9０-９]/.test(p))
      ) {
        const merged: RubySegment[] = [];
        for (let idx = 0; idx < tokens.length; idx++) {
          if (idx % 2 === 1) {
            merged.push({ text: tokens[idx] });
          } else {
            const subIdx = idx / 2;
            merged.push(
              ...segmentWordWithReading(
                wordParts[subIdx],
                sharedReading,
                studiedKanji,
                masteredWords,
                showAll
              )
            );
          }
        }
        return merged;
      }
    }
  }

  // Fallback: attach reading over the whole word if alignment differed
  const fallbackReading = /[\/／・、]/.test(fullReading)
    ? fullReading.replace(/\s*[（(][^）)]*[）)]/g, "").trim()
    : cleanReading || fullReading;
  return [{ text: word, furigana: fallbackReading || fullReading }];
}

const KANJI_READ_RUBY_TOKEN_RE = /([\u4E00-\u9FFF々]+)\[([^\]]+)\]/g;

/**
 * Segment a Kanji read card word so that:
 * - Studied kanji (in `studiedKanji`) NEVER receive furigana (regardless of word-level FSRS mastery).
 * - Unstudied kanji receive furigana ONLY on the individual unstudied kanji characters,
 *   never spoiling studied kanji in the same compound word.
 * - `々` (iteration mark) inherits the studied status of the preceding kanji character.
 *
 * Uses explicit per-kanji `kanjiRuby` (e.g. "天[てん]気[き]") when available, and falls back
 * to okurigana-aligned per-run segmentation (returning bare text whenever all kanji are studied).
 */
export function segmentKanjiReadWord(
  word: string,
  reading: string,
  studiedKanji: Set<string>,
  kanjiRuby?: string,
  showAll = false
): RubySegment[] {
  if (!word || !KANJI_CHAR_RE.test(word)) {
    return [{ text: word }];
  }

  if (!showAll && !hasUnstudiedKanji(word, studiedKanji)) {
    return [{ text: word }];
  }

  if (kanjiRuby && kanjiRuby.includes("[") && KANJI_READ_RUBY_TOKEN_RE.test(kanjiRuby)) {
    KANJI_READ_RUBY_TOKEN_RE.lastIndex = 0;
    const segments: RubySegment[] = [];
    let lastIndex = 0;
    let lastKanjiChar = "";
    let match: RegExpExecArray | null;

    while ((match = KANJI_READ_RUBY_TOKEN_RE.exec(kanjiRuby)) !== null) {
      if (match.index > lastIndex) {
        const plain = kanjiRuby.slice(lastIndex, match.index);
        segments.push({ text: plain });
      }
      const tokenKanji = match[1];
      const tokenFuri = match[2];

      let tokenHasUnstudied = false;
      for (const ch of tokenKanji) {
        if (ch === "々") {
          if (lastKanjiChar && !studiedKanji.has(lastKanjiChar)) {
            tokenHasUnstudied = true;
          }
        } else if (KANJI_CHAR_RE.test(ch)) {
          lastKanjiChar = ch;
          if (!studiedKanji.has(ch)) {
            tokenHasUnstudied = true;
          }
        }
      }

      if (showAll || tokenHasUnstudied) {
        segments.push({ text: tokenKanji, furigana: tokenFuri });
      } else {
        segments.push({ text: tokenKanji });
      }
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < kanjiRuby.length) {
      segments.push({ text: kanjiRuby.slice(lastIndex) });
    }

    // Merge adjacent plain segments for clean rendering
    const merged: RubySegment[] = [];
    for (const seg of segments) {
      const prev = merged[merged.length - 1];
      if (prev && !prev.furigana && !seg.furigana) {
        prev.text += seg.text;
      } else {
        merged.push({ ...seg });
      }
    }
    return merged;
  }

  // Fallback for future kanji-read cards without explicit kanjiRuby:
  // use character-level studiedKanji (never word-level masteredWords).
  return segmentWordWithReading(word, reading, studiedKanji, undefined, showAll);
}

/**
 * Curated reading dictionary for unstudied kanji compounds and verb/adjective stems
 * appearing across Japanese example sentences, nuance prompts, cloze cards, and transforms.
 * Entries map [surfaceKanjiOrKanjiPlusOkurigana] -> [kanjiPart, furigana].
 */
const SENTENCE_FURIGANA_ENTRIES: ReadonlyArray<readonly [string, string, string]> = [
  // Grammar terms & Lesson recap titles
  ["受け身形", "受け身形", "うけみけい"],
  ["立入禁止", "立入禁止", "たちいりきんし"],
  ["天気予報", "天気予報", "てんきよほう"],
  ["命令形", "命令形", "めいれいけい"],
  ["禁止形", "禁止形", "きんしけい"],
  ["辞書形", "辞書形", "じしょけい"],
  ["可能形", "可能形", "かのうけい"],
  ["意向形", "意向形", "いこうけい"],
  ["普通形", "普通形", "ふつうけい"],
  ["使役形", "使役形", "しえきけい"],
  ["尊敬語", "尊敬語", "そんけいご"],
  ["謙譲語", "謙譲語", "けんじょうご"],
  ["趣味", "趣味", "しゅみ"],
  ["意味", "意味", "いみ"],
  ["予約", "予約", "よやく"],
  ["健康", "健康", "けんこう"],
  ["連絡", "連絡", "れんらく"],
  ["安心", "安心", "あんしん"],
  ["約束", "約束", "やくそく"],
  ["拝見", "拝見", "はいけん"],
  ["踏む", "踏", "ふ"],
  ["踏まれ", "踏", "ふ"],
  ["飾っ", "飾", "かざ"],
  ["育て", "育", "そだ"],
  ["調べ", "調", "しら"],
  ["手伝っ", "手伝", "てつだ"],
  ["参る", "参", "まい"],
  ["申す", "申", "もう"],
  ["止める", "止", "と"],
  ["止めろ", "止", "と"],
  ["触れ", "触", "さわ"],
  ["触る", "触", "さわ"],

  // Multi-kanji compounds & phrases (longest first matched dynamically)
  ["日本語能力試験", "日本語能力試験", "にほんごのうりょくしけん"],
  ["電話番号", "電話番号", "でんわばんごう"],
  ["図書館", "図書館", "としょかん"],
  ["美術館", "美術館", "びじゅつかん"],
  ["郵便局", "郵便局", "ゆうびんきょく"],
  ["会議室", "会議室", "かいぎしつ"],
  ["予定表", "予定表", "よていひょう"],
  ["工事中", "工事中", "こうじちゅう"],
  ["使用中", "使用中", "しようちゅう"],
  ["料理中", "料理中", "りょうりちゅう"],
  ["旅行中", "旅行中", "りょこうちゅう"],
  ["旅行先", "旅行先", "りょこうさき"],
  ["富士山", "富士山", "ふじさん"],
  ["宅配便", "宅配便", "たくはいびん"],
  ["地下鉄", "地下鉄", "ちかてつ"],
  ["自転車", "自転車", "じてんしゃ"],
  ["月曜日", "月曜日", "げつようび"],
  ["金曜日", "金曜日", "きんようび"],
  ["非常口", "非常口", "ひじょうぐち"],
  ["お手洗い", "お手洗い", "おてあらい"],
  ["手洗い", "手洗い", "てあらい"],
  ["年寄り", "年寄", "としよ"],
  ["一度", "一度", "いちど"],
  ["何度", "何度", "なんど"],
  ["今度", "今度", "こんど"],
  ["時間", "時間", "じかん"],
  ["勉強", "勉強", "べんきょう"],
  ["不便", "不便", "ふべん"],
  ["予定", "予定", "よてい"],
  ["予習", "予習", "よしゅう"],
  ["以内", "以内", "いない"],
  ["交番", "交番", "こうばん"],
  ["京都", "京都", "きょうと"],
  ["仕事", "仕事", "しごと"],
  ["会議", "会議", "かいぎ"],
  ["体験", "体験", "たいけん"],
  ["作文", "作文", "さくぶん"],
  ["全部", "全部", "ぜんぶ"],
  ["公園", "公園", "こうえん"],
  ["内容", "内容", "ないよう"],
  ["写真", "写真", "しゃしん"],
  ["切符", "切符", "きっぷ"],
  ["単語", "単語", "たんご"],
  ["去年", "去年", "きょねん"],
  ["友達", "友達", "ともだち"],
  ["私達", "私達", "わたしたち"],
  ["地震", "地震", "じしん"],
  ["場所", "場所", "ばしょ"],
  ["大事", "大事", "だいじ"],
  ["大阪", "大阪", "おおさか"],
  ["子供", "子供", "こども"],
  ["小説", "小説", "しょうせつ"],
  ["市場", "市場", "いちば"],
  ["廊下", "廊下", "ろうか"],
  ["弱火", "弱火", "よわび"],
  ["心配", "心配", "しんぱい"],
  ["手紙", "手紙", "てがみ"],
  ["抹茶", "抹茶", "まっちゃ"],
  ["授業", "授業", "じゅぎょう"],
  ["故障", "故障", "こしょう"],
  ["散歩", "散歩", "さんぽ"],
  ["料理", "料理", "りょうり"],
  ["旅行", "旅行", "りょこう"],
  ["旅館", "旅館", "りょかん"],
  ["映画", "映画", "えいが"],
  ["昨日", "昨日", "きのう"],
  ["一昨日", "一昨日", "おととい"],
  ["八百屋", "八百屋", "やおや"],
  ["下さい", "下", "くだ"],
  ["下さる", "下", "くだ"],
  ["下さっ", "下", "くだ"],
  ["今何時", "今何時", "いまなんじ"],
  ["毎月", "毎月", "まいつき"],
  ["今何を", "今何", "いまなに"],
  ["今何が", "今何", "いまなに"],
  ["最後", "最後", "さいご"],
  ["最近", "最近", "さいきん"],
  ["本屋", "本屋", "ほんや"],
  ["東京", "東京", "とうきょう"],
  ["機械", "機械", "きかい"],
  ["残業", "残業", "ざんぎょう"],
  ["毎晩", "毎晩", "まいばん"],
  ["海外", "海外", "かいがい"],
  ["渋滞", "渋滞", "じゅうたい"],
  ["温泉", "温泉", "おんせん"],
  ["準備", "準備", "じゅんび"],
  ["漢字", "漢字", "かんじ"],
  ["睡眠", "睡眠", "すいみん"],
  ["確認", "確認", "かくにん"],
  ["祖母", "祖母", "そぼ"],
  ["簡単", "簡単", "かんたん"],
  ["結婚", "結婚", "けっこん"],
  ["自分", "自分", "じぶん"],
  ["英語", "英語", "えいご"],
  ["荷物", "荷物", "にもつ"],
  ["記事", "記事", "きじ"],
  ["試験", "試験", "しけん"],
  ["説明", "説明", "せつめい"],
  ["財布", "財布", "さいふ"],
  ["辞書", "辞書", "じしょ"],
  ["返信", "返信", "へんしん"],
  ["週末", "週末", "しゅうまつ"],
  ["道具", "道具", "どうぐ"],
  ["違反", "違反", "いはん"],
  ["部屋", "部屋", "へや"],
  ["部長", "部長", "ぶちょう"],
  ["野菜", "野菜", "やさい"],
  ["面接", "面接", "めんせつ"],
  ["音楽", "音楽", "おんがく"],
  ["風邪", "風邪", "かぜ"],
  ["ご飯", "飯", "はん"],
  ["夕飯", "夕飯", "ゆうはん"],
  ["昼飯", "昼飯", "ひるめし"],
  ["お宅", "宅", "たく"],
  ["お花屋", "花屋", "はなや"],
  ["パン屋", "屋", "や"],
  ["案内", "案内", "あんない"],
  ["役に", "役", "やく"],
  ["お願", "願", "ねが"],
  // Common single-kanji & okurigana-anchored verbs/adjectives/nouns
  ["降り", "降", "ふ"],
  ["降る", "降", "ふ"],
  ["降っ", "降", "ふ"],
  ["乗る", "乗", "の"],
  ["乗り", "乗", "の"],
  ["乗っ", "乗", "の"],
  ["借り", "借", "か"],
  ["助け", "助", "たす"],
  ["取る", "取", "と"],
  ["取り", "取", "と"],
  ["取っ", "取", "と"],
  ["受け", "受", "う"],
  ["合う", "合", "あ"],
  ["合い", "合", "あ"],
  ["合っ", "合", "あ"],
  ["変わ", "変", "か"],
  ["変え", "変", "か"],
  ["好き", "好", "す"],
  ["寝る", "寝", "ね"],
  ["寝ま", "寝", "ね"],
  ["寝た", "寝", "ね"],
  ["寝て", "寝", "ね"],
  ["届き", "届", "とど"],
  ["届く", "届", "とど"],
  ["届け", "届", "とど"],
  ["届い", "届", "とど"],
  ["急ぐ", "急", "いそ"],
  ["急ぎ", "急", "いそ"],
  ["急い", "急", "いそ"],
  ["急げ", "急", "いそ"],
  ["慌て", "慌", "あわ"],
  ["押す", "押", "お"],
  ["押し", "押", "お"],
  ["押せ", "押", "お"],
  ["捨て", "捨", "す"],
  ["換え", "換", "か"],
  ["撮る", "撮", "と"],
  ["撮り", "撮", "と"],
  ["撮っ", "撮", "と"],
  ["暮ら", "暮", "く"],
  ["柔ら", "柔", "やわ"],
  ["楽し", "楽", "たの"],
  ["治る", "治", "なお"],
  ["治り", "治", "なお"],
  ["治っ", "治", "なお"],
  ["浴び", "浴", "あ"],
  ["消す", "消", "け"],
  ["消し", "消", "け"],
  ["消え", "消", "き"],
  ["組み", "組", "く"],
  ["置く", "置", "お"],
  ["置き", "置", "お"],
  ["置い", "置", "お"],
  ["譲る", "譲", "ゆず"],
  ["譲り", "譲", "ゆず"],
  ["譲っ", "譲", "ゆず"],
  ["贈る", "贈", "おく"],
  ["贈り", "贈", "おく"],
  ["贈っ", "贈", "おく"],
  ["転ぶ", "転", "ころ"],
  ["転び", "転", "ころ"],
  ["転ん", "転", "ころ"],
  ["返す", "返", "かえ"],
  ["返し", "返", "かえ"],
  ["迷う", "迷", "まよ"],
  ["迷い", "迷", "まよ"],
  ["迷っ", "迷", "まよ"],
  ["送る", "送", "おく"],
  ["送り", "送", "おく"],
  ["送っ", "送", "おく"],
  ["連れ", "連", "つ"],
  ["進む", "進", "すす"],
  ["進み", "進", "すす"],
  ["進ん", "進", "すす"],
  ["運ぶ", "運", "はこ"],
  ["運び", "運", "はこ"],
  ["運ん", "運", "はこ"],
  ["過ぎ", "過", "す"],
  ["釣る", "釣", "つ"],
  ["釣り", "釣", "つ"],
  ["難し", "難", "むずか"],
  ["初め", "初", "はじ"],
  ["別れ", "別", "わか"],
  ["覚え", "覚", "おぼ"],
  ["読み", "読", "よ"],
  ["読む", "読", "よ"],
  ["読ん", "読", "よ"],
  ["買い", "買", "か"],
  ["買う", "買", "か"],
  ["買っ", "買", "か"],
  ["伝え", "伝", "つた"],
  ["外し", "外", "はず"],
  ["外す", "外", "はず"],
  ["外さ", "外", "はず"],
  ["外せ", "外", "はず"],
  ["外そ", "外", "はず"],
  ["外れ", "外", "はず"],
  ["逃げ", "逃", "に"],
  ["騒ぐ", "騒", "さわ"],
  ["騒ぎ", "騒", "さわ"],
  ["騒い", "騒", "さわ"],
  ["諦め", "諦", "あきら"],
  ["拾う", "拾", "ひろ"],
  ["拾い", "拾", "ひろ"],
  ["拾っ", "拾", "ひろ"],
  ["違う", "違", "ちが"],
  ["違い", "違", "ちが"],
  ["違っ", "違", "ちが"],
  ["負け", "負", "ま"],
  ["勝つ", "勝", "か"],
  ["勝ち", "勝", "か"],
  ["勝っ", "勝", "か"],
  ["晴れ", "晴", "は"],
  ["曇る", "曇", "くも"],
  ["曇り", "曇", "くも"],
  ["曇っ", "曇", "くも"],
  ["吹く", "吹", "ふ"],
  ["吹き", "吹", "ふ"],
  ["吹い", "吹", "ふ"],
  ["冷え", "冷", "ひ"],
  ["温め", "温", "あたた"],
  ["続け", "続", "つづ"],
  ["見つけ", "見", "み"],
  // Standalone single-kanji nouns
  ["体", "体", "からだ"],
  ["傘", "傘", "かさ"],
  ["国", "国", "くに"],
  ["塩", "塩", "しお"],
  ["壁", "壁", "かべ"],
  ["声", "声", "こえ"],
  ["家", "家", "いえ"],
  ["寮", "寮", "りょう"],
  ["庭", "庭", "にわ"],
  ["席", "席", "せき"],
  ["曲", "曲", "きょく"],
  ["机", "机", "つくえ"],
  ["橋", "橋", "はし"],
  ["次", "次", "つぎ"],
  ["歯", "歯", "は"],
  ["海", "海", "うみ"],
  ["熱", "熱", "ねつ"],
  ["物", "物", "もの"],
  ["猫", "猫", "ねこ"],
  ["私", "私", "わたし"],
  ["窓", "窓", "まど"],
  ["紙", "紙", "かみ"],
  ["絵", "絵", "え"],
  ["茶", "茶", "ちゃ"],
  ["薬", "薬", "くすり"],
  ["袋", "袋", "ふくろ"],
  ["角", "角", "かど"],
  ["鍵", "鍵", "かぎ"],
  ["隅", "隅", "すみ"],
  ["靴", "靴", "くつ"],
  ["音", "音", "おと"],
  ["風", "風", "かぜ"],
  ["鳥", "鳥", "とり"],
  ["時", "時", "とき"],
  ["回", "回", "かい"],
  ["個", "個", "こ"],
  ["度", "度", "ど"],
  ["案", "案", "あん"],
  ["別", "別", "べつ"],
  ["変", "変", "へん"],
  ["明日", "明日", "あした"],
  ["本当", "本当", "ほんとう"],
  ["助か", "助", "たす"],
  ["見に", "見", "み"],
  ["佐藤", "佐藤", "さとう"],
  ["来な", "来", "こ"],
  ["来ま", "来", "き"],
  ["来て", "来", "き"],
  ["来た", "来", "き"],
  ["来ら", "来", "こ"],
  ["来れば", "来", "く"],
  ["来れる", "来", "こ"],
  ["祭り", "祭", "まつ"],
  ["録音", "録音", "ろくおん"],
  ["見え", "見", "み"],
  ["学ぶ", "学", "まな"],
  ["学び", "学", "まな"],
  ["学ん", "学", "まな"],
  ["始ま", "始", "はじ"],
  ["面白い", "面白", "おもしろ"],
  ["面白く", "面白", "おもしろ"],
  ["面白かっ", "面白", "おもしろ"],
  ["暖かい", "暖", "あたた"],
  ["暖かく", "暖", "あたた"],
  ["暖かかっ", "暖", "あたた"],
  ["温かい", "温", "あたた"],
  ["温かく", "温", "あたた"],
  ["温かかっ", "温", "あたた"],
  ["乗り場", "乗り場", "のりば"],
  ["込んで", "込", "こ"],
  ["込ん", "込", "こ"],
  ["引っ越", "引っ越", "ひっこ"],
  ["探し", "探", "さが"],
  ["探す", "探", "さが"],
  ["探せ", "探", "さが"],
  ["地域", "地域", "ちいき"],
  ["覚め", "覚", "さ"],
  ["奈良", "奈良", "なら"],
  ["新鮮", "新鮮", "しんせん"],
  ["時代", "時代", "じだい"],
  ["鈴木", "鈴木", "すずき"],
  ["降り続い", "降り続", "ふりつづ"],
  ["続い", "続", "つづ"],
  ["描く", "描", "か"],
  ["描き", "描", "か"],
  ["描い", "描", "か"],
  ["源氏物語", "源氏物語", "げんじものがたり"],
  ["紫式部", "紫式部", "むらさきしきぶ"],
  ["選び", "選", "えら"],
  ["選ん", "選", "えら"],
  ["選ぶ", "選", "えら"],
  ["海辺", "海辺", "うみべ"],
  ["聴い", "聴", "き"],
  ["聴き", "聴", "き"],
  ["聴く", "聴", "き"],
  ["誰", "誰", "だれ"],
  ["戻し", "戻", "もど"],
  ["戻っ", "戻", "もど"],
  ["戻る", "戻", "もど"],
  ["真ん中", "真ん中", "まんなか"],
  ["一杯", "一杯", "いっぱい"],
  ["一緒", "一緒", "いっしょ"],
  ["造ら", "造", "つく"],
  ["造っ", "造", "つく"],
  ["造る", "造", "つく"],
  ["指", "指", "ゆび"],
  ["国際", "国際", "こくさい"],
  ["決め", "決", "き"],
  ["落とし", "落", "お"],
  ["落とす", "落", "お"],
  ["建て", "建", "た"],
  ["同僚", "同僚", "どうりょう"],
  ["牧場", "牧場", "ぼくじょう"],
  ["週間", "週間", "しゅうかん"],
  ["訪れ", "訪", "おとず"],
  ["昨夜", "昨夜", "さくや"],
  ["測っ", "測", "はか"],
  ["測り", "測", "はか"],
  ["測る", "測", "はか"],
  ["以下", "以下", "いか"],
  ["以上", "以上", "いじょう"],
  ["専攻", "専攻", "せんこう"],
  ["召し上が", "召し上", "めしあ"],
  ["挨拶", "挨拶", "あいさつ"],
  ["壊れ", "壊", "こわ"],
  ["方向", "方向", "ほうこう"],
  ["締め切り", "締め切", "しめき"],
  ["近づ", "近", "ちか"],
  ["入場料", "入場料", "にゅうじょうりょう"],
  ["冷や", "冷", "ひ"],
  ["昇っ", "昇", "のぼ"],
  ["昇る", "昇", "のぼ"],
  ["解消", "解消", "かいしょう"],
  ["丸の内", "丸の内", "まるのうち"],
  ["残っ", "残", "のこ"],
  ["残し", "残", "のこ"],
  ["残念", "残念", "ざんねん"],
  ["割れ", "割", "わ"],
  ["窓側", "窓側", "まどがわ"],
  ["似合", "似合", "にあ"],
  ["階", "階", "かい"],
  ["歳", "歳", "さい"],
  ["語", "語", "ご"],
  ["枚", "枚", "まい"],
  ["様", "様", "さま"],
  ["番", "番", "ばん"],
  ["前日", "前日", "ぜんじつ"],
  ["十時", "十時", "じゅうじ"],
  ["七時", "七時", "しちじ"],
  ["二回", "二回", "にかい"],
  ["駐車", "駐車", "ちゅうしゃ"],
  ["看板", "看板", "かんばん"],
  ["禁止", "禁止", "きんし"],
  ["今朝", "今朝", "けさ"],
  ["暑い", "暑", "あつ"],
  ["暑く", "暑", "あつ"],
  ["暑かっ", "暑", "あつ"],
  ["か月前", "月前", "げつまえ"],
  ["ご覧", "覧", "らん"],
  ["履い", "履", "は"],
  ["履き", "履", "は"],
  ["履く", "履", "は"],
  ["履け", "履", "は"],
  ["お土産", "土産", "みやげ"],
  ["土産", "土産", "みやげ"],
  ["目覚まし", "目覚", "めざ"],
  ["出身", "出身", "しゅっしん"],
  ["新宿", "新宿", "しんじゅく"],
  ["先輩", "先輩", "せんぱい"],
  ["沖縄", "沖縄", "おきなわ"],
  ["寝坊", "寝坊", "ねぼう"],
  ["参考書", "参考書", "さんこうしょ"],
  ["心地", "心地", "ごこち"],
  ["一晩中", "一晩中", "ひとばんじゅう"],
  ["箱根", "箱根", "はこね"],
  ["満員", "満員", "まんいん"],
  ["万年筆", "万年筆", "まんねんひつ"],
  ["博物館", "博物館", "はくぶつかん"],
  ["細かい", "細", "こま"],
  ["細かく", "細", "こま"],
  ["戻ります", "戻", "もど"],
  ["戻る", "戻", "もど"],
  ["戻って", "戻", "もど"],
  ["戻った", "戻", "もど"],
  ["叱られ", "叱", "しか"],
  ["叱る", "叱", "しか"],
  ["布", "布", "ぬの"],
  ["重すぎ", "重", "おも"],
  ["重い", "重", "おも"],
  ["重く", "重", "おも"],
  ["許して", "許", "ゆる"],
  ["許す", "許", "ゆる"],
  ["音声", "音声", "おんせい"],
  ["建築家", "建築家", "けんちくか"],
  ["建築", "建築", "けんちく"],
  ["設計", "設計", "せっけい"],
  ["打つ", "打", "う"],
  ["打って", "打", "う"],
  ["営業中", "営業中", "えいぎょうちゅう"],
  ["祝日", "祝日", "しゅくじつ"],
  ["新入社員", "新入社員", "しんにゅうしゃいん"],
  ["新入", "新入", "しんにゅう"],
  ["一日", "一日", "いちにち"],
  ["美味しい", "美味", "おい"],
  ["美味しく", "美味", "おい"],
  ["五人", "五人", "ごにん"],
  ["四人", "四人", "よにん"],
  ["二人", "二人", "ふたり"],
  ["一人", "一人", "ひとり"],
  ["お気に入り", "気に入", "きにい"],
  ["噛まれ", "噛", "か"],
  ["盗まれ", "盗", "ぬす"],
  ["肌寒い", "肌寒", "はだざむ"],
  ["鳴き", "鳴", "な"],
  ["声", "声", "こえ"],
  ["二匹", "二匹", "にひき"],
  ["人数分", "人数分", "にんずうぶん"],
  ["落とさ", "落", "お"],
  ["落として", "落", "お"],
  ["聴け", "聴", "き"],
  ["聴く", "聴", "き"],
  ["手続き", "手続", "てつづ"],
  ["試着", "試着", "しちゃく"],
  ["丁寧", "丁寧", "ていねい"],
  ["早退", "早退", "そうたい"],
  ["神戸", "神戸", "こうべ"],
  ["お風呂", "風呂", "ふろ"],
  ["風呂", "風呂", "ふろ"],
  ["大名", "大名", "だいみょう"],
  ["手術", "手術", "しゅじゅつ"],
  ["無事", "無事", "ぶじ"],
  ["電光掲示板", "電光掲示板", "でんこうけいじばん"],
  ["何番線", "何番線", "なんばんせん"],
  ["推薦状", "推薦状", "すいせんじょう"],
  ["真っ赤", "真っ赤", "まっか"],
  ["甘そう", "甘", "あま"],
  ["甘い", "甘", "あま"],
  ["短すぎ", "短", "みじか"],
  ["短い", "短", "みじか"],
  ["急な", "急", "きゅう"],
  ["本番", "本番", "ほんばん"],
  ["全国的", "全国的", "ぜんこくてき"],
  ["早めに", "早", "はや"],
  ["選ばせ", "選", "えら"],
  ["選ぶ", "選", "えら"],
  ["桜商事", "桜商事", "さくらしょうじ"],
  ["改めて", "改", "あらた"],
  ["五百円", "五百円", "ごひゃくえん"],
  ["六百円", "六百円", "ろっぴゃくえん"],
  ["五百", "五百", "ごひゃく"],
  ["四百年前", "四百年前", "よんひゃくねんまえ"],
  ["三千八百円", "三千八百円", "さんぜんはっぴゃくえん"],
  ["五年前", "五年前", "ごねんまえ"],
  ["一時間前", "一時間前", "いちじかんまえ"],
  ["二時間半", "二時間半", "にじかんはん"],
  ["今週末", "今週末", "こんしゅうまつ"],
  ["十二時", "十二時", "じゅうにじ"],
  ["見させ", "見", "み"],
  ["噛み", "噛", "か"],
  ["盗み", "盗", "ぬす"],
  ["高すぎ", "高", "たか"],
  ["気に入", "気に入", "きにい"],
  ["貯めて", "貯", "た"],
  ["例が", "例", "れい"],
  ["富士大学", "富士大学", "ふじだいがく"],
  ["靴売り場", "靴売り場", "くつうりば"],
  ["売り場", "売り場", "うりば"],
  ["結果", "結果", "けっか"],
  ["二台", "二台", "にだい"],
  ["五台", "五台", "ごだい"],
  ["渋谷", "渋谷", "しぶや"],
  ["納豆", "納豆", "なっとう"],
  ["近けれ", "近", "ちか"],
  ["近い", "近", "ちか"],
  ["混んで", "混", "こ"],
  ["週に", "週", "しゅう"],
  ["革靴", "革靴", "かわぐつ"],
  ["広そう", "広", "ひろ"],
  ["広い", "広", "ひろ"],
  ["噂", "噂", "うわさ"],
  ["運賃", "運賃", "うんちん"],
  ["その件", "件", "けん"],
  ["拝見", "拝見", "はいけん"],
  ["報告書", "報告書", "ほうこくしょ"],
  ["御社", "御社", "おんしゃ"],
  ["食後", "食後", "しょくご"],
  ["六時半", "六時半", "ろくじはん"],
  ["七時間", "七時間", "しちじかん"],
  ["15分", "分", "ふん"],
  ["30分", "分", "ぷん"],
  ["十一時", "十一時", "じゅういちじ"],
  ["九時", "九時", "くじ"],
  ["毎月一日", "毎月一日", "まいつきついたち"],
  ["熱い", "熱", "あつ"],
  ["熱く", "熱", "あつ"],
  ["熱かっ", "熱", "あつ"],
  ["降りて", "降", "お"],
  ["降りた", "降", "お"],
  ["降りな", "降", "お"],
  ["を降り", "降", "お"],
  ["で降り", "降", "お"],
  ["に通っ", "通", "かよ"],
  ["へ通っ", "通", "かよ"],
  ["を通っ", "通", "とお"],
  ["の方へ", "方", "ほう"],
  ["の方から", "方", "ほう"],
  ["降ろ", "降", "お"],
  ["二十分", "二十分", "にじゅっぷん"],
  ["三十分", "三十分", "さんじゅっぷん"],
  ["四十分", "四十分", "よんじゅっぷん"],
  ["五十分", "五十分", "ごじゅっぷん"],
  ["十分間", "十分間", "じゅっぷんかん"],
  ["あと十分", "十分", "じゅっぷん"],
  ["十分ほど", "十分", "じゅっぷん"],
  ["歩いて十分", "歩いて十分", "あるいてじゅっぷん"],
  ["十分くらい", "十分", "じゅっぷん"],
  ["十分ぐらい", "十分", "じゅっぷん"],
  ["十分かか", "十分", "じゅっぷん"],
  ["授業中", "授業中", "じゅぎょうちゅう"],
  ["午前中", "午前中", "ごぜんちゅう"],
  ["中学生", "中学生", "ちゅうがくせい"],
  ["中心", "中心", "ちゅうしん"],
  ["大・中・小", "大・中・小", "だい・ちゅう・しょう"],
  ["大、中、小", "大、中、小", "だい、ちゅう、しょう"],
  ["目覚まし時計", "目覚まし時計", "めざましどけい"],
  ["焼き魚", "焼き魚", "やきざかな"],
  ["生け花", "生け花", "いけばな"],
  ["痛み止め", "痛み止め", "いたみどめ"],
  ["鳴き声", "鳴き声", "なきごえ"],
  ["おとぎ話", "話", "ばなし"],
  ["押し葉", "押し葉", "おしば"],
  ["うま味", "味", "み"],
  ["七人の侍", "七人の侍", "しちにんのさむらい"],
  ["仕事帰り", "仕事帰り", "しごとがえり"],
  ["アルバイト帰り", "帰", "がえ"],
  ["立ち止", "立ち止", "たちど"],
  ["を行っ", "行", "おこな"],
  ["三種類", "三種類", "さんしゅるい"],
  ["提出", "提出", "ていしゅつ"],
  ["片付", "片付", "かたづ"],
  ["役立", "役立", "やくだ"],
  ["一階", "一階", "いっかい"],
  ["二階", "二階", "にかい"],
  ["三階", "三階", "さんがい"],
  ["四階", "四階", "よんかい"],
  ["五階", "五階", "ごかい"],
  ["何階", "何階", "なんがい"],
  ["何歳", "何歳", "なんさい"],
  ["二十歳", "二十歳", "はたち"],
  ["十八歳", "十八歳", "じゅうはっさい"],
  ["八十歳", "八十歳", "はちじゅっさい"],
  ["一個", "一個", "いっこ"],
  ["二個", "二個", "にこ"],
  ["三個", "三個", "さんこ"],
  ["四個", "四個", "よんこ"],
  ["五個", "五個", "ごこ"],
  ["十個", "十個", "じゅっこ"],
  ["何個", "何個", "なんこ"],
  ["何杯", "何杯", "なんばい"],
  ["何冊", "何冊", "なんさつ"],
  ["何匹", "何匹", "なんびき"],
  ["何足", "何足", "なんぞく"],
  ["何着", "何着", "なんちゃく"],
  ["何本", "何本", "なんぼん"],
  ["何枚", "何枚", "なんまい"],
  ["何台", "何台", "なんだい"],
  ["何軒", "何軒", "なんげん"],
  ["何週間", "何週間", "なんしゅうかん"],
  ...([
    ["何", "なん"],
    ["数", "すう"],
    ["一", "いち"],
    ["二", "に"],
    ["三", "さん"],
    ["四", "よ"],
    ["五", "ご"],
    ["六", "ろく"],
    ["七", "しち"],
    ["八", "はち"],
    ["九", "く"],
    ["十", "じゅう"],
  ] as const).flatMap(([num, read]): ReadonlyArray<[string, string, string]> => [
    [`${num}時間前`, `${num}時間前`, `${read}じかんまえ`],
    [`${num}時間後`, `${num}時間後`, `${read}じかんご`],
    [`${num}時間半`, `${num}時間半`, `${read}じかんはん`],
    [`${num}時間`, `${num}時間`, `${read}じかん`],
  ]),
  ["時間前", "時間前", "じかんまえ"],
  ["時間後", "時間後", "じかんご"],
  ["時間半", "時間半", "じかんはん"],
  ...([
    ["一", "いっ"],
    ["二", "に"],
    ["三", "さん"],
    ["四", "よん"],
    ["五", "ご"],
    ["六", "ろく"],
    ["七", "なな"],
    ["八", "はっ"],
    ["九", "きゅう"],
    ["十", "じゅっ"],
    ["何", "なん"],
    ["数", "すう"],
  ] as const).flatMap(([num, read]): ReadonlyArray<[string, string, string]> => [
    [`${num}週間前`, `${num}週間前`, `${read}しゅうかんまえ`],
    [`${num}週間後`, `${num}週間後`, `${read}しゅうかんご`],
    [`${num}週間`, `${num}週間`, `${read}しゅうかん`],
  ]),
  ["週間前", "週間前", "しゅうかんまえ"],
  ["週間後", "週間後", "しゅうかんご"],
  ["今年度", "今年度", "こんねんど"],
  ["昨年度", "昨年度", "さくねんど"],
  ["前年度", "前年度", "ぜんねんど"],
  ["年度", "年度", "ねんど"],
  ["年間", "年間", "ねんかん"],
  ["号室", "号室", "ごうしつ"],
  ["年生", "年生", "ねんせい"],
  ["割引き", "割引", "わりび"],
  ["割引く", "割引", "わりび"],
  ["割引い", "割引", "わりび"],
  ["割引か", "割引", "わりび"],
  ["割引け", "割引", "わりび"],
  ["割引こ", "割引", "わりび"],
  ["二日", "二日", "ふつか"],
  ["みそ汁", "汁", "しる"],
  ["洗濯機", "洗濯機", "せんたくき"],
  ["子犬", "子犬", "こいぬ"],
  ["虫", "虫", "むし"],
  ["長靴", "長靴", "ながぐつ"],
  ["運動靴", "運動靴", "うんどうぐつ"],
  ["制服", "制服", "せいふく"],
  ["水着", "水着", "みずぎ"],
  ["浴衣", "浴衣", "ゆかた"],
  ["二枚", "二枚", "にまい"],
  ["三枚", "三枚", "さんまい"],
  ["十五分", "十五分", "じゅうごふん"],
  ["皿", "皿", "さら"],
  ["今日中", "今日中", "きょうじゅう"],
  ["営業部", "営業部", "えいぎょうぶ"],
  ["一年中", "一年中", "いちねんじゅう"],
  ["四百", "四百", "よんひゃく"],
  ["七百", "七百", "ななひゃく"],
  ["二百円", "二百円", "にひゃくえん"],
  ["三百円", "三百円", "さんびゃくえん"],
  ["四百円", "四百円", "よんひゃくえん"],
  ["七百円", "七百円", "ななひゃくえん"],
  ["八百円", "八百円", "はっぴゃくえん"],
  ["九百円", "九百円", "きゅうひゃくえん"],
  ["二千", "二千", "にせん"],
  ["四千", "四千", "よんせん"],
  ["五千", "五千", "ごせん"],
  ["六千", "六千", "ろくせん"],
  ["七千", "七千", "ななせん"],
  ["八千", "八千", "はっせん"],
  ["九千", "九千", "きゅうせん"],
  ["二千円", "二千円", "にせんえん"],
  ["三千円", "三千円", "さんぜんえん"],
  ["四千円", "四千円", "よんせんえん"],
  ["五千円", "五千円", "ごせんえん"],
  ["六千円", "六千円", "ろくせんえん"],
  ["七千円", "七千円", "ななせんえん"],
  ["八千円", "八千円", "はっせんえん"],
  ["九千円", "九千円", "きゅうせんえん"],
  ["号車", "号車", "ごうしゃ"],
  ["軒家", "軒家", "けんや"],
  ["四百年", "四百年", "よんひゃくねん"],
  ...([
    ["一", "いっ"],
    ["二", "に"],
    ["三", "さん"],
    ["四", "よん"],
    ["五", "ご"],
    ["六", "ろっ"],
    ["七", "なな"],
    ["八", "はっ"],
    ["九", "きゅう"],
    ["十", "じゅっ"],
    ["何", "なん"],
    ["数", "すう"],
  ] as const).flatMap(([num, read]): ReadonlyArray<[string, string, string]> =>
    (["か月", "カ月", "ヶ月", "ヵ月"] as const).flatMap(
      (unit): ReadonlyArray<[string, string, string]> => [
        [`${num}${unit}前`, `${num}${unit}前`, `${read}かげつまえ`],
        [`${num}${unit}後`, `${num}${unit}後`, `${read}かげつご`],
        [`${num}${unit}間`, `${num}${unit}間`, `${read}かげつかん`],
        [`${num}${unit}`, `${num}${unit}`, `${read}かげつ`],
      ]
    )
  ),
  ["か月後", "月後", "げつご"],
  ["カ月後", "月後", "げつご"],
  ["ヶ月後", "月後", "げつご"],
  ["ヵ月後", "月後", "げつご"],
  ["か月間", "月間", "げつかん"],
  ["カ月間", "月間", "げつかん"],
  ["ヶ月間", "月間", "げつかん"],
  ["ヵ月間", "月間", "げつかん"],
  ["カ月前", "月前", "げつまえ"],
  ["ヶ月前", "月前", "げつまえ"],
  ["ヵ月前", "月前", "げつまえ"],
  ["か月", "月", "げつ"],
  ["カ月", "月", "げつ"],
  ["ヶ月", "月", "げつ"],
  ["ヵ月", "月", "げつ"],
  ["十一日", "十一日", "じゅういちにち"],
  ["十二日", "十二日", "じゅうににち"],
  ["十三日", "十三日", "じゅうさんにち"],
  ["十四日", "十四日", "じゅうよっか"],
  ["十五日", "十五日", "じゅうごにち"],
  ["十六日", "十六日", "じゅうろくにち"],
  ["十七日", "十七日", "じゅうしちにち"],
  ["十八日", "十八日", "じゅうはちにち"],
  ["十九日", "十九日", "じゅうくにち"],
  ["二十日", "二十日", "はつか"],
  ["二十一日", "二十一日", "にじゅういちにち"],
  ["二十二日", "二十二日", "にじゅうににち"],
  ["二十三日", "二十三日", "にじゅうさんにち"],
  ["二十四日", "二十四日", "にじゅうよっか"],
  ["二十五日", "二十五日", "にじゅうごにち"],
  ["二十六日", "二十六日", "にじゅうろくにち"],
  ["二十七日", "二十七日", "にじゅうしちにち"],
  ["二十八日", "二十八日", "にじゅうはちにち"],
  ["二十九日", "二十九日", "にじゅうくにち"],
  ["三十日", "三十日", "さんじゅうにち"],
  ["三十一日", "三十一日", "さんじゅういちにち"],
  ["指す", "指", "さ"],
  ["指し", "指", "さ"],
  ["指さ", "指", "さ"],
  ["（日）", "日", "にち"],
  ["（月）", "月", "げつ"],
  ["（火）", "火", "か"],
  ["（水）", "水", "すい"],
  ["（木）", "木", "もく"],
  ["（金）", "金", "きん"],
  ["（土）", "土", "ど"],
  ["を開い", "開", "ひら"],
  ["を開き", "開", "ひら"],
  ["を開く", "開", "ひら"],
  ["開かれ", "開", "ひら"],
  ["開い", "開", "あ"],
  ["開き", "開", "あ"],
  ["開く", "開", "あ"],
  ["空の", "空", "から"],
  ["お腹が空い", "お腹が空", "おなかがす"],
  ["お腹が空き", "お腹が空", "おなかがす"],
  ["お腹が空く", "お腹が空", "おなかがす"],
  ["腹が空い", "腹が空", "はらがす"],
  ["腹が空き", "腹が空", "はらがす"],
  ["腹が空く", "腹が空", "はらがす"],
  ["おなかが空い", "空", "す"],
  ["おなかが空き", "空", "す"],
  ["おなかが空く", "空", "す"],
  ["道は空い", "道は空", "みちはす"],
  ["道は空き", "道は空", "みちはす"],
  ["道は空く", "道は空", "みちはす"],
  ["道が空い", "道が空", "みちがす"],
  ["道が空き", "道が空", "みちがす"],
  ["道が空く", "道が空", "みちがす"],
  ["が空い", "空", "あ"],
  ["も空い", "空", "す"],
  ["空い", "空", "あ"],
  ["空き", "空", "あ"],
  ["空く", "空", "あ"],
  ["空け", "空", "あ"],
  ["量る", "量", "はか"],
  ["量り", "量", "はか"],
  ["量っ", "量", "はか"],
  ["量ら", "量", "はか"],
  ["が入れ", "入", "はい"],
  ["で入れ", "入", "はい"],
  ["後ほど", "後", "のち"],
  ["表す", "表", "あらわ"],
  ["表し", "表", "あらわ"],
  ["表さ", "表", "あらわ"],
  ["表せ", "表", "あらわ"],
  ["表そ", "表", "あらわ"],
  ["形容詞", "形容詞", "けいようし"],
  ["表を", "表", "ひょう"],
  ["表に書", "表に書", "ひょうにか"],
  ["小ぎつね", "小", "こ"],
  ["熱々", "熱々", "あつあつ"],
  ["ガス会社", "会社", "がいしゃ"],
  ["デザイン会社", "会社", "がいしゃ"],
  ["旅行会社", "旅行会社", "りょこうがいしゃ"],
  ["かぜ薬", "薬", "ぐすり"],
  ["風邪薬", "風邪薬", "かぜぐすり"],
  ["入り口", "入り口", "いりぐち"],
  ["間に合", "間に合", "まにあ"],
  ["間にあう", "間", "ま"],
  ["間にあい", "間", "ま"],
  ["間にあわ", "間", "ま"],
  ["間にあえ", "間", "ま"],
  ["間にあっ", "間", "ま"],
  ["間にあお", "間", "ま"],
  ["あっという間に", "間", "ま"],
  ["大笑い", "大笑い", "おおわらい"],
  ["十焼", "十焼", "とおや"],
  ["十覚", "十覚", "とおおぼ"],
  ["下りる", "下", "お"],
  ["下りて", "下", "お"],
  ["下りた", "下", "お"],
  ["下りな", "下", "お"],
  ["下りま", "下", "お"],
  ["何キロ", "何", "なん"],
  ["木漏れ日", "木漏れ日", "こもれび"],
  ["手描き", "手描き", "てがき"],
  ["手作り", "手作り", "てづくり"],
  ["手書き", "手書き", "てがき"],
  ["三日月", "三日月", "みかづき"],
  ["座布団", "座布団", "ざぶとん"],
  ["ゆうと君", "君", "くん"],
  ["〜君", "君", "くん"],
  ["古時計", "古時計", "ふるどけい"],
  ["夜明け", "夜明け", "よあけ"],
  ["何と", "何", "なん"],
  ["何の", "何", "なん"],
  ["自動", "自動", "じどう"],
  ["金なり", "金", "かね"],
  ["中", "中", "なか"],
  ["雨が", "雨", "あめ"],
  ["の末", "末", "すえ"],
  ["席を", "席", "せき"],
  ["来よう", "来", "こ"],
  ["来い", "来", "こ"],
  ["来させ", "来", "こ"],
  ["幸せ", "幸", "しあわ"],
  ["笑顔", "笑顔", "えがお"],
  ["普段", "普段", "ふだん"],
  ["地元", "地元", "じもと"],
  ["気温", "気温", "きおん"],
  ["改札", "改札", "かいさつ"],
  ["欠席", "欠席", "けっせき"],
  ["正確", "正確", "せいかく"],
  ["人間", "人間", "にんげん"],
  ["正直", "正直", "しょうじき"],
  ["久しぶり", "久", "ひさ"],
  ["少々", "少々", "しょうしょう"],
  ["辺り", "辺", "あた"],
  ["真っ白", "真っ白", "まっしろ"],
  ["年末", "年末", "ねんまつ"],
  ["目標", "目標", "もくひょう"],
  ["費用", "費用", "ひよう"],
  ["右上", "右上", "みぎうえ"],
  ["屋台", "屋台", "やたい"],
  ["社会学", "社会学", "しゃかいがく"],
  ["電気代", "電気代", "でんきだい"],
  ["ガス代", "代", "だい"],
  ["参加者", "参加者", "さんかしゃ"],
  ["細かい", "細", "こま"],
  ["細か", "細", "こま"],
  ["良い", "良", "よ"],
  ["良く", "良", "よ"],
  ["良かっ", "良", "よ"],
  ["良けれ", "良", "よ"],
  ["預かる", "預", "あず"],
  ["預かり", "預", "あず"],
  ["預かっ", "預", "あず"],
  ["預け", "預", "あず"],
  ["囲む", "囲", "かこ"],
  ["囲ま", "囲", "かこ"],
  ["囲み", "囲", "かこ"],
  ["囲ん", "囲", "かこ"],
  ["広がる", "広", "ひろ"],
  ["広がり", "広", "ひろ"],
  ["広がっ", "広", "ひろ"],
  ["備える", "備", "そな"],
  ["備え", "備", "そな"],
  ["替える", "替", "か"],
  ["替え", "替", "か"],
  ["驚く", "驚", "おどろ"],
  ["驚き", "驚", "おどろ"],
  ["驚い", "驚", "おどろ"],
  ["流れる", "流", "なが"],
  ["流れ", "流", "なが"],
  ["一時", "一時", "いちじ"],
  ["二時", "二時", "にじ"],
  ["三時", "三時", "さんじ"],
  ["八時", "八時", "はちじ"],
  ["三回", "三回", "さんかい"],
  ["横断歩道", "横断歩道", "おうだんほどう"],
  ["横断", "横断", "おうだん"],
  ["申込書", "申込書", "もうしこみしょ"],
  ["赤信号", "赤信号", "あかしんごう"],
  ["青信号", "青信号", "あおしんごう"],
  ["全員", "全員", "ぜんいん"],
  ["七時半", "七時半", "しちじはん"],
  ["九時前", "九時前", "くじまえ"],
  ["愛は", "愛", "あい"],
  ["愛を", "愛", "あい"],
  ["愛が", "愛", "あい"],
  ["愛する", "愛", "あい"],
  ["愛し", "愛", "あい"],
  ["永遠", "永遠", "えいえん"],
  ["毎週末", "毎週末", "まいしゅうまつ"],
  ["週末", "週末", "しゅうまつ"],
  ["時速", "時速", "じそく"],
  ["百キロ", "百", "ひゃく"],
  ["年をと", "年", "とし"],
  ["行事", "行事", "ぎょうじ"],
  ["決まる", "決", "き"],
  ["決まり", "決", "き"],
  ["決まっ", "決", "き"],
  ["決まら", "決", "き"],
  ["秘密", "秘密", "ひみつ"],
  ["上司", "上司", "じょうし"],
  ["命令", "命令", "めいれい"],
  ["従う", "従", "したが"],
  ["従わ", "従", "したが"],
  ["従い", "従", "したが"],
  ["従っ", "従", "したが"],
  ["撮影", "撮影", "さつえい"],
  ["食べ放題", "食べ放題", "たべほうだい"],
  ["飲み放題", "飲み放題", "のみほうだい"],
  ["放題", "放題", "ほうだい"],
  ["刑事", "刑事", "けいじ"],
  ["携帯", "携帯", "けいたい"],
];

interface DictEntry {
  match: string;
  kanjiPart: string;
  furigana: string;
  isDerivedStem?: boolean;
}

const VERB_MEANING_RE = /^(?:\([^)]*\)\s*)?to\s|\b,\s*to\s/i;
const VERB_HINT_RE = /\b(?:group\s+[i123]+|godan|ichidan|transitive|intransitive|verb)\b/i;

// Primary godan stems (negative/passive a-row, polite/conjunctive i-row, and te/ta stem)
const GODAN_PRIMARY_ENDINGS: Record<string, readonly string[]> = {
  う: ["わ", "い", "っ"],
  く: ["か", "き", "い"],
  ぐ: ["が", "ぎ", "い"],
  す: ["さ", "し"],
  つ: ["た", "ち", "っ"],
  ぬ: ["な", "に", "ん"],
  ぶ: ["ば", "び", "ん"],
  む: ["ま", "み", "ん"],
};

// Secondary godan stems (potential/conditional e-row and volitional o-row)
const GODAN_SECONDARY_ENDINGS: Record<string, readonly string[]> = {
  う: ["え", "お"],
  く: ["け", "こ"],
  ぐ: ["げ", "ご"],
  す: ["せ", "そ"],
  つ: ["て", "と"],
  ぬ: ["ね", "の"],
  ぶ: ["べ", "ぼ"],
  む: ["め", "も"],
};

// Map masu-stem trailing i-row kana back to dictionary ending for 〜ます vocab entries
const MASU_I_TO_DICT: Record<string, string> = {
  い: "う",
  き: "く",
  ぎ: "ぐ",
  し: "す",
  ち: "つ",
  に: "ぬ",
  び: "ぶ",
  み: "む",
  り: "る",
};

// Common JLPT godan verbs ending in -iru / -eru
const GODAN_RU_EXCEPTIONS = new Set([
  "帰る",
  "入る",
  "走る",
  "知る",
  "切る",
  "要る",
  "減る",
  "滑る",
  "喋る",
  "蹴る",
  "限る",
  "握る",
  "焦る",
  "参る",
  "散る",
  "照る",
  "練る",
  "混じる",
  "裏切る",
  "遮る",
]);

const ICHIDAN_PRE_RU = new Set(
  Array.from("いきしちにひみりぎじぢびぴえけせてねへめれげぜでべぺ")
);

// Anchors for 1-mora ichidan verbs with no okurigana (e.g. 見る, 寝る, 着る, 出る)
const ICHIDAN_BARE_PRIMARY_SUFFIXES = ["ま", "て", "た", "な", "ら", "よ", "れ", "ろ", "ず"];

/**
 * Derive conjugated verb stems (primary + secondary) from a dictionary-form or 〜ます
 * Japanese verb so conjugated sentences (話している, 持った, 行きます, 飲んで, etc.)
 * receive accurate furigana on the kanji stem without per-verb hardcoding.
 */
function deriveVerbStems(params: {
  word: string;
  kanjiPart: string;
  suffix: string;
  reading: string;
  meaning: string;
  askHint?: string;
}): { primary: string[]; secondary: string[] } {
  const { word, kanjiPart, reading, meaning, askHint } = params;
  let { suffix } = params;
  if (!suffix || suffix.endsWith("する") || word.endsWith("来る")) {
    return { primary: [], secondary: [] };
  }

  let normalizedWord = word;
  let normalizedReading = reading;
  const isMasuEntry = suffix.endsWith("ます");

  if (isMasuEntry) {
    const stemSuffix = suffix.slice(0, -2);
    const stemReading = reading.slice(0, -2);
    if (!stemSuffix) {
      // Bare kanji + ます (e.g. 見ます): treat as bare ichidan
      return {
        primary: ICHIDAN_BARE_PRIMARY_SUFFIXES.map((e) => `${kanjiPart}${e}`),
        secondary: [],
      };
    }
    const lastI = stemSuffix.slice(-1);
    const mappedDict = MASU_I_TO_DICT[lastI];
    if (mappedDict) {
      suffix = `${stemSuffix.slice(0, -1)}${mappedDict}`;
      normalizedWord = `${kanjiPart}${suffix}`;
      normalizedReading = `${stemReading.slice(0, -1)}${mappedDict}`;
    } else {
      // e-row masu stem (e.g. 食べます -> 食べ)
      return { primary: [`${kanjiPart}${stemSuffix}`], secondary: [] };
    }
  } else if (!VERB_MEANING_RE.test(meaning) && !VERB_HINT_RE.test(askHint ?? "")) {
    // Automatically derive i-adjective conjugated stems (e.g. 多い -> 多く / 多かっ / 多けれ / 多さ / 多すぎ)
    if (
      suffix === "い" ||
      suffix === "しい" ||
      suffix === "かい" ||
      suffix === "きい" ||
      suffix === "さい" ||
      suffix === "ない" ||
      suffix === "らい" ||
      suffix === "るい" ||
      suffix === "ろい" ||
      suffix === "たい" ||
      (/^[ぁ-ゖ]{3,5}$/.test(suffix) && (suffix.endsWith("しい") || suffix.endsWith("かい")))
    ) {
      const stemBase = suffix.slice(0, -1);
      return {
        primary: [
          `${kanjiPart}${stemBase}く`,
          `${kanjiPart}${stemBase}かっ`,
          `${kanjiPart}${stemBase}けれ`,
        ],
        secondary: [`${kanjiPart}${stemBase}さ`, `${kanjiPart}${stemBase}すぎ`],
      };
    }
    return { primary: [], secondary: [] };
  }

  const last = suffix.slice(-1);
  const okuri = suffix.slice(0, -1);

  if (last in GODAN_PRIMARY_ENDINGS) {
    const primaryEndings =
      normalizedWord === "行く" || normalizedWord.endsWith("行く")
        ? ["か", "き", "っ"]
        : GODAN_PRIMARY_ENDINGS[last];
    const secondaryEndings = GODAN_SECONDARY_ENDINGS[last] ?? [];
    return {
      primary: primaryEndings.map((e) => `${kanjiPart}${okuri}${e}`),
      secondary: secondaryEndings.map((e) => `${kanjiPart}${okuri}${e}`),
    };
  }

  if (last === "る") {
    const preRu = normalizedReading.slice(0, -1).slice(-1);
    const isIchidan =
      ICHIDAN_PRE_RU.has(preRu) && !GODAN_RU_EXCEPTIONS.has(normalizedWord);
    if (isIchidan) {
      return {
        primary:
          okuri.length > 0
            ? [`${kanjiPart}${okuri}`]
            : ICHIDAN_BARE_PRIMARY_SUFFIXES.map((e) => `${kanjiPart}${e}`),
        secondary: [],
      };
    }
    return {
      primary: ["ら", "り", "っ"].map((e) => `${kanjiPart}${okuri}${e}`),
      secondary: ["れ", "ろ"].map((e) => `${kanjiPart}${okuri}${e}`),
    };
  }

  return { primary: [], secondary: [] };
}

let cachedDict: DictEntry[] | null = null;

function getSentenceDict(): DictEntry[] {
  if (cachedDict) return cachedDict;
  const map = new Map<string, DictEntry>();
  const primaryVerbStems: DictEntry[] = [];
  const secondaryVerbStems: DictEntry[] = [];

  // 1. Auto-harvest all JP vocab & kanji_read items from SEED_STUDY_ITEMS
  for (const item of SEED_STUDY_ITEMS) {
    if (
      item.language !== "JP" ||
      (item.exerciseType !== "vocab" && item.exerciseType !== "kanji_read")
    ) {
      continue;
    }
    const p = item.payload as VocabPayload;
    const word = p.word;
    const reading = primaryReading(p.reading);
    if (!word || !reading || !KANJI_CHAR_RE.test(word)) continue;

    // Single kanji run with optional prefix/suffix okurigana
    const runs = [...word.matchAll(KANJI_RUN_RE)];
    if (runs.length === 1) {
      const m = runs[0];
      const idx = m.index ?? 0;
      const prefix = word.slice(0, idx);
      const suffix = word.slice(idx + m[0].length);
      const hiraReading = katakanaToHiragana(reading);
      const hiraPrefix = katakanaToHiragana(prefix);
      const hiraSuffix = katakanaToHiragana(suffix);
      if (hiraReading.startsWith(hiraPrefix) && hiraReading.endsWith(hiraSuffix)) {
        const furi = reading.slice(prefix.length, reading.length - suffix.length);
        if (furi) {
          // Index full word first (more specific) and bare kanji run if multi-kanji
          map.set(word, { match: word, kanjiPart: m[0], furigana: furi });
          if (m[0].length >= 2 && !map.has(m[0])) {
            map.set(m[0], { match: m[0], kanjiPart: m[0], furigana: furi });
          }

          // Automatically derive conjugated verb stems when there is no prefix
          if (!prefix && suffix) {
            const derived = deriveVerbStems({
              word,
              kanjiPart: m[0],
              suffix,
              reading,
              meaning: p.meaning,
              askHint: p.askHint,
            });
            for (const stem of derived.primary) {
              primaryVerbStems.push({ match: stem, kanjiPart: m[0], furigana: furi, isDerivedStem: true });
            }
            for (const stem of derived.secondary) {
              secondaryVerbStems.push({ match: stem, kanjiPart: m[0], furigana: furi, isDerivedStem: true });
            }
          }
        }
      }
    }
  }

  // Register derived verb stems in two passes (primary stems before secondary e/o stems)
  // without ever overwriting exact vocab entries.
  for (const entry of primaryVerbStems) {
    if (!map.has(entry.match)) {
      map.set(entry.match, entry);
    }
  }
  for (const entry of secondaryVerbStems) {
    if (!map.has(entry.match)) {
      map.set(entry.match, entry);
    }
  }

  // 2. Layer curated sentence entries (takes precedence for edge cases)
  for (const [match, kanjiPart, furigana] of SENTENCE_FURIGANA_ENTRIES) {
    map.set(match, { match, kanjiPart, furigana });
  }

  // Longest match first
  cachedDictByMatch = map;
  cachedDict = [...map.values()].sort((a, b) => b.match.length - a.match.length);
  cachedDictStartChars = new Set(cachedDict.map((entry) => entry.match[0]));
  return cachedDict;
}

let cachedDictStartChars: Set<string> | null = null;
let cachedDictByMatch: Map<string, DictEntry> | null = null;

function getSentenceDictStartChars(): Set<string> {
  if (!cachedDictStartChars) {
    getSentenceDict();
  }
  return cachedDictStartChars!;
}

function getSentenceDictByMatch(): Map<string, DictEntry> {
  if (!cachedDictByMatch) {
    getSentenceDict();
  }
  return cachedDictByMatch!;
}

// Inline ruby tokens accept CJK Ext-A, compatibility ideographs, 々, and 〆 (matching formation-drill.ts).
const INLINE_KANJI_CHAR_RE = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF〆]/;
const INLINE_RUBY_TOKEN_RE = /([\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF々〆]+)\[([^\]]+)\]/g;

/**
 * Annotate a Japanese sentence with furigana.
 * - When `showAll` is true, every kanji gets furigana.
 * - When `masteredWords` is provided, furigana hides only on mastered words
 *   and their verb/adjective conjugations.
 * - Otherwise falls back to character-level `studiedKanji` (BKB).
 */
export function annotateJapaneseParts(
  parts: readonly string[],
  studiedKanji: Set<string>,
  showAll = false,
  masteredWords?: MasteredJapaneseWords
): RubySegment[] {
  const hasInlineRuby = parts.some((p) => {
    if (!p.includes("[")) return false;
    INLINE_RUBY_TOKEN_RE.lastIndex = 0;
    const hit = INLINE_RUBY_TOKEN_RE.test(p);
    INLINE_RUBY_TOKEN_RE.lastIndex = 0;
    return hit;
  });
  if (!hasInlineRuby) {
    const joined = parts.join("");
    if (!joined) return [{ text: "" }];
    return annotatePlainJapaneseText(joined, studiedKanji, showAll, masteredWords);
  }

  const plainParts: string[] = [];
  const rawExplicitSpans: Array<{
    start: number;
    end: number;
    kanji: string;
    furigana: string;
    tokenHasUnstudied: boolean;
  }> = [];
  let plainOffset = 0;
  let lastKanjiChar = "";

  for (const part of parts) {
    INLINE_RUBY_TOKEN_RE.lastIndex = 0;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = INLINE_RUBY_TOKEN_RE.exec(part)) !== null) {
      if (match.index > lastIndex) {
        const gap = part.slice(lastIndex, match.index);
        for (const ch of gap) {
          if (INLINE_KANJI_CHAR_RE.test(ch)) {
            lastKanjiChar = ch;
          }
        }
        plainParts.push(gap);
        plainOffset += gap.length;
      }
      const kanji = match[1];
      const furigana = match[2];
      let tokenHasUnstudied = false;
      for (const ch of kanji) {
        if (ch === "々") {
          if (lastKanjiChar && !studiedKanji.has(lastKanjiChar)) {
            tokenHasUnstudied = true;
          }
        } else if (INLINE_KANJI_CHAR_RE.test(ch)) {
          lastKanjiChar = ch;
          if (!studiedKanji.has(ch)) {
            tokenHasUnstudied = true;
          }
        }
      }
      const spanStart = plainOffset;
      const spanEnd = spanStart + kanji.length;
      rawExplicitSpans.push({
        start: spanStart,
        end: spanEnd,
        kanji,
        furigana,
        tokenHasUnstudied,
      });
      plainParts.push(kanji);
      plainOffset = spanEnd;
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < part.length) {
      const tail = part.slice(lastIndex);
      for (const ch of tail) {
        if (INLINE_KANJI_CHAR_RE.test(ch)) {
          lastKanjiChar = ch;
        }
      }
      plainParts.push(tail);
      plainOffset += tail.length;
    }
  }

  const plainText = plainParts.join("");
  const isKanjiOrIter = (ch: string): boolean => INLINE_KANJI_CHAR_RE.test(ch) || ch === "々";
  const MAX_ENCLOSING_WORD_LEN = 20;

  let stemReadingsByKanji: Map<string, string[]> | null = null;
  if (!showAll && masteredWords && masteredWords.stemReadings.size > 0) {
    stemReadingsByKanji = new Map<string, string[]>();
    for (const entry of masteredWords.stemReadings) {
      const sepIdx = entry.indexOf("|");
      if (sepIdx <= 0) continue;
      const kPart = entry.slice(0, sepIdx);
      const rPart = entry.slice(sepIdx + 1);
      if (!rPart) continue;
      const list = stemReadingsByKanji.get(kPart);
      if (list) {
        list.push(rPart);
      } else {
        stemReadingsByKanji.set(kPart, [rPart]);
      }
    }
  }

  type ReadingPatternPiece =
    | { kind: "fixed"; text: string }
    | { kind: "bare"; minLen: number };

  const matchesReadingPattern = (
    knownReading: string,
    pieces: ReadingPatternPiece[]
  ): boolean => {
    const minSuffix: number[] = new Array(pieces.length + 1).fill(0);
    for (let i = pieces.length - 1; i >= 0; i -= 1) {
      const p = pieces[i];
      minSuffix[i] = minSuffix[i + 1] + (p.kind === "fixed" ? p.text.length : p.minLen);
    }
    const dfs = (pieceIdx: number, pos: number): boolean => {
      if (pieceIdx === pieces.length) return pos === knownReading.length;
      if (knownReading.length - pos < minSuffix[pieceIdx]) return false;
      const piece = pieces[pieceIdx];
      if (piece.kind === "fixed") {
        return (
          knownReading.startsWith(piece.text, pos) &&
          dfs(pieceIdx + 1, pos + piece.text.length)
        );
      }
      const maxEnd = knownReading.length - minSuffix[pieceIdx + 1];
      for (let end = pos + piece.minLen; end <= maxEnd; end += 1) {
        if (dfs(pieceIdx + 1, end)) return true;
      }
      return false;
    };
    return dfs(0, 0);
  };

  const buildWindowPattern = (
    wStart: number,
    wEnd: number,
    extraSpan?: { start: number; end: number; furigana: string }
  ): { exactReading: string | null; pieces: ReadingPatternPiece[] } | null => {
    for (const sp of rawExplicitSpans) {
      if (sp.end > wStart && sp.start < wEnd && (sp.start < wStart || sp.end > wEnd)) {
        return null;
      }
    }
    const pieces: ReadingPatternPiece[] = [];
    let hasBare = false;
    let exactReading = "";
    let p = wStart;
    while (p < wEnd) {
      let spanFuri: string | null = null;
      let spanEnd = p;
      if (extraSpan && extraSpan.start === p && extraSpan.end <= wEnd) {
        spanFuri = extraSpan.furigana;
        spanEnd = extraSpan.end;
      } else {
        const sp = rawExplicitSpans.find((s) => s.start === p && s.end <= wEnd);
        if (sp) {
          spanFuri = sp.furigana;
          spanEnd = sp.end;
        }
      }
      if (spanFuri !== null) {
        const hira = katakanaToHiragana(spanFuri);
        pieces.push({ kind: "fixed", text: hira });
        exactReading += hira;
        p = spanEnd;
      } else if (!isKanjiOrIter(plainText[p])) {
        let nonKanjiEnd = p + 1;
        while (
          nonKanjiEnd < wEnd &&
          !isKanjiOrIter(plainText[nonKanjiEnd]) &&
          !(extraSpan && extraSpan.start === nonKanjiEnd) &&
          !rawExplicitSpans.some((s) => s.start === nonKanjiEnd)
        ) {
          nonKanjiEnd += 1;
        }
        const hira = katakanaToHiragana(plainText.slice(p, nonKanjiEnd));
        pieces.push({ kind: "fixed", text: hira });
        exactReading += hira;
        p = nonKanjiEnd;
      } else {
        hasBare = true;
        let bareEnd = p + 1;
        while (
          bareEnd < wEnd &&
          isKanjiOrIter(plainText[bareEnd]) &&
          !(extraSpan && extraSpan.start === bareEnd) &&
          !rawExplicitSpans.some((s) => s.start === bareEnd)
        ) {
          bareEnd += 1;
        }
        pieces.push({ kind: "bare", minLen: bareEnd - p });
        p = bareEnd;
      }
    }
    return { exactReading: hasBare ? null : exactReading, pieces };
  };

  const dictByMatch = masteredWords ? getSentenceDictByMatch() : null;
  const dictStartChars = masteredWords ? getSentenceDictStartChars() : null;

  const isInsideLargerDictCompound = (spanStart: number, spanEnd: number): boolean => {
    if (!dictByMatch || !dictStartChars) return false;
    const minW = Math.max(0, spanEnd - MAX_ENCLOSING_WORD_LEN);
    for (let wStart = minW; wStart <= spanStart; wStart += 1) {
      if (!dictStartChars.has(plainText[wStart])) continue;
      const maxW = Math.min(plainText.length, wStart + MAX_ENCLOSING_WORD_LEN);
      for (let wEnd = spanEnd; wEnd <= maxW; wEnd += 1) {
        if (wStart === spanStart && wEnd === spanEnd) continue;
        const entry = dictByMatch.get(plainText.slice(wStart, wEnd));
        if (!entry || entry.isDerivedStem) continue;
        // Ignore dictionary windows that straddle another explicit ruby span (e.g. 日本 across
        // 明日[あした]本[ほん]); checked only after a dictionary hit to keep long texts linear.
        if (
          rawExplicitSpans.some(
            (sp) => sp.end > wStart && sp.start < wEnd && (sp.start < wStart || sp.end > wEnd)
          )
        ) {
          continue;
        }
        const kIdx = entry.match.indexOf(entry.kanjiPart);
        if (kIdx < 0) continue;
        const kStart = wStart + kIdx;
        const kEnd = kStart + entry.kanjiPart.length;
        if (kStart <= spanStart && kEnd >= spanEnd && (kStart < spanStart || kEnd > spanEnd)) {
          return true;
        }
      }
    }
    return false;
  };

  const isSpanMasteredInContext = (
    start: number,
    end: number,
    kanji: string,
    furigana: string,
    includeAsExtraSpan: boolean
  ): boolean => {
    if (!masteredWords) return false;
    if (
      !isInsideLargerDictCompound(start, end) &&
      isRubyTokenMastered(kanji, furigana, plainText.slice(end), masteredWords)
    ) {
      return true;
    }
    const minStart = Math.max(0, end - MAX_ENCLOSING_WORD_LEN);
    const extraSpan = includeAsExtraSpan ? { start, end, furigana } : undefined;
    for (let wStart = minStart; wStart <= start; wStart += 1) {
      if (isKanjiOrIter(plainText[wStart]) && wStart > 0 && isKanjiOrIter(plainText[wStart - 1])) {
        continue;
      }
      const maxEnd = Math.min(plainText.length, wStart + MAX_ENCLOSING_WORD_LEN);
      for (let wEnd = end; wEnd <= maxEnd; wEnd += 1) {
        if (wStart === start && wEnd === end) continue;
        if (
          isKanjiOrIter(plainText[wEnd - 1]) &&
          wEnd < plainText.length &&
          isKanjiOrIter(plainText[wEnd])
        ) {
          continue;
        }
        const candidateWord = plainText.slice(wStart, wEnd);
        const inExact = masteredWords.exactWords.has(candidateWord);
        const stemList =
          stemReadingsByKanji && HIRAGANA_START_RE.test(plainText.slice(wEnd))
            ? stemReadingsByKanji.get(candidateWord)
            : undefined;
        if (!inExact && !stemList) continue;

        const pattern = buildWindowPattern(wStart, wEnd, extraSpan);
        if (!pattern) continue;

        if (inExact) {
          if (pattern.exactReading !== null) {
            if (isExactWordReadingCompatible(candidateWord, pattern.exactReading, masteredWords)) {
              return true;
            }
          } else {
            const knownReadings = masteredWords.exactWordReadings?.get(candidateWord);
            if (!knownReadings || knownReadings.size === 0) {
              return true;
            }
            for (const known of knownReadings) {
              if (matchesReadingPattern(known, pattern.pieces)) {
                return true;
              }
            }
          }
        }

        if (stemList && stemList.length > 0) {
          if (pattern.exactReading !== null) {
            if (masteredWords.stemReadings.has(`${candidateWord}|${pattern.exactReading}`)) {
              return true;
            }
          } else {
            for (const knownStem of stemList) {
              if (matchesReadingPattern(knownStem, pattern.pieces)) {
                return true;
              }
            }
          }
        }
      }
    }
    return false;
  };

  const explicitSpans = rawExplicitSpans.map((span) => {
    const show =
      showAll ||
      (masteredWords
        ? !isSpanMasteredInContext(span.start, span.end, span.kanji, span.furigana, false)
        : span.tokenHasUnstudied);
    return {
      start: span.start,
      end: span.end,
      kanji: span.kanji,
      furigana: span.furigana,
      show,
    };
  });

  const baseSegments = annotatePlainJapaneseText(plainText, studiedKanji, showAll, masteredWords);
  const expandedBase: Array<{ seg: RubySegment; start: number; end: number; fromSplit: boolean }> = [];
  let baseOffset = 0;
  let checkSpanIdx = 0;
  for (const seg of baseSegments) {
    const segStart = baseOffset;
    const segEnd = segStart + seg.text.length;
    baseOffset = segEnd;
    while (checkSpanIdx < explicitSpans.length && explicitSpans[checkSpanIdx].end <= segStart) {
      checkSpanIdx += 1;
    }
    const overlapsExplicit =
      checkSpanIdx < explicitSpans.length && explicitSpans[checkSpanIdx].start < segEnd;
    if (overlapsExplicit && seg.furigana && seg.text.length > 1) {
      const subSegs = segmentWordWithReading(seg.text, seg.furigana, new Set(), undefined, true);
      if (subSegs.length > 1 && subSegs.map((s) => s.text).join("") === seg.text) {
        let subOffset = segStart;
        for (const sub of subSegs) {
          const subStart = subOffset;
          const subEnd = subStart + sub.text.length;
          subOffset = subEnd;
          expandedBase.push({ seg: sub, start: subStart, end: subEnd, fromSplit: true });
        }
        continue;
      }
    }
    expandedBase.push({ seg, start: segStart, end: segEnd, fromSplit: false });
  }

  const segments: RubySegment[] = [];
  const emitExplicit = (span: (typeof explicitSpans)[number]) => {
    segments.push(span.show ? { text: span.kanji, furigana: span.furigana } : { text: span.kanji });
  };
  const sliceHasUnstudiedKanji = (start: number, end: number): boolean => {
    let prevKanji = "";
    for (let p = start - 1; p >= 0; p -= 1) {
      if (INLINE_KANJI_CHAR_RE.test(plainText[p])) {
        prevKanji = plainText[p];
        break;
      }
    }
    for (let p = start; p < end; p += 1) {
      const ch = plainText[p];
      if (ch === "々") {
        if (prevKanji && !studiedKanji.has(prevKanji)) return true;
      } else if (INLINE_KANJI_CHAR_RE.test(ch)) {
        prevKanji = ch;
        if (!studiedKanji.has(ch)) return true;
      }
    }
    return false;
  };
  const shouldShowDerived = (
    kanjiText: string,
    furi: string,
    startPos: number,
    endPos: number
  ): boolean =>
    showAll ||
    (masteredWords
      ? !isSpanMasteredInContext(startPos, endPos, kanjiText, furi, true)
      : sliceHasUnstudiedKanji(startPos, endPos));
  const readSpanSide = (from: number, to: number): string | null => {
    let reading = "";
    let p = from;
    while (p < to) {
      const span = explicitSpans.find((s) => s.start === p && s.end <= to);
      if (span) {
        reading += span.furigana;
        p = span.end;
      } else if (!INLINE_KANJI_CHAR_RE.test(plainText[p]) && plainText[p] !== "々") {
        reading += plainText[p];
        p += 1;
      } else {
        return null;
      }
    }
    return reading;
  };
  const resolveAnchoredGapFurigana = (
    seg: RubySegment,
    segStart: number,
    segEnd: number
  ): Map<string, string> | null => {
    if (!seg.furigana) return null;
    const overlapping = explicitSpans.filter((s) => s.end > segStart && s.start < segEnd);
    if (overlapping.length === 0) return null;
    if (overlapping.some((s) => s.start < segStart || s.end > segEnd)) return null;

    type Piece =
      | { kind: "anchor"; reading: string }
      | { kind: "gap"; start: number; end: number };
    const pieces: Piece[] = [];
    let p = segStart;
    while (p < segEnd) {
      const span = overlapping.find((s) => s.start === p);
      if (span) {
        pieces.push({ kind: "anchor", reading: katakanaToHiragana(span.furigana) });
        p = span.end;
      } else if (!INLINE_KANJI_CHAR_RE.test(plainText[p]) && plainText[p] !== "々") {
        let nonKanjiEnd = p + 1;
        while (
          nonKanjiEnd < segEnd &&
          !overlapping.some((s) => s.start === nonKanjiEnd) &&
          !INLINE_KANJI_CHAR_RE.test(plainText[nonKanjiEnd]) &&
          plainText[nonKanjiEnd] !== "々"
        ) {
          nonKanjiEnd += 1;
        }
        pieces.push({
          kind: "anchor",
          reading: katakanaToHiragana(plainText.slice(p, nonKanjiEnd)),
        });
        p = nonKanjiEnd;
      } else {
        let gapEnd = p + 1;
        while (
          gapEnd < segEnd &&
          !overlapping.some((s) => s.start === gapEnd) &&
          (INLINE_KANJI_CHAR_RE.test(plainText[gapEnd]) || plainText[gapEnd] === "々")
        ) {
          gapEnd += 1;
        }
        pieces.push({ kind: "gap", start: p, end: gapEnd });
        p = gapEnd;
      }
    }

    const hiraSegFuri = katakanaToHiragana(seg.furigana);
    const totalLen = hiraSegFuri.length;
    const minSuffixLen: number[] = new Array(pieces.length + 1).fill(0);
    for (let idx = pieces.length - 1; idx >= 0; idx -= 1) {
      const piece = pieces[idx];
      minSuffixLen[idx] =
        minSuffixLen[idx + 1] + (piece.kind === "anchor" ? piece.reading.length : 1);
    }

    let solution: Array<[string, string]> | null = null;
    let ambiguous = false;
    const current: Array<[string, string]> = [];

    const search = (pieceIdx: number, fPos: number): void => {
      if (ambiguous) return;
      if (pieceIdx === pieces.length) {
        if (fPos !== totalLen) return;
        if (solution === null) {
          solution = [...current];
        } else {
          ambiguous = true;
        }
        return;
      }
      if (totalLen - fPos < minSuffixLen[pieceIdx]) return;
      const piece = pieces[pieceIdx];
      if (piece.kind === "anchor") {
        if (hiraSegFuri.startsWith(piece.reading, fPos)) {
          search(pieceIdx + 1, fPos + piece.reading.length);
        }
        return;
      }
      const nextPiece = pieces[pieceIdx + 1];
      const maxEnd = totalLen - minSuffixLen[pieceIdx + 1];
      const INVALID_KANA_START_RE = /^[っんゃゅょぁぃぅぇぉゎー]/;
      if (nextPiece && nextPiece.kind === "anchor") {
        let anchorIdx = hiraSegFuri.indexOf(nextPiece.reading, fPos + 1);
        while (anchorIdx !== -1 && anchorIdx <= maxEnd) {
          const gapFuri = seg.furigana!.slice(fPos, anchorIdx);
          if (!(fPos > 0 && INVALID_KANA_START_RE.test(katakanaToHiragana(gapFuri)))) {
            current.push([`${piece.start}:${piece.end}`, gapFuri]);
            search(pieceIdx + 1, anchorIdx);
            current.pop();
            if (ambiguous) return;
          }
          anchorIdx = hiraSegFuri.indexOf(nextPiece.reading, anchorIdx + 1);
        }
      } else {
        for (let endPos = fPos + 1; endPos <= maxEnd; endPos += 1) {
          const gapFuri = seg.furigana!.slice(fPos, endPos);
          if (fPos > 0 && INVALID_KANA_START_RE.test(katakanaToHiragana(gapFuri))) continue;
          current.push([`${piece.start}:${piece.end}`, gapFuri]);
          search(pieceIdx + 1, endPos);
          current.pop();
          if (ambiguous) return;
        }
      }
    };

    search(0, 0);
    if (!solution || ambiguous) return null;
    return new Map(solution);
  };

  const INVALID_DERIVED_KANA_START_RE = /^[っんゃゅょぁぃぅぇぉゎー]/;
  const emitUncoveredSlice = (
    seg: RubySegment,
    segStart: number,
    segEnd: number,
    sliceStart: number,
    sliceEnd: number
  ) => {
    const sliceText = seg.text.slice(sliceStart - segStart, sliceEnd - segStart);
    if (!sliceText) return;
    if (!seg.furigana || (!INLINE_KANJI_CHAR_RE.test(sliceText) && !sliceText.includes("々"))) {
      segments.push({ text: sliceText });
      return;
    }
    const hiraSegFuri = katakanaToHiragana(seg.furigana);
    const leftReading = readSpanSide(segStart, sliceStart);
    const rightReading = readSpanSide(sliceEnd, segEnd);
    if (leftReading !== null && rightReading !== null) {
      const hiraLeft = katakanaToHiragana(leftReading);
      const hiraRight = katakanaToHiragana(rightReading);
      if (
        hiraSegFuri.startsWith(hiraLeft) &&
        hiraSegFuri.endsWith(hiraRight) &&
        seg.furigana.length > hiraLeft.length + hiraRight.length
      ) {
        const remFuri = seg.furigana.slice(
          hiraLeft.length,
          seg.furigana.length - hiraRight.length
        );
        if (!(hiraLeft.length > 0 && INVALID_DERIVED_KANA_START_RE.test(katakanaToHiragana(remFuri)))) {
          segments.push(
            shouldShowDerived(sliceText, remFuri, sliceStart, sliceEnd)
              ? { text: sliceText, furigana: remFuri }
              : { text: sliceText }
          );
          return;
        }
      }
    }
    const NUMERAL_EQUIV_GROUPS: Record<string, string[][]> = {
      四: [["よん", "よ", "し"]],
      七: [["しち", "なな"]],
      九: [["く", "きゅう"]],
      十: [["じゅっ", "じっ"]],
      何: [["なん", "なに"]],
    };
    const resolveSideBaseReadings = (sidePlain: string, explicitReading: string | null): string[] => {
      if (!sidePlain) return [""];
      const out = new Set<string>();
      const hiraExplicit = explicitReading !== null ? katakanaToHiragana(explicitReading) : null;
      if (hiraExplicit !== null) out.add(hiraExplicit);
      if (!INLINE_KANJI_CHAR_RE.test(sidePlain) && !sidePlain.includes("々")) {
        out.add(katakanaToHiragana(sidePlain));
        return Array.from(out);
      }
      if (sidePlain.length === 1 && Object.hasOwn(NUMERAL_EQUIV_GROUPS, sidePlain)) {
        for (const group of NUMERAL_EQUIV_GROUPS[sidePlain]) {
          if (hiraExplicit === null || group.includes(hiraExplicit)) {
            for (const r of group) out.add(r);
          }
        }
        return Array.from(out);
      }
      if (sidePlain.length === 1 && /^[一二三五六八]$/.test(sidePlain)) {
        return Array.from(out);
      }
      const sideSegs = annotatePlainJapaneseText(sidePlain, studiedKanji, true);
      const allCovered = sideSegs.every(
        (s) => s.furigana !== undefined || (!INLINE_KANJI_CHAR_RE.test(s.text) && !s.text.includes("々"))
      );
      if (allCovered) {
        out.add(katakanaToHiragana(sideSegs.map((s) => s.furigana ?? s.text).join("")));
      }
      return Array.from(out);
    };
    const leftPlain = plainText.slice(segStart, sliceStart);
    const rightPlain = plainText.slice(sliceEnd, segEnd);
    const leftSideCands = resolveSideBaseReadings(leftPlain, leftReading);
    const rightSideCands = resolveSideBaseReadings(rightPlain, rightReading);
    if (leftSideCands.length > 0 && rightSideCands.length > 0) {
      const hiraExplicitLeft = leftReading !== null ? katakanaToHiragana(leftReading) : null;
      const DAKUTEN_TO_BASE: Record<string, string> = {
        が: "か", ぎ: "き", ぐ: "く", げ: "け", ご: "こ",
        ざ: "さ", じ: "し", ず: "す", ぜ: "せ", ぞ: "そ",
        だ: "た", ぢ: "ち", づ: "つ", で: "て", ど: "と",
        ば: "は", び: "ひ", ぶ: "ふ", べ: "へ", ぼ: "ほ",
      };
      let sliceBaseHira: string | null | undefined;
      const getSliceBaseHira = (): string | null => {
        if (sliceBaseHira !== undefined) return sliceBaseHira;
        const sSegs = annotatePlainJapaneseText(sliceText, studiedKanji, true);
        sliceBaseHira =
          sSegs.length === 1 && sSegs[0].furigana ? katakanaToHiragana(sSegs[0].furigana) : null;
        return sliceBaseHira;
      };
      const uniqueRem = new Set<string>();
      for (const hiraLeft of leftSideCands) {
        if (!hiraSegFuri.startsWith(hiraLeft)) continue;
        for (const hiraRight of rightSideCands) {
          if (!hiraSegFuri.endsWith(hiraRight)) continue;
          if (seg.furigana.length <= hiraLeft.length + hiraRight.length) continue;
          const remFuri = seg.furigana.slice(
            hiraLeft.length,
            seg.furigana.length - hiraRight.length
          );
          const hiraRem = katakanaToHiragana(remFuri);
          if (hiraLeft.length > 0 && INVALID_DERIVED_KANA_START_RE.test(hiraRem)) continue;
          if (hiraExplicitLeft !== null && hiraLeft !== hiraExplicitLeft) {
            if (
              hiraExplicitLeft.endsWith("っ") &&
              /^[がぎぐげござじずぜぞだぢづでどばびぶべぼ]/.test(hiraRem)
            ) {
              continue;
            }
            if (
              hiraLeft.endsWith("っ") &&
              !hiraExplicitLeft.endsWith("っ") &&
              /^[ぱぴぷぺぽ]/.test(hiraRem)
            ) {
              continue;
            }
            if ((sliceText === "人" && hiraRem === "り") || (sliceText === "日" && hiraRem === "か")) {
              continue;
            }
            if (Object.hasOwn(DAKUTEN_TO_BASE, hiraRem[0] ?? "")) {
              const isInherentlyVoiced =
                getSliceBaseHira() === hiraRem ||
                (sliceText === "人" && hiraRem === "じん") ||
                (sliceText === "時" && hiraRem === "じ") ||
                (sliceText === "台" && hiraRem === "だい") ||
                (sliceText === "度" && hiraRem === "ど") ||
                (sliceText === "番" && hiraRem === "ばん");
              if (!isInherentlyVoiced) continue;
            }
          }
          uniqueRem.add(remFuri);
        }
      }
      if (uniqueRem.size === 1) {
        const remFuri = Array.from(uniqueRem)[0];
        segments.push(
          shouldShowDerived(sliceText, remFuri, sliceStart, sliceEnd)
            ? { text: sliceText, furigana: remFuri }
            : { text: sliceText }
        );
        return;
      }
    }
    const anchoredMap = resolveAnchoredGapFurigana(seg, segStart, segEnd);
    const anchoredFuri = anchoredMap?.get(`${sliceStart}:${sliceEnd}`);
    if (anchoredFuri) {
      segments.push(
        shouldShowDerived(sliceText, anchoredFuri, sliceStart, sliceEnd)
          ? { text: sliceText, furigana: anchoredFuri }
          : { text: sliceText }
      );
      return;
    }
    if (
      sliceText.length >= 2 ||
      (sliceStart > segStart &&
        (sliceText === "様" ||
          sliceText === "語" ||
          sliceText === "枚" ||
          sliceText === "番" ||
          sliceText === "度"))
    ) {
      const fallbackSegs = annotatePlainJapaneseText(sliceText, studiedKanji, true);
      if (fallbackSegs.some((s) => s.furigana !== undefined)) {
        let subPos = sliceStart;
        for (const sub of fallbackSegs) {
          const subEnd = subPos + sub.text.length;
          if (sub.furigana) {
            segments.push(
              shouldShowDerived(sub.text, sub.furigana, subPos, subEnd)
                ? { text: sub.text, furigana: sub.furigana }
                : { text: sub.text }
            );
          } else {
            segments.push({ text: sub.text });
          }
          subPos = subEnd;
        }
        return;
      }
    }
    segments.push({ text: sliceText });
  };

  let cursor = 0;
  let spanIdx = 0;
  for (const entry of expandedBase) {
    const { seg, start: segStart, end: segEnd, fromSplit } = entry;
    if (segEnd <= cursor) continue;
    while (spanIdx < explicitSpans.length && explicitSpans[spanIdx].end <= cursor) {
      spanIdx += 1;
    }
    let pos = Math.max(segStart, cursor);
    if (spanIdx >= explicitSpans.length || explicitSpans[spanIdx].start >= segEnd) {
      if (pos === segStart) {
        if (fromSplit && seg.furigana) {
          segments.push(
            shouldShowDerived(seg.text, seg.furigana, segStart, segEnd)
              ? { text: seg.text, furigana: seg.furigana }
              : { text: seg.text }
          );
        } else {
          segments.push(seg);
        }
      } else {
        emitUncoveredSlice(seg, segStart, segEnd, pos, segEnd);
      }
      cursor = segEnd;
      continue;
    }
    while (spanIdx < explicitSpans.length && explicitSpans[spanIdx].start < segEnd) {
      const span = explicitSpans[spanIdx];
      if (span.start > pos) {
        emitUncoveredSlice(seg, segStart, segEnd, pos, span.start);
      }
      emitExplicit(span);
      pos = span.end;
      cursor = span.end;
      spanIdx += 1;
    }
    if (pos < segEnd) {
      emitUncoveredSlice(seg, segStart, segEnd, pos, segEnd);
      cursor = segEnd;
    }
  }
  return segments;
}

export function annotateJapaneseText(
  text: string,
  studiedKanji: Set<string>,
  showAll = false,
  masteredWords?: MasteredJapaneseWords
): RubySegment[] {
  if (!text) {
    return [{ text }];
  }

  // If explicit inline kanji[furigana] tokens are present, annotate the full plain text
  // first so cross-boundary contextual readings and compound-kanji guards stay intact,
  // then overlay each explicit ruby span onto the annotated segments.
  if (text.includes("[")) {
    return annotateJapaneseParts([text], studiedKanji, showAll, masteredWords);
  }

  return annotatePlainJapaneseText(text, studiedKanji, showAll, masteredWords);
}

function annotatePlainJapaneseText(
  text: string,
  studiedKanji: Set<string>,
  showAll: boolean,
  masteredWords?: MasteredJapaneseWords
): RubySegment[] {
  if (
    !text ||
    !KANJI_CHAR_RE.test(text) ||
    (!showAll && !masteredWords && !hasUnstudiedKanji(text, studiedKanji))
  ) {
    return [{ text }];
  }

  const dict = getSentenceDict();
  const startChars = getSentenceDictStartChars();
  const segments: RubySegment[] = [];
  let plainBuf = "";
  let i = 0;

  const flushPlain = () => {
    if (plainBuf) {
      segments.push({ text: plainBuf });
      plainBuf = "";
    }
  };

  const SINGLE_KANJI_SUFFIXES = new Set(["様", "語", "枚", "番", "度"]);
  const KANJI_NUMERAL_RE = /^[一二三四五六七八九十百千万何]$/;
  const DIGIT_CHAR_RE = /^[0-9０-９]$/;
  let prevWasMatchedWord = false;

  while (i < text.length) {
    const ch = text[i];
    // Quick skip for characters that cannot start any dict entry
    if (!startChars.has(ch)) {
      plainBuf += ch;
      prevWasMatchedWord = false;
      i += 1;
      continue;
    }

    const prevChar = i > 0 ? text[i - 1] : "";
    const nextChar = i + 1 < text.length ? text[i + 1] : "";
    const nextStartsOkuriganaWord =
      KANJI_CHAR_RE.test(nextChar) &&
      startChars.has(nextChar) &&
      dict.some((e) => e.match.length >= 2 && e.kanjiPart.length === 1 && text.startsWith(e.match, i + 1));
    const isAllowedSuffixOrCounter =
      SINGLE_KANJI_SUFFIXES.has(ch) &&
      (prevWasMatchedWord || KANJI_NUMERAL_RE.test(prevChar) || DIGIT_CHAR_RE.test(prevChar));
    // A 1-, 2-, or 3-kanji (or 〜か月) counter directly after a digit (5年, 10回, 2年間, 2週間前,
    // 3か月前, 500円玉) is a counter, not a compound prefix, so a following standalone noun or verb keeps its reading.
    const beforeSlice = text.slice(Math.max(0, i - 6), i);
    const prevIsDigitCounter =
      KANJI_CHAR_RE.test(prevChar) &&
      ((i >= 2 && DIGIT_CHAR_RE.test(text[i - 2])) ||
        (i >= 3 &&
          DIGIT_CHAR_RE.test(text[i - 3]) &&
          KANJI_CHAR_RE.test(text[i - 2]) &&
          /^[間目前後分半度生室玉]$/.test(prevChar)) ||
        /[0-9０-９](?:時間(?:[前後分]|半[前後分]?)|週間(?:[前後分]|半[前後分]?)|(?:日|年|分)間[前後分]|[時年分]半[前後分]|[かカヶヵ]月(?:[前後分]|間分?|半[前後分]?)?)$/.test(
          beforeSlice
        ));
    const allowDigitCounterBoundary =
      prevIsDigitCounter &&
      !/^[号円軒]$/.test(prevChar) &&
      !/^[間生分半目前後中車家次店口市度]$/.test(ch);
    const isSingleKanjiInsideCompound =
      KANJI_CHAR_RE.test(ch) &&
      !isAllowedSuffixOrCounter &&
      ((KANJI_CHAR_RE.test(prevChar) && !allowDigitCounterBoundary) ||
        DIGIT_CHAR_RE.test(prevChar) ||
        nextChar === "々" ||
        (KANJI_CHAR_RE.test(nextChar) && !nextStartsOkuriganaWord));

    let matched: DictEntry | null = null;
    for (const entry of dict) {
      if (!text.startsWith(entry.match, i)) continue;
      // Never slap a standalone single-kanji kun'yomi (e.g. 車 -> くるま) onto
      // one character of an unrecognized multi-kanji compound (e.g. 洗車).
      if (entry.match.length === 1 && isSingleKanjiInsideCompound) continue;
      // Never let a single-kanji+okurigana/particle entry (e.g. 月に, 出す, 付け, 立つ, 次の)
      // hijack a digit counter (4月に) or the trailing kanji of an unknown compound (3年次の),
      // while allowing standalone verbs/adjectives after digit counters (500円高い, 3回分けました).
      if (
        entry.match === "分から" &&
        KANJI_CHAR_RE.test(prevChar) &&
        !/^[なずぬんれせ]/.test(text[i + entry.match.length] ?? "")
      ) {
        continue;
      }
      if (entry.match === "後ほど" && KANJI_CHAR_RE.test(prevChar)) {
        continue;
      }
      if (entry.match === "十分間" && /^(?:に合|にあ[ういえわっお])/.test(text.slice(i + 3))) {
        continue;
      }
      if (
        entry.kanjiPart === "割引" &&
        ((KANJI_CHAR_RE.test(prevChar) &&
          !prevWasMatchedWord &&
          !KANJI_NUMERAL_RE.test(prevChar)) ||
          (entry.match === "割引" && text[i + entry.match.length] === "っ"))
      ) {
        continue;
      }
      // Never let non-counter multi-kanji words fuse a digit counter with a following word
      // (e.g. 3日本を読みます, 3回答えました, 5人間に合わない, 1人気をつけて, 3年上です).
      if (
        DIGIT_CHAR_RE.test(prevChar) &&
        KANJI_CHAR_RE.test(entry.match[0]) &&
        entry.kanjiPart.length >= 2 &&
        !/^(?:時間|週間|号車|号室|軒家|番線|番地|年度|年生|世紀|丁目|年間|日間|分間|人前|円玉|回目|日目|年目|番目|割引)/.test(
          entry.match
        )
      ) {
        continue;
      }
      if (
        /^[〇一二三四五六七八九十百千万何数]$/.test(prevChar) &&
        /^[〇一二三四五六七八九十百千]$/.test(entry.match[0])
      ) {
        continue;
      }
      if (
        entry.match.endsWith("時") &&
        /^[〇一二三四五六七八九十]/.test(entry.match[0]) &&
        text[i + entry.match.length] === "間"
      ) {
        continue;
      }
      const isKanjiNumeralCounterVerb =
        i >= 2 &&
        KANJI_NUMERAL_RE.test(text[i - 2]) &&
        ((entry.match === "建て" && prevChar === "階") ||
          (entry.match === "掛け" && prevChar === "人"));
      if (
        entry.match.length >= 2 &&
        entry.kanjiPart.length === 1 &&
        KANJI_CHAR_RE.test(entry.match[0]) &&
        !isKanjiNumeralCounterVerb &&
        (DIGIT_CHAR_RE.test(prevChar) ||
          (KANJI_CHAR_RE.test(prevChar) &&
            !prevWasMatchedWord &&
            (!prevIsDigitCounter ||
              (!allowDigitCounterBoundary &&
                entry.match.length === 2 &&
                /^[のにをはがでへとも]$/.test(entry.match[1])))))
      ) {
        continue;
      }
      matched = entry;
      break;
    }

    if (matched) {
      if (matched.match === "人" && /^[\u30A1-\u30FAー]$/.test(prevChar)) {
        matched = { match: "人", kanjiPart: "人", furigana: "じん" };
      } else if (
        matched.match === "一日" &&
        /(?:毎月|[0-9０-９一二三四五六七八九十]+月)$/.test(beforeSlice)
      ) {
        matched = { ...matched, furigana: "ついたち" };
      } else if (
        matched.match === "建て" &&
        prevChar === "階" &&
        !/^(?:[るまたてなられろよずぬ直替始終続過易難]|させ|やす|にく|すぎ|はじ|おわ|つづ|方)/.test(
          text.slice(i + matched.match.length)
        )
      ) {
        matched = { ...matched, furigana: "だ" };
      } else if (
        matched.kanjiPart === "引" &&
        prevChar === "割" &&
        i >= 2 &&
        (DIGIT_CHAR_RE.test(text[i - 2]) || KANJI_NUMERAL_RE.test(text[i - 2]))
      ) {
        matched = { ...matched, furigana: "び" };
      } else if (
        matched.match === "掛け" &&
        prevChar === "人" &&
        i >= 2 &&
        (DIGIT_CHAR_RE.test(text[i - 2]) || KANJI_NUMERAL_RE.test(text[i - 2])) &&
        !/^(?:[るまたてなられろよずぬ直替始終続過易難]|させ|やす|にく|すぎ|はじ|おわ|つづ|方)/.test(
          text.slice(i + matched.match.length)
        )
      ) {
        matched = { ...matched, furigana: "が" };
      }
      const kIdx = matched.match.indexOf(matched.kanjiPart);
      const prefix = kIdx > 0 ? matched.match.slice(0, kIdx) : "";
      const suffix = matched.match.slice(kIdx + matched.kanjiPart.length);
      const afterMatch = text.slice(i + matched.match.length);

      // If the text already gives an explicit hiragana reading in parentheses
      // immediately after this word (e.g. "車 (しゃ)" or "違反 (いはん, ihan)"),
      // do not overlay a dictionary reading that may contradict or duplicate it.
      const hasExplicitParenReading =
        /^\s*[（(][\u3041-\u3096ー]+(?:\s*[,、/・]\s*|\s*[）)])/.test(afterMatch);

      const shouldShow =
        !hasExplicitParenReading &&
        (showAll ||
          (masteredWords
            ? !isPlainWordMastered(
                matched.match,
                matched.kanjiPart,
                matched.furigana,
                afterMatch,
                masteredWords,
                matched.isDerivedStem
              )
            : hasUnstudiedKanji(matched.kanjiPart, studiedKanji)));

      if (shouldShow) {
        if (prefix) plainBuf += prefix;
        flushPlain();
        segments.push({ text: matched.kanjiPart, furigana: matched.furigana });
        if (suffix) plainBuf += suffix;
      } else {
        // Word is already mastered, has an explicit parenthetical reading, or
        // every kanji is studied in legacy mode: render plain.
        plainBuf += matched.match;
      }
      prevWasMatchedWord = true;
      i += matched.match.length;
    } else {
      plainBuf += ch;
      prevWasMatchedWord = false;
      i += 1;
    }
  }

  flushPlain();
  return segments;
}
