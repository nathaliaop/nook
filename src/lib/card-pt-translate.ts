import { normalizeCardDefinition } from "@/lib/typography";
import type {
  ClozePayload,
  NuancePayload,
  ProducePayload,
  StudyItem,
  TransformPayload,
  UiLocale,
  VocabPayload,
} from "@/types/nook";

// Unambiguous Portuguese function, grammar, and gloss words (not shared with English).
const PT_STRONG_WORDS = new Set([
  "não",
  "nao",
  "você",
  "voce",
  "vocês",
  "voces",
  "para",
  "pelo",
  "pela",
  "pelos",
  "pelas",
  "com",
  "sem",
  "como",
  "quando",
  "onde",
  "porque",
  "também",
  "tambem",
  "ainda",
  "apenas",
  "sempre",
  "nunca",
  "muito",
  "muita",
  "muitos",
  "muitas",
  "mais",
  "menos",
  "entre",
  "sobre",
  "após",
  "apos",
  "antes",
  "depois",
  "durante",
  "através",
  "atraves",
  "enquanto",
  "embora",
  "porém",
  "porem",
  "então",
  "entao",
  "assim",
  "aqui",
  "hoje",
  "ontem",
  "amanhã",
  "amanha",
  "agora",
  "já",
  "só",
  "até",
  "numa",
  "num",
  "nessa",
  "nesse",
  "nesta",
  "neste",
  "dessa",
  "desse",
  "desta",
  "deste",
  "disso",
  "nisso",
  "aos",
  "às",
  "das",
  "dos",
  "nas",
  "nos",
  "uma",
  "umas",
  "uns",
  "seu",
  "sua",
  "seus",
  "suas",
  "meu",
  "minha",
  "meus",
  "minhas",
  "nosso",
  "nossa",
  "isso",
  "isto",
  "aquilo",
  "esse",
  "essa",
  "este",
  "esta",
  "aquele",
  "aquela",
  "quem",
  "qual",
  "quais",
  "tudo",
  "nada",
  "algo",
  "alguém",
  "alguem",
  "ninguém",
  "ninguem",
  "cada",
  "todo",
  "toda",
  "todos",
  "todas",
  "outro",
  "outra",
  "outros",
  "outras",
  "mesmo",
  "mesma",
  "próprio",
  "própria",
  "significa",
  "usado",
  "usada",
  "usados",
  "usadas",
  "usamos",
  "indica",
  "expressa",
  "diferença",
  "exemplo",
  "frase",
  "verbo",
  "substantivo",
  "adjetivo",
  "preposição",
  "subjuntivo",
  "infinitivo",
  "particípio",
  "passado",
  "futuro",
  "presente",
  "coisa",
  "jeito",
  "pessoa",
  "pessoas",
  "lugar",
  "tempo",
  "vez",
  "vezes",
  "dia",
  "dias",
  "ano",
  "anos",
  "hora",
  "horas",
  "pode",
  "podem",
  "deve",
  "devem",
  "está",
  "estão",
  "estava",
  "são",
  "foi",
  "foram",
  "será",
  "era",
  "eram",
  "tem",
  "têm",
  "tinha",
  "ter",
  "fazer",
  "faz",
  "dizer",
  "diz",
  "vai",
  "vão",
  "dar",
  "dá",
  "ver",
  "vê",
  "usar",
  "usa",
  "ficar",
  "fica",
  "pedir",
  "pede",
  "falar",
  "fala",
  "sentir",
  "tomar",
  "colocar",
  "deixar",
  "passar",
  "chegar",
  "sair",
  "entrar",
  "voltar",
  "levar",
  "trazer",
  "pensar",
  "achar",
  "saber",
  "conhecer",
  "querer",
  "precisar",
  "gostar",
  "parecer",
  "acontecer",
  "tornar",
  "significar",
  "traduzir",
  "referir",
  "mas",
  "pois",
  "logo",
  "melhor",
  "pior",
  "maior",
  "menor",
  "bom",
  "boa",
  "bons",
  "boas",
  "grande",
  "pequeno",
  "pequena",
  "novo",
  "nova",
  "velho",
  "velha",
  "certo",
  "certa",
  "errado",
  "errada",
  "perto",
  "longe",
  "dentro",
  "fora",
  "cima",
  "baixo",
  "frente",
  "trás",
  "lado",
  "meio",
  "fim",
  "início",
  "começo",
  "parte",
  "forma",
  "modo",
  "tipo",
  "caso",
  "nível",
  "grau",
  "sentido",
  "contexto",
  "palavra",
  "palavras",
  "expressão",
  "oração",
  "sujeito",
  "objeto",
  "pronome",
  "artigo",
  "advérbio",
  "conjunção",
  "locução",
  "registro",
  "gíria",
  "coloquial",
  "educado",
  "educada",
  "polido",
  "polida",
  "humilde",
  "respeitoso",
  "respeitosa",
  "direto",
  "direta",
  "indireto",
  "indireta",
  "literalmente",
  "geralmente",
  "normalmente",
  "frequentemente",
  "especialmente",
  "principalmente",
  "exatamente",
  "provavelmente",
  "quase",
  "pouco",
  "bastante",
  "demais",
  "bem",
  "em",
  "da",
  "do",
  "de",
  "na",
  "no",
  "ao",
  "ou",
  "nem",
  "que",
]);

