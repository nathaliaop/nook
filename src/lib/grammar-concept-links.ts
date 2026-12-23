import type { Language } from "@/types/nook";

export type GrammarCueSegment =
  | { type: "text"; text: string }
  | { type: "link"; text: string; href: string; label: string };

interface GrammarConceptRule {
  aliases: string[];
  href: string;
  label: string;
}

const FR_GRAMMAR_RULES: GrammarConceptRule[] = [
  {
    aliases: [
      "subjonctif passé",
      "subjuntivo passado",
      "passado do subjuntivo",
      "past subjunctive",
      "subjunctive past",
    ],
    href: "/lessons/defi-3-5?lesson=3",
    label: "Défi 3 U5 L83",
  },
  {
    aliases: [
      "subjonctif présent",
      "presente do subjuntivo",
      "present subjunctive",
      "subjunctive present",
      "subjonctif",
      "subjuntivo",
      "subjunctive",
    ],
    href: "/lessons/defi-3-2?lesson=0",
    label: "Défi 3 U2 L69",
  },
  {
    aliases: [
      "conditionnel passé",
      "condicional passado",
      "past conditional",
      "conditional past",
    ],
    href: "/lessons/defi-3-9?lesson=0",
    label: "Défi 3 U9 L94",
  },
  {
    aliases: [
      "conditionnel présent",
      "condicional presente",
      "present conditional",
      "conditional present",
      "conditionnel",
      "conditional",
    ],
    href: "/lessons/defi-2-4?lesson=2",
    label: "Défi 2 U4 L47",
  },
  {
    aliases: ["plus-que-parfait", "mais-que-perfeito", "pluperfect", "past perfect"],
    href: "/lessons/defi-3-4?lesson=2",
    label: "Défi 3 U4 L78",
  },
  {
    aliases: ["passé composé"],
    href: "/lessons/defi-2-1?lesson=3",
    label: "Défi 2 U1 L36",
  },
  {
    aliases: ["imparfait", "imperfect"],
    href: "/lessons/defi-2-7?lesson=0",
    label: "Défi 2 U7 L57",
  },
  {
    aliases: ["futur antérieur", "futuro anterior", "future perfect"],
    href: "/lessons/defi-3-9",
    label: "Défi 3 U9",
  },
  {
    aliases: ["futur simple", "futuro simples", "simple future"],
    href: "/lessons/defi-2-4?lesson=0",
    label: "Défi 2 U4 L45",
  },
  {
    aliases: ["impératif", "imperativo", "imperative"],
    href: "/lessons/defi-2-3?lesson=2",
    label: "Défi 2 U3 L43",
  },
  {
    aliases: ["gérondif", "gerúndio", "gerund"],
    href: "/lessons/defi-2-8?lesson=3",
    label: "Défi 2 U8 L64",
  },
  {
    aliases: ["forme passive", "voix passive", "voz passiva", "passive voice"],
    href: "/lessons/defi-3-6?lesson=0",
    label: "Défi 3 U6 L84",
  },
  {
    aliases: [
      "discours rapporté au passé",
      "discurso indireto no passado",
      "past reported speech",
    ],
    href: "/lessons/defi-3-6?lesson=2",
    label: "Défi 3 U6 L86",
  },
  {
    aliases: [
      "participe présent composé",
      "particípio presente composto",
      "compound present participle",
    ],
    href: "/lessons/defi-3-8?lesson=2",
    label: "Défi 3 U8 L92",
  },
  {
    aliases: ["participe présent", "particípio presente", "present participle"],
    href: "/lessons/defi-3-4?lesson=1",
    label: "Défi 3 U4 L77",
  },
  {
    aliases: ["mise en relief"],
    href: "/lessons/defi-3-8?lesson=0",
    label: "Défi 3 U8 L90",
  },
  {
    aliases: [
      "pronoms relatifs composés",
      "pronom relatif composé",
      "compound relative pronouns",
      "compound relative pronoun",
      "pronomes relativos compostos",
      "pronome relativo composto",
    ],
    href: "/lessons/defi-3-3?lesson=0",
    label: "Défi 3 U3 L72",
  },
  {
    aliases: ["infinitif passé", "infinitivo passado", "past infinitive"],
    href: "/lessons/defi-3-4?lesson=3",
    label: "Défi 3 U4 L79",
  },
  {
    aliases: ["adverbes en -ment", "advérbios em -ment"],
    href: "/lessons/defi-2-8?lesson=0",
    label: "Défi 2 U8 L61",
  },
  {
    aliases: ["articles partitifs", "article partitif"],
    href: "/lessons/defi-1-8?lesson=0",
    label: "Défi 1 U8 L29",
  },
  {
    aliases: ["articles contractés", "article contracté"],
    href: "/lessons/defi-1-6?lesson=0",
    label: "Défi 1 U6 L21",
  },
  {
    aliases: ["verbes pronominaux", "verbe pronominal"],
    href: "/lessons/defi-1-5?lesson=0",
    label: "Défi 1 U5 L17",
  },
  {
    aliases: ["pronoms COD", "pronom COD"],
    href: "/lessons/defi-1-7?lesson=2",
    label: "Défi 1 U7 L27",
  },
];

