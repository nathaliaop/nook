import type { ClozePayload, StudyItem } from "@/types/nook";

const LEADING_Y_RE = /^y\s+(?=\S)/i;

// French subject pronouns at the start of a blank (elided `j'` or spaced pronoun)
const LEADING_FR_ELIDED_J_RE = /^(j['\u2019])(?=\S)/i;
const LEADING_FR_SUBJECT_RE =
  /^(je|tu|il|elle|on|nous|vous|ils|elles)\s+(?=\S)/i;

// `before` already ends with a French subject pronoun (optionally followed by `ne`/`n'`)
const BEFORE_ENDS_WITH_FR_SUBJECT_RE =
  /(?:^|[\s,;:«"'(’])(?:je|tu|il|elle|on|nous|vous|ils|elles)(?:\s+(?:ne|n['\u2019]))?$|j['\u2019]$/i;

// Clause boundary at the end of `before` (used to distinguish subject `nous`/`vous` from object `nous`/`vous`)
const BEFORE_FR_CLAUSE_BOUNDARY_RE =
  /(?:[,;:?!.«"'(\u2014…]|\b(?:que|si|quand|lorsque|puisque|comme|mais|et|ou|donc|car|puis|ensuite|alors|où)|(?:qu|s|lorsqu|puisqu)['\u2019])$/i;

const FR_REFLEXIVE_BASE_RE = /^(?:se\s+|s['\u2019])/i;

// Pure Japanese script hint (no English descriptor or `+` formula)
const PURE_JP_HINT_RE = /^[\u3040-\u30ff\u3400-\u9fff々ー]+$/;

// JP verbs whose dictionary form in `baseVerb` directly spoils the lexical/grammar choice being tested
const JP_LEXICAL_CHOICE_SPOILER_VERBS = new Set([
  "くれる",
  "あげる",
  "もらう",
  "くださる",
  "いただく",
  "さしあげる",
  "差し上げる",
  "見える",
  "聞こえる",
  "できる",
]);

// JP auxiliary verbs that spoil the answer when the て/で-form is already visible at the end of `before`
const JP_AUX_AFTER_TE_VERBS = new Set([
  "しまう",
  "おく",
  "みる",
  "ある",
  "いる",
  "くる",
  "いく",
  "来る",
  "行く",
  "くれる",
  "あげる",
  "もらう",
  "くださる",
  "いただく",
  "やる",
]);

// Bare JP particles where showing a Japanese verb/noun in `baseVerb` misleads the learner
const JP_PARTICLE_ANSWERS = new Set([
  "は",
  "が",
  "を",
  "に",
  "で",
  "へ",
  "と",
  "も",
  "の",
  "から",
  "まで",
  "より",
  "しか",
  "だけ",
  "でも",
  "には",
  "へは",
  "では",
  "とは",
  "のに",
  "ので",
]);

function stripLeadingY(value: string): string | null {
  const trimmed = value.trim();
  if (!LEADING_Y_RE.test(trimmed)) return null;
  const rest = trimmed.replace(LEADING_Y_RE, "").trim();
  return rest ? rest : null;
}

interface ParsedFrSubject {
  /** Normalized canonical key (e.g. `"j'"`, `"nous"`, `"il"`). */
  key: string;
  /** True when the pronoun elides directly into the next word (`j'` / `j’`). */
  elided: boolean;
  rest: string;
}

function parseLeadingFrSubject(value: string): ParsedFrSubject | null {
  const trimmed = value.trim();
  const elidedMatch = LEADING_FR_ELIDED_J_RE.exec(trimmed);
  if (elidedMatch) {
    const rest = trimmed.slice(elidedMatch[0].length).trim();
    return rest ? { key: "j'", elided: true, rest } : null;
  }
  const spacedMatch = LEADING_FR_SUBJECT_RE.exec(trimmed);
  if (spacedMatch) {
    const rest = trimmed.slice(spacedMatch[0].length).trim();
    return rest
      ? { key: spacedMatch[1].toLowerCase(), elided: false, rest }
      : null;
  }
  return null;
}

function appendFrTokenToBefore(
  before: string,
  token: string,
  elided: boolean
): string {
  const trimmed = before.replace(/\s+$/, "");
  const capitalize = !trimmed || /[.!?…]$/.test(trimmed);
  const formatted = capitalize
    ? token.charAt(0).toUpperCase() + token.slice(1)
    : token;
  const joined = !trimmed
    ? formatted
    : /['\u2019]$/.test(trimmed)
      ? `${trimmed}${formatted}`
      : `${trimmed} ${formatted}`;
  return elided ? joined : `${joined} `;
}

/**
 * French verb Clozes should keep the subject pronoun outside the blank so the
 * learner conjugates only the verb (e.g. `Après cinquante minutes, nous ___`
 * with `nous sommes échappés` instead of putting both `nous` inside the blank,
 * or `Si j'avais..., j'___` with `achèterais`).
 * Returns the same item reference when no change is needed.
 */
export function normalizeFrClozeLeadingSubject(item: StudyItem): StudyItem {
  if (item.language !== "FR" || item.exerciseType !== "cloze") return item;
  const payload = item.payload as ClozePayload | undefined;
  if (!payload || typeof payload !== "object") return item;
  if (typeof payload.baseVerb !== "string" || !payload.baseVerb.trim()) return item;
  if (typeof payload.answerDisplay !== "string" || typeof payload.before !== "string") return item;
  if (!Array.isArray(payload.acceptedAnswers) || payload.acceptedAnswers.length === 0) return item;
  if (Array.isArray(payload.variants) && payload.variants.length > 0) return item;

  const trimmedBefore = payload.before.replace(/\s+$/, "");
  if (BEFORE_ENDS_WITH_FR_SUBJECT_RE.test(trimmedBefore)) return item;

  const displayParsed = parseLeadingFrSubject(payload.answerDisplay);
  if (!displayParsed) return item;

  // `nous` and `vous` can be reflexive or object pronouns rather than subjects.
  // Only strip them when doubled (`nous nous ...` / `vous vous ...`) or when
  // `baseVerb` is non-reflexive and `before` sits cleanly at a clause boundary.
  if (displayParsed.key === "nous" || displayParsed.key === "vous") {
    const doubledRe = new RegExp(`^${displayParsed.key}\\s+(?=\\S)`, "i");
    const isDoubledReflexive = doubledRe.test(displayParsed.rest);
    const isReflexiveBase = FR_REFLEXIVE_BASE_RE.test(payload.baseVerb.trim());
    const atClauseBoundary =
      !trimmedBefore || BEFORE_FR_CLAUSE_BOUNDARY_RE.test(trimmedBefore);
    if (!isDoubledReflexive && (isReflexiveBase || !atClauseBoundary)) {
      return item;
    }
  }

  const acceptedAnswers: string[] = [];
  for (const answer of payload.acceptedAnswers) {
    if (typeof answer !== "string") return item;
    const parsed = parseLeadingFrSubject(answer);
    if (!parsed || parsed.key !== displayParsed.key) return item;
    acceptedAnswers.push(parsed.rest);
  }

  const nextBefore = appendFrTokenToBefore(
    payload.before,
    displayParsed.key,
    displayParsed.elided
  );

  return {
    ...item,
    payload: {
      ...payload,
      before: nextBefore,
      answerDisplay: displayParsed.rest,
      acceptedAnswers: Array.from(new Set(acceptedAnswers)),
    },
  };
}

/**
 * French verb Clozes should blank only the verb form. When an answer carries the
 * adverbial pronoun `y` in front of the verb (e.g. `s'il ___` with `y aurait`),
 * move the `y` into the visible sentence so the blank is just `aurait`.
 * Returns the same item reference when no change is needed.
 */
export function normalizeFrClozeLeadingY(item: StudyItem): StudyItem {
  if (item.language !== "FR" || item.exerciseType !== "cloze") return item;
  const payload = item.payload as ClozePayload | undefined;
  if (!payload || typeof payload !== "object") return item;
  if (typeof payload.baseVerb !== "string" || !payload.baseVerb.trim()) return item;
  if (typeof payload.answerDisplay !== "string" || typeof payload.before !== "string") return item;
  if (!Array.isArray(payload.acceptedAnswers) || payload.acceptedAnswers.length === 0) return item;
  if (Array.isArray(payload.variants) && payload.variants.length > 0) return item;

  const answerDisplay = stripLeadingY(payload.answerDisplay);
  if (!answerDisplay) return item;
  const acceptedAnswers: string[] = [];
  for (const answer of payload.acceptedAnswers) {
    if (typeof answer !== "string") return item;
    const stripped = stripLeadingY(answer);
    if (!stripped) return item;
    acceptedAnswers.push(stripped);
  }

  const before = payload.before.replace(/\s+$/, "");
  const nextBefore = !before
    ? "Y "
    : /['\u2019]$/.test(before)
      ? `${before}y `
      : `${before} y `;

  return {
    ...item,
    payload: {
      ...payload,
      before: nextBefore,
      answerDisplay,
      acceptedAnswers: Array.from(new Set(acceptedAnswers)),
    },
  };
}

/**
 * Japanese Clozes should not show a `baseVerb` hint when doing so spoils the
 * lexical/grammar choice being tested (e.g. `くれる →` on `友達は私にプレゼントを ___ 。`,
 * `しまう →` right after `忘れて`, `見える →` on spontaneous visibility) or puts an
 * unrelated/already-visible word next to a particle blank (e.g. `散歩する →` on `公園 ___ 散歩します`).
 * Returns the same item reference when no change is needed.
 */
export function normalizeJpClozeSpoilerBaseVerb(item: StudyItem): StudyItem {
  if (item.language !== "JP" || item.exerciseType !== "cloze") return item;
  const payload = item.payload as ClozePayload | undefined;
  if (!payload || typeof payload !== "object") return item;
  if (typeof payload.baseVerb !== "string") return item;
  const bv = payload.baseVerb.trim();
  if (!bv || !PURE_JP_HINT_RE.test(bv)) return item;
  if (typeof payload.answerDisplay !== "string") return item;
  if (Array.isArray(payload.variants) && payload.variants.length > 0) return item;

  const before = typeof payload.before === "string" ? payload.before.trim() : "";
  const after = typeof payload.after === "string" ? payload.after.trim() : "";
  const ansClean = payload.answerDisplay
    .trim()
    .replace(/\s*[（(][^）)]*[）)]\s*$/, "")
    .trim();

  const isLexicalSpoiler = JP_LEXICAL_CHOICE_SPOILER_VERBS.has(bv);
  const isAuxAfterTe = /[てで]$/.test(before) && JP_AUX_AFTER_TE_VERBS.has(bv);
  const isParticleBlank = JP_PARTICLE_ANSWERS.has(ansClean);
  const stem = bv.length > 1 ? bv.slice(0, bv.length - 1) : bv;
  const alreadyVisibleOutsideBlank =
    (before.includes(bv) || after.includes(bv)) && !ansClean.includes(stem);

  if (!isLexicalSpoiler && !isAuxAfterTe && !isParticleBlank && !alreadyVisibleOutsideBlank) {
    return item;
  }

  return {
    ...item,
    payload: {
      ...payload,
      baseVerb: "",
    },
  };
}

const FR_REDUNDANT_IL_Y_A_HINT_RE = /\s*\(\s*il\s+y(?:\s+en)?\s+a\s*\)\s*/gi;

/**
 * Strip redundant `(il y a)` / `(il y en a)` parentheticals from French Cloze `baseVerb`
 * hints when `il y` is already visible in the sentence before the blank
 * (e.g. `Ça me surprend qu'il y ___` with `avoir (il y a)` -> `avoir`).
 */
export function normalizeFrClozeRedundantBaseVerb(item: StudyItem): StudyItem {
  if (item.language !== "FR" || item.exerciseType !== "cloze") return item;
  const payload = item.payload as ClozePayload | undefined;
  if (!payload || typeof payload !== "object") return item;
  if (typeof payload.baseVerb !== "string" || !payload.baseVerb.trim()) return item;
  if (typeof payload.before !== "string") return item;
  if (!FR_REDUNDANT_IL_Y_A_HINT_RE.test(payload.baseVerb)) return item;
  FR_REDUNDANT_IL_Y_A_HINT_RE.lastIndex = 0;

  if (!/\bil\s+y(?:\s+en)?\s*$/i.test(payload.before.trim())) {
    return item;
  }

  const cleaned = payload.baseVerb
    .replace(FR_REDUNDANT_IL_Y_A_HINT_RE, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned || cleaned === payload.baseVerb.trim()) return item;

  return {
    ...item,
    payload: {
      ...payload,
      baseVerb: cleaned,
    },
  };
}

/**
 * Run all safe, idempotent Cloze normalizations on a StudyItem (FR leading subject
 * pronoun, FR leading `y`, FR redundant `(il y a)` hint, and JP spoiler/misleading `baseVerb`).
 */
export function normalizeClozeStudyItem(item: StudyItem): StudyItem {
  if (item.exerciseType !== "cloze") return item;
  if (item.language === "FR") {
    return normalizeFrClozeRedundantBaseVerb(
      normalizeFrClozeLeadingY(normalizeFrClozeLeadingSubject(item))
    );
  }
  if (item.language === "JP") {
    return normalizeJpClozeSpoilerBaseVerb(item);
  }
  return item;
}