// Unambiguous English function, grammar, and common gloss words.
// Intentionally excludes words that collide with Portuguese ("a", "as", "do", "no", "em", "se", "so")
// and exact EN/PT cognates ("formal", "informal", "local", "familiar", "social", "digital", "manual").
const EN_STRONG_WORDS = new Set([
  "the",
  "and",
  "of",
  "to",
  "for",
  "with",
  "from",
  "about",
  "into",
  "onto",
  "after",
  "before",
  "without",
  "between",
  "through",
  "during",
  "while",
  "when",
  "where",
  "what",
  "which",
  "who",
  "whom",
  "whose",
  "why",
  "how",
  "that",
  "this",
  "these",
  "those",
  "there",
  "here",
  "they",
  "them",
  "their",
  "your",
  "yours",
  "our",
  "ours",
  "his",
  "her",
  "hers",
  "its",
  "my",
  "mine",
  "you",
  "we",
  "she",
  "he",
  "it",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "have",
  "has",
  "had",
  "does",
  "did",
  "will",
  "would",
  "could",
  "should",
  "might",
  "must",
  "can",
  "not",
  "only",
  "also",
  "just",
  "very",
  "too",
  "more",
  "most",
  "much",
  "many",
  "some",
  "any",
  "all",
  "every",
  "each",
  "other",
  "another",
  "same",
  "own",
  "such",
  "than",
  "then",
  "now",
  "still",
  "already",
  "yet",
  "always",
  "never",
  "often",
  "usually",
  "sometimes",
  "almost",
  "even",
  "both",
  "either",
  "neither",
  "because",
  "although",
  "though",
  "since",
  "until",
  "unless",
  "whether",
  "if",
  "in",
  "at",
  "by",
  "up",
  "down",
  "out",
  "off",
  "over",
  "under",
  "again",
  "away",
  "back",
  "an",
  "but",
  "or",
  "like",
  "used",
  "means",
  "meaning",
  "literally",
  "someone",
  "something",
  "anyone",
  "anything",
  "everyone",
  "everything",
  "nobody",
  "nothing",
  "oneself",
  "myself",
  "yourself",
  "himself",
  "herself",
  "itself",
  "ourselves",
  "themselves",
  "person",
  "people",
  "thing",
  "things",
  "way",
  "ways",
  "time",
  "times",
  "day",
  "days",
  "year",
  "years",
  "hour",
  "hours",
  "word",
  "words",
  "sentence",
  "sentences",
  "verb",
  "verbs",
  "noun",
  "nouns",
  "adjective",
  "adverb",
  "pronoun",
  "preposition",
  "conjunction",
  "clause",
  "tense",
  "polite",
  "casual",
  "humble",
  "blunt",
  "slang",
  "unlike",
  "instead",
  "rather",
  "however",
  "therefore",
  "example",
  "examples",
  "difference",
  "against",
  "toward",
  "towards",
  "within",
  "across",
  "along",
  "around",
  "behind",
  "below",
  "beneath",
  "beside",
  "beyond",
  // Common single- or two-word gloss words seen in English card definitions/overrides
  "white",
  "black",
  "red",
  "blue",
  "green",
  "yellow",
  "brown",
  "gray",
  "grey",
  "burn",
  "symbol",
  "order",
  "command",
  "instruction",
  "prohibition",
  "ban",
  "young",
  "early",
  "interest",
  "financial",
  "intimate",
  "kind",
  "helpful",
  "delivery",
  "mail",
  "toilet",
  "father",
  "mother",
  "brother",
  "sister",
  "child",
  "children",
  "friend",
  "friends",
  "family",
  "doctor",
  "teacher",
  "boss",
  "client",
  "news",
  "letter",
  "train",
  "ticket",
  "station",
  "bus",
  "car",
  "house",
  "home",
  "office",
  "business",
  "school",
  "work",
  "study",
  "walk",
  "stroll",
  "run",
  "eat",
  "drink",
  "sleep",
  "wake",
  "speak",
  "talk",
  "tell",
  "say",
  "ask",
  "answer",
  "read",
  "write",
  "listen",
  "watch",
  "see",
  "look",
  "find",
  "get",
  "give",
  "take",
  "make",
  "put",
  "keep",
  "hold",
  "bring",
  "carry",
  "send",
  "come",
  "go",
  "leave",
  "arrive",
  "stay",
  "stop",
  "begin",
  "start",
  "end",
  "finish",
  "open",
  "close",
  "turn",
  "move",
  "change",
  "grow",
  "become",
  "seem",
  "feel",
  "think",
  "know",
  "understand",
  "remember",
  "forget",
  "learn",
  "teach",
  "help",
  "try",
  "use",
  "need",
  "want",
  "love",
  "hate",
  "hope",
  "wish",
  "wait",
  "pass",
  "protect",
  "visit",
  "follow",
  "meet",
  "join",
  "share",
  "add",
  "cut",
  "break",
  "fold",
  "snap",
  "attach",
  "apply",
  "dip",
  "cook",
  "boil",
  "simmer",
  "stew",
  "load",
  "place",
  "direct",
  "focus",
  "ancient",
  "old",
  "new",
  "big",
  "small",
  "long",
  "short",
  "high",
  "low",
  "fast",
  "slow",
  "hot",
  "cold",
  "warm",
  "cool",
  "good",
  "bad",
  "right",
  "wrong",
  "true",
  "false",
  "hard",
  "soft",
  "heavy",
  "light",
  "easy",
  "difficult",
  "quick",
  "sharp",
  "thick",
  "thin",
  "wide",
  "narrow",
  "deep",
  "shallow",
  "full",
  "empty",
  "clean",
  "dirty",
  "dark",
  "bright",
  "loud",
  "quiet",
  "silent",
  "safe",
  "dangerous",
  "famous",
  "special",
  "common",
  "rare",
  "unusual",
  "strange",
  "funny",
  "sad",
  "happy",
  "angry",
  "afraid",
  "tired",
  "hungry",
  "thirsty",
  "sick",
  "ill",
  "healthy",
  "rich",
  "poor",
  "free",
  "busy",
  "ready",
  "late",
  "soon",
  "forever",
  "eternity",
  "speed",
  "scam",
  "swindle",
  "mess",
  "chaos",
  "stove",
  "cooker",
  "shame",
  "regret",
  "mistake",
  "favor",
  "duty",
  "duties",
  "report",
  "party",
  "bag",
  "money",
  "water",
  "food",
  "tea",
  "coffee",
  "paper",
  "cloth",
  "branch",
  "pencil",
  "bone",
  "button",
  "cream",
  "sauce",
  "liquid",
  "flavor",
  "angle",
  "point",
  "spot",
  "slot",
  "gap",
  "niche",
  "opening",
  "parking",
  "property",
  "land",
  "role",
  "figure",
  "event",
  "fact",
  "facts",
  "action",
  "crude",
  "outdated",
  "stuff",
  "overload",
  "annoy",
  "fade",
  "subside",
  "cease",
  "possess",
  "exist",
  "postpone",
  "disappear",
  "disconnect",
  "harassment",
  "dissatisfied",
  "unfair",
  "treatment",
  "affects",
  "public",
  "service",
  "facility",
  "opportunity",
  "schedule",
  "schedules",
  "announcement",
  "announcements",
  "tracking",
  "package",
  "airport",
  "printed",
  "sign",
  "signs",
  "machine",
  "machines",
  "product",
  "products",
  "specialty",
  "specialties",
  "trigger",
  "warning",
  "copyright",
  "address",
  "title",
  "ceremony",
  "examination",
  "audition",
  "interview",
  "rule",
  "rules",
  "promise",
  "promises",
]);