const JP_GRAMMAR_RULES: GrammarConceptRule[] = [
  {
    aliases: ["causative form", "causative", "使役形", "forma causativa", "causativo"],
    href: "/lessons/mnn-48",
    label: "MNN L48",
  },
  {
    aliases: [
      "passive form",
      "passive",
      "受け身形",
      "forma passiva",
      "voz passiva",
      "passiva educada",
      "passiva no passado",
      "passiva direta",
      "passiva indireta",
      "na passiva",
      "da passiva",
    ],
    href: "/lessons/mnn-37",
    label: "MNN L37",
  },
  {
    aliases: ["potential form", "potential", "可能形", "forma potencial"],
    href: "/lessons/mnn-27",
    label: "MNN L27",
  },
  {
    aliases: ["volitional form", "volitional", "意向形", "forma volitiva"],
    href: "/lessons/mnn-31",
    label: "MNN L31",
  },
  {
    aliases: ["imperative form", "imperative", "命令形", "forma imperativa"],
    href: "/lessons/mnn-33",
    label: "MNN L33",
  },
  {
    aliases: ["prohibitive form", "prohibitive", "禁止形", "forma proibitiva"],
    href: "/lessons/mnn-33",
    label: "MNN L33",
  },
  {
    aliases: [
      "ば-conditional form",
      "ば-conditional",
      "conditional form",
      "ba-form",
      "ば-form",
      "forma condicional",
      "condicional em ば",
      "condicional ば",
    ],
    href: "/lessons/mnn-35",
    label: "MNN L35",
  },
  {
    aliases: ["plain form", "普通形", "forma simples"],
    href: "/lessons/mnn-20",
    label: "MNN L20",
  },
  {
    aliases: ["te-form", "て-form", "forma て"],
    href: "/lessons/mnn-14",
    label: "MNN L14",
  },
  {
    aliases: ["nai-form", "ない-form", "forma ない"],
    href: "/lessons/mnn-17",
    label: "MNN L17",
  },
  {
    aliases: ["dictionary form", "辞書形", "forma de dicionário"],
    href: "/lessons/mnn-18",
    label: "MNN L18",
  },
  {
    aliases: ["ta-form", "た-form", "forma た"],
    href: "/lessons/mnn-19",
    label: "MNN L19",
  },
  {
    aliases: ["masu-form", "ます-form", "forma ます"],
    href: "/lessons/mnn-4",
    label: "MNN L4",
  },
  {
    aliases: ["respectful form", "sonkeigo", "尊敬語"],
    href: "/lessons/mnn-49",
    label: "MNN L49",
  },
  {
    aliases: ["humble form", "kenjougo", "kenjōgo", "謙譲語"],
    href: "/lessons/mnn-50",
    label: "MNN L50",
  },
];

