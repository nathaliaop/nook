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