const PT_SUFFIX_RE =
  /(?:ção|ções|são|sões|mente|dade|dades|mento|mentos|eiro|eira|eiros|eiras|inho|inha|ável|ível|oso|osa|osos|osas)$/i;

const EN_SUFFIX_RE = /(?:ing|ness|ful|less|ship|hood|wards?|ly)$/i;
const EN_CONTRACTION_RE = /^[a-z]+(?:n't|'re|'ve|'ll|'m|'d|'s)$/i;

/**
 * Conservative heuristic that returns true when learner-facing text is clearly English
 * (and not Brazilian Portuguese). Designed for zero false positives on PT-BR text.
 */
export function looksLikeEnglishText(raw: string | undefined | null): boolean {
  if (!raw) return false;
  const cleaned = raw
    // Strip French guillemet quotes (always target-language examples, never learner prose)
    .replace(/«[^»]*»/g, " ")
    // Strip inline CJK / kana characters so Japanese snippets do not distort Latin word counts
    .replace(/[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]+/g, " ")
    .trim();

  if (!cleaned) return false;

  const tokens = cleaned
    .toLowerCase()
    .match(/[a-zà-öø-ÿ]+(?:'[a-zà-öø-ÿ]+)?/gi);

  if (!tokens || tokens.length === 0) return false;

  let ptScore = 0;
  let enScore = 0;

  for (const rawToken of tokens) {
    const token = rawToken.toLowerCase();

    // Tilde vowels (ã, õ) are uniquely Portuguese among EN/FR/PT.
    if (/[ãõ]/.test(token)) {
      ptScore += 3;
      continue;
    }

    if (EN_CONTRACTION_RE.test(token)) {
      enScore += 3;
      continue;
    }

    if (PT_STRONG_WORDS.has(token)) {
      ptScore += 2;
      continue;
    }

    if (EN_STRONG_WORDS.has(token)) {
      enScore += 2;
      continue;
    }

    if (token.length >= 5 && PT_SUFFIX_RE.test(token)) {
      ptScore += 2;
      continue;
    }

    if (token.length >= 5 && EN_SUFFIX_RE.test(token) && !/[à-öø-ÿ]/.test(token)) {
      enScore += 2;
      continue;
    }
  }

  if (enScore < 2) return false;
  if (ptScore === 0) return true;
  return enScore > ptScore * 1.5;
}

const PT_ACCENT_RE = /[ãõçáéíóúâêôà]/i;
const PT_INFINITIVE_RE = /^[a-záéíóúâêôãõç]{3,}(?:ar|er|ir)$/i;

/**
 * Heuristic check for legacy untagged Portuguese custom overrides when viewing in EN mode.
 */
export function looksLikePortugueseText(raw: string | undefined | null): boolean {
  if (!raw) return false;
  const cleaned = raw
    .replace(/«[^»]*»/g, " ")
    .replace(/[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]+/g, " ")
    .trim();
  if (!cleaned) return false;
  if (looksLikeEnglishText(cleaned)) return false;

  const tokens = cleaned
    .toLowerCase()
    .match(/[a-zà-öø-ÿ]+(?:'[a-zà-öø-ÿ]+)?/gi);
  if (!tokens || tokens.length === 0) return false;

  let ptScore = 0;
  let enScore = 0;

  for (const rawToken of tokens) {
    const token = rawToken.toLowerCase();
    if (/[ãõç]/.test(token)) {
      ptScore += 3;
      continue;
    }
    if (PT_ACCENT_RE.test(token)) {
      ptScore += 2;
      continue;
    }
    if (EN_CONTRACTION_RE.test(token)) {
      enScore += 3;
      continue;
    }
    if (PT_STRONG_WORDS.has(token)) {
      ptScore += 2;
      continue;
    }
    if (EN_STRONG_WORDS.has(token)) {
      enScore += 2;
      continue;
    }
    if (token.length >= 5 && PT_SUFFIX_RE.test(token)) {
      ptScore += 2;
      continue;
    }
    if (token.length >= 5 && EN_SUFFIX_RE.test(token) && !/[à-öø-ÿ]/.test(token)) {
      enScore += 2;
      continue;
    }
    if (PT_INFINITIVE_RE.test(token)) {
      ptScore += 1;
    }
  }

  if (ptScore < 2) return false;
  if (enScore === 0) return true;
  return ptScore > enScore * 1.5;
}

/**
 * Resolves the manual override meaning for the active UI locale.
 * Prefers the locale-specific manual or translated meaning, falling back to
 * the legacy `meaning` field or the sibling locale while a translation is pending.
 */
export function resolveCustomOverrideMeaning(
  overrides:
    | {
        meaning?: string;
        meaningEn?: string;
        meaningPt?: string;
      }
    | undefined
    | null,
  locale: UiLocale
): string | undefined {
  if (!overrides) return undefined;
  const preferred = locale === "pt" ? overrides.meaningPt : overrides.meaningEn;
  if (typeof preferred === "string" && preferred.trim()) {
    return preferred.trim();
  }
  if (typeof overrides.meaning === "string" && overrides.meaning.trim()) {
    return overrides.meaning.trim();
  }
  const fallback = locale === "pt" ? overrides.meaningEn : overrides.meaningPt;
  return typeof fallback === "string" && fallback.trim() ? fallback.trim() : undefined;
}

export interface PendingOverrideTranslation {
  sourceText: string;
  sourceLocale: UiLocale;
  targetLocale: UiLocale;
}

/**
 * Determines whether a card's manual override meaning needs translation into the
 * sibling locale (PT -> EN or EN -> PT). Authoritative manual edits are never
 * overwritten in the locale they were authored in.
 */
export function getPendingOverrideTranslation(params: {
  overrides:
    | {
        meaning?: string;
        meaningEn?: string;
        meaningPt?: string;
        meaningSourceLocale?: UiLocale;
      }
    | undefined
    | null;
  locale: UiLocale;
  isNonCoreKoreader?: boolean;
}): PendingOverrideTranslation | null {
  const { overrides, locale, isNonCoreKoreader } = params;
  if (isNonCoreKoreader || !overrides) return null;

  const meaningEn = overrides.meaningEn?.trim() || "";
  const meaningPt = overrides.meaningPt?.trim() || "";
  const legacyMeaning = overrides.meaning?.trim() || "";
  const sourceLocale = overrides.meaningSourceLocale;

  if (sourceLocale === "pt") {
    const ptSource = meaningPt || legacyMeaning;
    if (ptSource && !meaningEn) {
      return { sourceText: ptSource, sourceLocale: "pt", targetLocale: "en" };
    }
    return null;
  }

  if (sourceLocale === "en") {
    const enSource = meaningEn || legacyMeaning;
    if (enSource && !meaningPt) {
      return { sourceText: enSource, sourceLocale: "en", targetLocale: "pt" };
    }
    return null;
  }

  // Legacy single-field override (no meaningSourceLocale recorded yet)
  if (!legacyMeaning) return null;
  if (locale === "pt" && !meaningPt && looksLikeEnglishText(legacyMeaning)) {
    return { sourceText: legacyMeaning, sourceLocale: "en", targetLocale: "pt" };
  }
  if (locale === "en" && !meaningEn && looksLikePortugueseText(legacyMeaning)) {
    return { sourceText: legacyMeaning, sourceLocale: "pt", targetLocale: "en" };
  }
  return null;
}

/**
 * Builds the next `customOverrides` object after a manual card edit in `sourceLocale`.
 * Manual edits always rule: editing the meaning stores the text in `sourceLocale`
 * and clears any stale sibling-locale translation so it will be re-translated cleanly.
 */
export function buildManualEditedCustomOverrides(params: {
  existing:
    | {
        front?: string;
        meaning?: string;
        meaningEn?: string;
        meaningPt?: string;
        meaningSourceLocale?: UiLocale;
      }
    | undefined;
  front: string;
  meaning: string;
  sourceLocale: UiLocale;
}): {
  overrides: {
    front?: string;
    meaning?: string;
    meaningEn?: string;
    meaningPt?: string;
    meaningSourceLocale?: UiLocale;
  };
  meaningChanged: boolean;
} {
  const { existing, front, meaning, sourceLocale } = params;
  const trimmedMeaning = meaning.trim();

  if (!trimmedMeaning) {
    return {
      overrides: { front, meaning: "" },
      meaningChanged: Boolean(
        existing?.meaning?.trim() || existing?.meaningEn?.trim() || existing?.meaningPt?.trim()
      ),
    };
  }

  const prevForLocale = resolveCustomOverrideMeaning(existing, sourceLocale)?.trim() ?? "";
  if (existing && prevForLocale === trimmedMeaning) {
    return {
      overrides: {
        ...existing,
        front,
      },
      meaningChanged: false,
    };
  }

  return {
    overrides: {
      front,
      meaning,
      ...(sourceLocale === "pt" ? { meaningPt: meaning } : { meaningEn: meaning }),
      meaningSourceLocale: sourceLocale,
    },
    meaningChanged: true,
  };
}

/**
 * Applies a translated sibling-locale meaning without overwriting the learner's
 * authoritative manual edit. Returns `null` if the manual edit changed in the meantime.
 */
export function applyTranslatedOverrideToCustomOverrides(params: {
  existing:
    | {
        front?: string;
        meaning?: string;
        meaningEn?: string;
        meaningPt?: string;
        meaningSourceLocale?: UiLocale;
      }
    | undefined;
  expectedSourceMeaning: string;
  translatedMeaning: string;
  targetLocale: UiLocale;
}): {
  front?: string;
  meaning?: string;
  meaningEn?: string;
  meaningPt?: string;
  meaningSourceLocale?: UiLocale;
} | null {
  const { existing, expectedSourceMeaning, translatedMeaning, targetLocale } = params;
  const expected = expectedSourceMeaning.trim();
  const translated = translatedMeaning.trim();
  if (!existing || !expected || !translated) return null;

  if (targetLocale === "en") {
    const currentPt = existing.meaningPt?.trim() || existing.meaning?.trim() || "";
    if (currentPt !== expected) return null;
    return {
      ...existing,
      meaning: existing.meaning ?? expected,
      meaningPt: existing.meaningPt?.trim() || expected,
      meaningEn: translated,
      meaningSourceLocale: existing.meaningSourceLocale ?? "pt",
    };
  }

  const currentEn = existing.meaningEn?.trim() || existing.meaning?.trim() || "";
  if (currentEn !== expected) return null;
  return {
    ...existing,
    meaning:
      existing.meaningSourceLocale === "en" ? (existing.meaning ?? expected) : translated,
    meaningEn: existing.meaningEn?.trim() || expected,
    meaningPt: translated,
    meaningSourceLocale: existing.meaningSourceLocale ?? "en",
  };
}

const inFlightOverrideTranslations = new Set<string>();

export function buildOverrideTranslationKey(
  itemId: string,
  targetLocale: UiLocale,
  sourceText: string
): string {
  return `${itemId}::${targetLocale}::${sourceText.trim()}`;
}

export function claimOverrideTranslationKey(key: string): boolean {
  if (inFlightOverrideTranslations.has(key)) return false;
  inFlightOverrideTranslations.add(key);
  return true;
}

export function releaseOverrideTranslationKey(key: string): void {
  inFlightOverrideTranslations.delete(key);
}

export function extractItemLearnerTexts(item: StudyItem): string[] {
  const texts: string[] = [];
  const push = (v: unknown) => {
    if (typeof v === "string" && v.trim().length > 0) {
      texts.push(v.trim());
    }
  };

  if (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") {
    const p = item.payload as Partial<VocabPayload>;
    push(p.meaning);
    push(p.exampleEnglish);
    push(p.askHint);
  } else if (item.exerciseType === "cloze") {
    const p = item.payload as Partial<ClozePayload>;
    push(p.cue);
    push(p.explanation);
    push(p.askHint);
    if (Array.isArray(p.variants)) {
      for (const v of p.variants) {
        push(v.cue);
        push(v.explanation);
        push(v.askHint);
      }
    }
  } else if (item.exerciseType === "nuance") {
    const p = item.payload as Partial<NuancePayload>;
    push(p.prompt);
    push(p.askHint);
    if (Array.isArray(p.options)) {
      for (const o of p.options) push(o.explanation);
    }
    if (Array.isArray(p.variants)) {
      for (const v of p.variants) {
        push(v.prompt);
        push(v.askHint);
        if (Array.isArray(v.options)) {
          for (const o of v.options) push(o.explanation);
        }
      }
    }
  } else if (item.exerciseType === "produce") {
    const p = item.payload as Partial<ProducePayload>;
    push(p.cue);
    push(p.placeholder);
    push(p.explanation);
    push(p.askHint);
    if (Array.isArray(p.variants)) {
      for (const v of p.variants) {
        push(v.cue);
        push(v.placeholder);
        push(v.explanation);
        push(v.askHint);
      }
    }
  } else if (item.exerciseType === "transform") {
    const p = item.payload as Partial<TransformPayload>;
    push(p.cue);
    push(p.placeholder);
    push(p.explanation);
    push(p.askHint);
    if (Array.isArray(p.variants)) {
      for (const v of p.variants) {
        push(v.cue);
        push(v.placeholder);
        push(v.explanation);
        push(v.askHint);
      }
    }
  }

  return texts;
}

export function needsPtCardTranslation(params: {
  item: StudyItem;
  customOverrideMeaning?: string;
  locale: UiLocale;
  isNonCoreKoreader?: boolean;
}): { translateItem: boolean; translateOverride: boolean } {
  const { item, customOverrideMeaning, locale, isNonCoreKoreader } = params;
  if (locale !== "pt") {
    return { translateItem: false, translateOverride: false };
  }

  const isDocItem = typeof item.id === "string" && item.id.startsWith("doc-");
  const translateItem =
    isDocItem &&
    item.contentLocale !== "pt" &&
    looksLikeEnglishText(extractItemLearnerTexts(item).join(" "));

  const trimmedOverride = customOverrideMeaning?.trim();
  const translateOverride =
    !isNonCoreKoreader && Boolean(trimmedOverride) && looksLikeEnglishText(trimmedOverride);

  return { translateItem, translateOverride };
}

export interface CardPtTranslationPatch {
  meaning?: string;
  exampleEnglish?: string;
  cue?: string;
  prompt?: string;
  placeholder?: string;
  explanation?: string;
  askHint?: string;
  optionExplanations?: string[];
  variants?: Array<{
    cue?: string;
    prompt?: string;
    placeholder?: string;
    explanation?: string;
    askHint?: string;
    optionExplanations?: string[];
  }>;
}

function cleanNonEmpty(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * Strictly merges only learner-facing translated strings onto a cloned StudyItem.
 * Target-language text and grading fields (word, reading, before, after, baseVerb,
 * acceptedAnswers, answerDisplay, requiredKeywords, sampleAnswer, options[].text)
 * are structurally guaranteed to stay verbatim.
 */
export function applyCardPtTranslation(
  item: StudyItem,
  patch: CardPtTranslationPatch
): StudyItem {
  if (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") {
    const p = item.payload as VocabPayload;
    const nextMeaning = cleanNonEmpty(patch.meaning);
    const nextExample = cleanNonEmpty(patch.exampleEnglish);
    const nextAskHint = cleanNonEmpty(patch.askHint);
    return {
      ...item,
      contentLocale: "pt",
      payload: {
        ...p,
        ...(nextMeaning ? { meaning: normalizeCardDefinition(nextMeaning) } : {}),
        ...(nextExample ? { exampleEnglish: nextExample } : {}),
        ...(nextAskHint ? { askHint: nextAskHint } : {}),
      },
    };
  }

  if (item.exerciseType === "cloze") {
    const p = item.payload as ClozePayload;
    const nextCue = cleanNonEmpty(patch.cue);
    const nextExplanation = cleanNonEmpty(patch.explanation);
    const nextAskHint = cleanNonEmpty(patch.askHint);
    const nextVariants =
      Array.isArray(p.variants) && Array.isArray(patch.variants)
        ? p.variants.map((v, idx) => {
            const vp = patch.variants?.[idx];
            if (!vp) return v;
            const vc = cleanNonEmpty(vp.cue);
            const ve = cleanNonEmpty(vp.explanation);
            const va = cleanNonEmpty(vp.askHint);
            return {
              ...v,
              ...(vc ? { cue: vc } : {}),
              ...(ve ? { explanation: ve } : {}),
              ...(va ? { askHint: va } : {}),
            };
          })
        : p.variants;
    return {
      ...item,
      contentLocale: "pt",
      payload: {
        ...p,
        ...(nextCue ? { cue: nextCue } : {}),
        ...(nextExplanation ? { explanation: nextExplanation } : {}),
        ...(nextAskHint ? { askHint: nextAskHint } : {}),
        ...(nextVariants ? { variants: nextVariants } : {}),
      },
    };
  }

  if (item.exerciseType === "nuance") {
    const p = item.payload as NuancePayload;
    const nextPrompt = cleanNonEmpty(patch.prompt);
    const nextAskHint = cleanNonEmpty(patch.askHint);
    const nextOptions = Array.isArray(p.options)
      ? p.options.map((opt, idx) => {
          const translatedExp = cleanNonEmpty(patch.optionExplanations?.[idx]);
          return translatedExp ? { ...opt, explanation: translatedExp } : opt;
        })
      : p.options;
    const nextVariants =
      Array.isArray(p.variants) && Array.isArray(patch.variants)
        ? p.variants.map((v, idx) => {
            const vp = patch.variants?.[idx];
            if (!vp) return v;
            const vPrompt = cleanNonEmpty(vp.prompt);
            const vAsk = cleanNonEmpty(vp.askHint);
            const vOpts = Array.isArray(v.options)
              ? v.options.map((opt, optIdx) => {
                  const tExp = cleanNonEmpty(vp.optionExplanations?.[optIdx]);
                  return tExp ? { ...opt, explanation: tExp } : opt;
                })
              : v.options;
            return {
              ...v,
              ...(vPrompt ? { prompt: vPrompt } : {}),
              ...(vAsk ? { askHint: vAsk } : {}),
              options: vOpts,
            };
          })
        : p.variants;
    return {
      ...item,
      contentLocale: "pt",
      payload: {
        ...p,
        ...(nextPrompt ? { prompt: nextPrompt } : {}),
        ...(nextAskHint ? { askHint: nextAskHint } : {}),
        options: nextOptions,
        ...(nextVariants ? { variants: nextVariants } : {}),
      },
    };
  }

  if (item.exerciseType === "produce") {
    const p = item.payload as ProducePayload;
    const nextCue = cleanNonEmpty(patch.cue);
    const nextPlaceholder = cleanNonEmpty(patch.placeholder);
    const nextExplanation = cleanNonEmpty(patch.explanation);
    const nextAskHint = cleanNonEmpty(patch.askHint);
    const nextVariants =
      Array.isArray(p.variants) && Array.isArray(patch.variants)
        ? p.variants.map((v, idx) => {
            const vp = patch.variants?.[idx];
            if (!vp) return v;
            const vc = cleanNonEmpty(vp.cue);
            const vph = cleanNonEmpty(vp.placeholder);
            const ve = cleanNonEmpty(vp.explanation);
            const va = cleanNonEmpty(vp.askHint);
            return {
              ...v,
              ...(vc ? { cue: vc } : {}),
              ...(vph ? { placeholder: vph } : {}),
              ...(ve ? { explanation: ve } : {}),
              ...(va ? { askHint: va } : {}),
            };
          })
        : p.variants;
    return {
      ...item,
      contentLocale: "pt",
      payload: {
        ...p,
        ...(nextCue ? { cue: nextCue } : {}),
        ...(nextPlaceholder ? { placeholder: nextPlaceholder } : {}),
        ...(nextExplanation ? { explanation: nextExplanation } : {}),
        ...(nextAskHint ? { askHint: nextAskHint } : {}),
        ...(nextVariants ? { variants: nextVariants } : {}),
      },
    };
  }

  if (item.exerciseType === "transform") {
    const p = item.payload as TransformPayload;
    const nextCue = cleanNonEmpty(patch.cue);
    const nextPlaceholder = cleanNonEmpty(patch.placeholder);
    const nextExplanation = cleanNonEmpty(patch.explanation);
    const nextAskHint = cleanNonEmpty(patch.askHint);
    const nextVariants =
      Array.isArray(p.variants) && Array.isArray(patch.variants)
        ? p.variants.map((v, idx) => {
            const vp = patch.variants?.[idx];
            if (!vp) return v;
            const vc = cleanNonEmpty(vp.cue);
            const vph = cleanNonEmpty(vp.placeholder);
            const ve = cleanNonEmpty(vp.explanation);
            const va = cleanNonEmpty(vp.askHint);
            return {
              ...v,
              ...(vc ? { cue: vc } : {}),
              ...(vph ? { placeholder: vph } : {}),
              ...(ve ? { explanation: ve } : {}),
              ...(va ? { askHint: va } : {}),
            };
          })
        : p.variants;
    return {
      ...item,
      contentLocale: "pt",
      payload: {
        ...p,
        ...(nextCue ? { cue: nextCue } : {}),
        ...(nextPlaceholder ? { placeholder: nextPlaceholder } : {}),
        ...(nextExplanation ? { explanation: nextExplanation } : {}),
        ...(nextAskHint ? { askHint: nextAskHint } : {}),
        ...(nextVariants ? { variants: nextVariants } : {}),
      },
    };
  }

  return { ...item, contentLocale: "pt" };
}