interface CompiledAlias {
  alias: string;
  lower: string;
  href: string;
  label: string;
  startsWithWord: boolean;
  endsWithWord: boolean;
}

const WORD_CHAR_RE = /^[\p{L}\p{N}]$/u;

function isLatinWordChar(ch: string | undefined): boolean {
  if (!ch) return false;
  // Japanese kana/kanji don't use spaces as word boundaries
  if (/[\u3040-\u30ff\u3400-\u9fff]/u.test(ch)) return false;
  return WORD_CHAR_RE.test(ch);
}

function compileRules(rules: GrammarConceptRule[]): CompiledAlias[] {
  const flat: CompiledAlias[] = [];
  for (const rule of rules) {
    for (const rawAlias of rule.aliases) {
      const alias = rawAlias.normalize("NFC");
      flat.push({
        alias,
        lower: alias.toLowerCase(),
        href: rule.href,
        label: rule.label,
        startsWithWord: isLatinWordChar(alias[0]),
        endsWithWord: isLatinWordChar(alias[alias.length - 1]),
      });
    }
  }
  // Longest aliases first so "subjonctif passé" always wins over "subjonctif"
  flat.sort((a, b) => b.lower.length - a.lower.length);
  return flat;
}

const COMPILED_FR = compileRules(FR_GRAMMAR_RULES);
const COMPILED_JP = compileRules(JP_GRAMMAR_RULES);

/**
 * Split a Study card cue/instruction into plain text and clickable grammar-concept
 * links pointing straight to the lesson containing its formation table and Quick drill.
 */
export function parseGrammarConceptSegments(
  text: string,
  language: Language
): GrammarCueSegment[] {
  if (!text) return [];
  const normalizedText = text.normalize("NFC");
  const aliases = language === "FR" ? COMPILED_FR : COMPILED_JP;
  const lowerText = normalizedText.toLowerCase();
  const segments: GrammarCueSegment[] = [];

  let cursor = 0;
  let plainStart = 0;

  while (cursor < normalizedText.length) {
    let matched: CompiledAlias | null = null;
    for (const candidate of aliases) {
      if (!lowerText.startsWith(candidate.lower, cursor)) continue;
      const beforeCh = normalizedText[cursor - 1];
      if (
        candidate.startsWithWord &&
        (isLatinWordChar(beforeCh) ||
          (beforeCh === "-" && isLatinWordChar(normalizedText[cursor - 2])))
      ) {
        continue;
      }
      const end = cursor + candidate.lower.length;
      const afterCh = normalizedText[end];
      if (
        candidate.endsWithWord &&
        (isLatinWordChar(afterCh) ||
          (afterCh === "-" && isLatinWordChar(normalizedText[end + 1])))
      ) {
        continue;
      }
      matched = candidate;
      break;
    }

    if (matched) {
      if (cursor > plainStart) {
        segments.push({ type: "text", text: normalizedText.slice(plainStart, cursor) });
      }
      const end = cursor + matched.lower.length;
      segments.push({
        type: "link",
        text: normalizedText.slice(cursor, end),
        href: matched.href,
        label: matched.label,
      });
      cursor = end;
      plainStart = end;
    } else {
      cursor += 1;
    }
  }

  if (plainStart < normalizedText.length) {
    segments.push({ type: "text", text: normalizedText.slice(plainStart) });
  }

  return segments;
}

export interface GrammarMistakeConcept {
  id: string;
  language: Language;
  title: string;
  titlePt: string;
  href: string;
  lessonCode: string;
  description: string;
}

export const GRAMMAR_MISTAKE_CONCEPTS: readonly GrammarMistakeConcept[] = [
  // French canonical grammar mistake concepts
  {
    id: "fr_past_reported_speech",
    language: "FR",
    title: "Past reported speech",
    titlePt: "Discurso indireto no passado",
    href: "/lessons/defi-3-6?lesson=2",
    lessonCode: "Défi 3 U6 L86",
    description: "tense backshift (présent->imparfait, futur proche->allait+inf, futur->conditionnel, passé composé->plus-que-parfait) and time-marker shifts after past reporting verbs",
  },
  {
    id: "fr_subjonctif_passe",
    language: "FR",
    title: "Subjonctif passé",
    titlePt: "Subjonctif passé",
    href: "/lessons/defi-3-5?lesson=3",
    lessonCode: "Défi 3 U5 L83",
    description: "past subjunctive formation (avoir/être in subjunctive + past participle) or anteriority in subjunctive clauses",
  },
  {
    id: "fr_subjonctif_present",
    language: "FR",
    title: "Subjonctif présent",
    titlePt: "Subjonctif présent",
    href: "/lessons/defi-3-2?lesson=0",
    lessonCode: "Défi 3 U2 L69",
    description: "present subjunctive formation or choosing subjunctive vs indicative after que",
  },
  {
    id: "fr_conditionnel_passe",
    language: "FR",
    title: "Conditionnel passé",
    titlePt: "Conditionnel passé",
    href: "/lessons/defi-3-9?lesson=0",
    lessonCode: "Défi 3 U9 L94",
    description: "past conditional formation or hypothetical past regrets/reproaches",
  },
  {
    id: "fr_conditionnel_present",
    language: "FR",
    title: "Conditionnel présent",
    titlePt: "Conditionnel présent",
    href: "/lessons/defi-2-4?lesson=2",
    lessonCode: "Défi 2 U4 L47",
    description: "present conditional formation or si + imparfait -> conditionnel",
  },
  {
    id: "fr_plus_que_parfait",
    language: "FR",
    title: "Plus-que-parfait",
    titlePt: "Plus-que-parfait",
    href: "/lessons/defi-3-4?lesson=2",
    lessonCode: "Défi 3 U4 L78",
    description: "pluperfect formation (imparfait of avoir/être + past participle) or anterior past actions",
  },
  {
    id: "fr_passe_compose",
    language: "FR",
    title: "Passé composé",
    titlePt: "Passé composé",
    href: "/lessons/defi-2-1?lesson=3",
    lessonCode: "Défi 2 U1 L36",
    description: "passé composé formation, avoir vs être auxiliary choice, or irregular past participles",
  },
  {
    id: "fr_imparfait",
    language: "FR",
    title: "Imparfait",
    titlePt: "Imparfait",
    href: "/lessons/defi-2-7?lesson=0",
    lessonCode: "Défi 2 U7 L57",
    description: "imparfait verb stems/endings or imparfait vs passé composé aspect",
  },
  {
    id: "fr_futur_anterieur",
    language: "FR",
    title: "Futur antérieur",
    titlePt: "Futur antérieur",
    href: "/lessons/defi-3-9",
    lessonCode: "Défi 3 U9",
    description: "future perfect formation or anterior future clauses (quand/dès que)",
  },
  {
    id: "fr_futur_simple",
    language: "FR",
    title: "Futur simple",
    titlePt: "Futur simple",
    href: "/lessons/defi-2-4?lesson=0",
    lessonCode: "Défi 2 U4 L45",
    description: "futur simple stems and endings",
  },
  {
    id: "fr_imperatif",
    language: "FR",
    title: "Impératif",
    titlePt: "Impératif",
    href: "/lessons/defi-2-3?lesson=2",
    lessonCode: "Défi 2 U3 L43",
    description: "imperative forms or pronoun placement with imperatives",
  },
  {
    id: "fr_gerondif",
    language: "FR",
    title: "Gérondif",
    titlePt: "Gérondif",
    href: "/lessons/defi-2-8?lesson=3",
    lessonCode: "Défi 2 U8 L64",
    description: "en + present participle formation or usage",
  },
  {
    id: "fr_passive_voice",
    language: "FR",
    title: "Forme passive",
    titlePt: "Forme passive",
    href: "/lessons/defi-3-6?lesson=0",
    lessonCode: "Défi 3 U6 L84",
    description: "passive voice (être + past participle + par/de) and tense preservation",
  },
  {
    id: "fr_participe_present_compose",
    language: "FR",
    title: "Participe présent composé",
    titlePt: "Participe présent composé",
    href: "/lessons/defi-3-8?lesson=2",
    lessonCode: "Défi 3 U8 L92",
    description: "compound present participle (ayant/étant + past participle)",
  },
  {
    id: "fr_participe_present",
    language: "FR",
    title: "Participe présent",
    titlePt: "Participe présent",
    href: "/lessons/defi-3-4?lesson=1",
    lessonCode: "Défi 3 U4 L77",
    description: "present participle (-ant) formation and usage",
  },
  {
    id: "fr_mise_en_relief",
    language: "FR",
    title: "Mise en relief",
    titlePt: "Mise en relief",
    href: "/lessons/defi-3-8?lesson=0",
    lessonCode: "Défi 3 U8 L90",
    description: "cleft emphasis structures (c'est ... qui/que, ce qui / ce que ... c'est)",
  },
  {
    id: "fr_relative_compound",
    language: "FR",
    title: "Pronoms relatifs composés",
    titlePt: "Pronoms relatifs composés",
    href: "/lessons/defi-3-3?lesson=0",
    lessonCode: "Défi 3 U3 L72",
    description: "compound relative pronouns (lequel, auquel, duquel, avec laquelle, etc.)",
  },
  {
    id: "fr_relative_simple",
    language: "FR",
    title: "Pronoms relatifs simples",
    titlePt: "Pronoms relatifs simples",
    href: "/lessons/defi-2-1",
    lessonCode: "Défi 2 U1",
    description: "simple relative pronouns (qui, que, où)",
  },
  {
    id: "fr_relative_dont",
    language: "FR",
    title: "Pronom relatif dont",
    titlePt: "Pronom relatif dont",
    href: "/lessons/defi-3-4",
    lessonCode: "Défi 3 U4",
    description: "relative pronoun dont replacing de + noun",
  },
  {
    id: "fr_infinitif_passe",
    language: "FR",
    title: "Infinitif passé",
    titlePt: "Infinitif passé",
    href: "/lessons/defi-3-4?lesson=3",
    lessonCode: "Défi 3 U4 L79",
    description: "past infinitive (après avoir/être + past participle)",
  },
  {
    id: "fr_adverbs_ment",
    language: "FR",
    title: "Adverbes en -ment",
    titlePt: "Adverbes en -ment",
    href: "/lessons/defi-2-8?lesson=0",
    lessonCode: "Défi 2 U8 L61",
    description: "adverb formation (-ment) or adverb placement",
  },
  {
    id: "fr_partitive_articles",
    language: "FR",
    title: "Articles partitifs",
    titlePt: "Articles partitifs",
    href: "/lessons/defi-1-8?lesson=0",
    lessonCode: "Défi 1 U8 L29",
    description: "partitive articles (du, de la, de l', des) and pas de after negation",
  },
  {
    id: "fr_contracted_articles",
    language: "FR",
    title: "Articles contractés",
    titlePt: "Articles contractés",
    href: "/lessons/defi-1-6?lesson=0",
    lessonCode: "Défi 1 U6 L21",
    description: "contracted articles (au, aux, du, des)",
  },
  {
    id: "fr_pronominal_verbs",
    language: "FR",
    title: "Verbes pronominaux",
    titlePt: "Verbes pronominaux",
    href: "/lessons/defi-1-5?lesson=0",
    lessonCode: "Défi 1 U5 L17",
    description: "reflexive/pronominal verb pronouns (me, te, se, nous, vous) and être auxiliary",
  },
  {
    id: "fr_object_pronouns",
    language: "FR",
    title: "Object pronouns (COD / COI / Y / EN)",
    titlePt: "Pronomes de objeto (COD / COI / Y / EN)",
    href: "/lessons/defi-3-2",
    lessonCode: "Défi 3 U2",
    description: "direct/indirect object pronoun choice or placement before verb/auxiliary (e.g. m'ont dit, lui ai parlé, en, y)",
  },
  {
    id: "fr_possessive_determiners",
    language: "FR",
    title: "Possessive determiners",
    titlePt: "Determinantes possessivos",
    href: "/lessons/defi-1-3",
    lessonCode: "Défi 1 U3",
    description: "possessive determiners (mon/ma/mes, son/sa/ses, notre/nos, leur/leurs) matching owner and noun",
  },
  {
    id: "fr_adjective_agreement",
    language: "FR",
    title: "Gender and number agreement",
    titlePt: "Concordância de gênero e número",
    href: "/lessons/defi-1-3",
    lessonCode: "Défi 1 U3",
    description: "noun/pronoun/adjective gender or number agreement (e.g. il vs elle for a gendered subject)",
  },
  {
    id: "fr_participle_agreement",
    language: "FR",
    title: "Past participle agreement",
    titlePt: "Concordância do particípio passado",
    href: "/lessons/defi-3-1",
    lessonCode: "Défi 3 U1",
    description: "past participle agreement with être or preceding direct object (COD) with avoir",
  },
  {
    id: "fr_negation",
    language: "FR",
    title: "Negation",
    titlePt: "Negação",
    href: "/lessons/defi-2-7",
    lessonCode: "Défi 2 U7",
    description: "negation structures (ne... pas/plus/jamais/rien/personne/aucun/que) and placement",
  },

  // Japanese canonical grammar mistake concepts
  {
    id: "jp_causative",
    language: "JP",
    title: "Causative form",
    titlePt: "Forma causativa",
    href: "/lessons/mnn-48",
    lessonCode: "MNN L48",
    description: "causative (使役形) verb conjugation or に/を agent marking",
  },
  {
    id: "jp_passive",
    language: "JP",
    title: "Passive form",
    titlePt: "Forma passiva",
    href: "/lessons/mnn-37",
    lessonCode: "MNN L37",
    description: "passive (受け身形) conjugation or agent marking with に/によって",
  },
  {
    id: "jp_potential",
    language: "JP",
    title: "Potential form",
    titlePt: "Forma potencial",
    href: "/lessons/mnn-27",
    lessonCode: "MNN L27",
    description: "potential (可能形) conjugation or が object marking",
  },
  {
    id: "jp_volitional",
    language: "JP",
    title: "Volitional form",
    titlePt: "Forma volitiva",
    href: "/lessons/mnn-31",
    lessonCode: "MNN L31",
    description: "volitional (意向形) conjugation and 〜ようと思っている",
  },
  {
    id: "jp_imperative",
    language: "JP",
    title: "Imperative form",
    titlePt: "Forma imperativa",
    href: "/lessons/mnn-33",
    lessonCode: "MNN L33",
    description: "imperative (命令形) conjugation",
  },
  {
    id: "jp_prohibitive",
    language: "JP",
    title: "Prohibitive form",
    titlePt: "Forma proibitiva",
    href: "/lessons/mnn-33",
    lessonCode: "MNN L33",
    description: "prohibitive (禁止形 〜な) conjugation",
  },
  {
    id: "jp_ba_conditional",
    language: "JP",
    title: "ば-conditional form",
    titlePt: "Forma condicional 〜ば",
    href: "/lessons/mnn-35",
    lessonCode: "MNN L35",
    description: "ば-conditional conjugation or choosing ば/たら/と/なら",
  },
  {
    id: "jp_plain_form",
    language: "JP",
    title: "Plain form",
    titlePt: "Forma simples",
    href: "/lessons/mnn-20",
    lessonCode: "MNN L20",
    description: "plain form (普通形) vs polite form in embedded clauses or casual speech",
  },
  {
    id: "jp_te_form",
    language: "JP",
    title: "Te-form",
    titlePt: "Forma て",
    href: "/lessons/mnn-14",
    lessonCode: "MNN L14",
    description: "て-form conjugation or て-form linking/requests (〜てください, 〜ている, 〜てみる)",
  },
  {
    id: "jp_nai_form",
    language: "JP",
    title: "Nai-form",
    titlePt: "Forma ない",
    href: "/lessons/mnn-17",
    lessonCode: "MNN L17",
    description: "ない-form conjugation or 〜ないでください / 〜なければなりません",
  },
  {
    id: "jp_dictionary_form",
    language: "JP",
    title: "Dictionary form",
    titlePt: "Forma de dicionário",
    href: "/lessons/mnn-18",
    lessonCode: "MNN L18",
    description: "dictionary form (辞書形) conjugation and usage",
  },
  {
    id: "jp_ta_form",
    language: "JP",
    title: "Ta-form",
    titlePt: "Forma た",
    href: "/lessons/mnn-19",
    lessonCode: "MNN L19",
    description: "た-form conjugation or 〜たことがある / 〜たり〜たり",
  },
  {
    id: "jp_masu_form",
    language: "JP",
    title: "Masu-form",
    titlePt: "Forma ます",
    href: "/lessons/mnn-4",
    lessonCode: "MNN L4",
    description: "polite ます-form tense/negation conjugation",
  },
  {
    id: "jp_keigo_respectful",
    language: "JP",
    title: "Respectful form (sonkeigo)",
    titlePt: "Forma respeitosa (sonkeigo)",
    href: "/lessons/mnn-49",
    lessonCode: "MNN L49",
    description: "respectful language (尊敬語) forms and honorific verbs",
  },
  {
    id: "jp_keigo_humble",
    language: "JP",
    title: "Humble form (kenjōgo)",
    titlePt: "Forma humilde (kenjōgo)",
    href: "/lessons/mnn-50",
    lessonCode: "MNN L50",
    description: "humble language (謙譲語) forms and modest verbs",
  },
  {
    id: "jp_particles",
    language: "JP",
    title: "Particles",
    titlePt: "Partículas",
    href: "/lessons/mnn-6",
    lessonCode: "MNN L6",
    description: "particle choice (は, が, を, に, で, へ, と, から, まで)",
  },
  {
    id: "jp_transitive_intransitive",
    language: "JP",
    title: "Transitive and intransitive verbs",
    titlePt: "Verbos transitivos e intransitivos",
    href: "/lessons/mnn-29",
    lessonCode: "MNN L29",
    description: "transitive vs intransitive verb pairs and が vs を marking",
  },
  {
    id: "jp_giving_receiving",
    language: "JP",
    title: "Giving and receiving",
    titlePt: "Dar e receber",
    href: "/lessons/mnn-24",
    lessonCode: "MNN L24",
    description: "あげる / もらう / くれる and 〜てあげる / 〜てもらう / 〜てくれる",
  },
];

const GRAMMAR_MISTAKE_CONCEPT_BY_ID = new Map<string, GrammarMistakeConcept>(
  GRAMMAR_MISTAKE_CONCEPTS.map((c) => [c.id, c])
);

export const MAX_MISTAKE_TAGS_PER_CARD = 4;

export function getGrammarMistakeTaxonomyForLanguage(
  language: Language
): GrammarMistakeConcept[] {
  return GRAMMAR_MISTAKE_CONCEPTS.filter((c) => c.language === language);
}

export function resolveGrammarMistakeTag(
  tagId: string,
  language?: Language
): GrammarMistakeConcept | undefined {
  const concept = GRAMMAR_MISTAKE_CONCEPT_BY_ID.get(tagId);
  if (!concept) return undefined;
  if (language && concept.language !== language) return undefined;
  return concept;
}

export function sanitizeGrammarMistakeTags(
  raw: unknown,
  language?: Language
): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const entry of raw) {
    if (typeof entry !== "string") continue;
    const trimmed = entry.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    const concept = resolveGrammarMistakeTag(trimmed, language);
    if (!concept) continue;
    seen.add(concept.id);
    clean.push(concept.id);
    if (clean.length >= MAX_MISTAKE_TAGS_PER_CARD) break;
  }
  return clean;
}

