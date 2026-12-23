import { getCondenseTier, type CondenseTier } from "@/lib/garden";
import { canonicalizeBcp47Tag, sanitizeKoreaderSyncSettings } from "@/lib/language-settings";
import type {
  KoreaderSyncSettings,
  OrchardHarvestEvent,
  OrchardLanguage,
  OrchardPlantState,
  OrchardSpeciesId,
  OrchardStage,
  OrchardState,
  UiLocale,
} from "@/types/nook";

export const ORCHARD_STAGE_EFFORT = 10;
export const MAX_ORCHARD_STAGE: OrchardStage = 4;

export const ORCHARD_STAGE_LABELS_EN = [
  "Seed",
  "Sprout",
  "Flowering",
  "Ripening",
  "Harvest",
] as const;

export const ORCHARD_STAGE_LABELS_PT = [
  "Semente",
  "Broto",
  "Floração",
  "Amadurecendo",
  "Colheita",
] as const;

export type OrchardAccentTone = "plum" | "amber" | "berry" | "coral";

export interface OrchardSpeciesMeta {
  id: OrchardSpeciesId;
  language: OrchardLanguage;
  accentTone: OrchardAccentTone;
  tierNames: readonly [string, string, string, string];
  tierNamesPt: readonly [string, string, string, string];
  unitNoun: string;
  unitNounPt: [string, string]; // [singular, plural]
  facts: readonly string[];
  factsPt: readonly string[];
}

export const ORCHARD_SPECIES: Record<OrchardSpeciesId, OrchardSpeciesMeta> = {
  // ==================== Portuguese Orchard (PT: 4 species) ====================
  jabuticaba: {
    id: "jabuticaba",
    language: "PT",
    accentTone: "plum",
    tierNames: [
      "Jabuticaba",
      "Jabuticaba Bowl",
      "Jabuticaba Basket",
      "Jabuticaba Crate",
    ],
    tierNamesPt: [
      "Jabuticaba",
      "Tigela de Jabuticabas",
      "Cesto de Jabuticabas",
      "Caixa de Jabuticabas",
    ],
    unitNoun: "harvest",
    unitNounPt: ["colheita", "colheitas"],
    facts: [
      "Jabuticabas grow straight out of the tree’s bark instead of hanging from twigs, turning the whole trunk deep purple in spring.",
      "Because jabuticabas begin fermenting just three or four days after picking, they are rarely sold far from the trees that grew them.",
      "Before fruiting, a jabuticaba trunk bursts with thousands of tiny white star-like blossoms that smell faintly sweet after rain.",
      "The word jabuticaba comes from Tupi and translates roughly to tortoise-fat fruit, a nod to its glossy, plump skin.",
    ],
    factsPt: [
      "A jabuticaba nasce direto no tronco e nos galhos grossos da árvore, deixando a casca inteira roxa na primavera.",
      "Como começa a fermentar apenas três ou quatro dias depois de colhida, a jabuticaba raramente viaja longe do pé.",
      "Antes de dar frutos, o tronco da jabuticabeira se cobre de milhares de flores brancas minúsculas que perfumam o quintal após a chuva.",
      "O nome jabuticaba vem do tupi e faz referência à polpa macia e à casca brilhante do fruto.",
    ],
  },
  maracuja: {
    id: "maracuja",
    language: "PT",
    accentTone: "amber",
    tierNames: [
      "Passion Fruit",
      "Passion Fruit Bowl",
      "Passion Fruit Basket",
      "Passion Fruit Crate",
    ],
    tierNamesPt: [
      "Maracujá",
      "Tigela de Maracujás",
      "Cesto de Maracujás",
      "Caixa de Maracujás",
    ],
    unitNoun: "harvest",
    unitNounPt: ["colheita", "colheitas"],
    facts: [
      "Each passionflower stays open for only a single day, relying on large carpenter bees (mamangavas) to pollinate it before dusk.",
      "The Tupi name mara kuya means food prepared in a gourd, describing its hollow shell packed with fragrant golden pulp.",
      "A wrinkled passion fruit shell is actually a sign of peak sweetness, not spoilage.",
      "Passionfruit vines climb with delicate spiral tendrils that coil around trellises within hours of touching them.",
    ],
    factsPt: [
      "Cada flor de maracujá fica aberta por apenas um dia e depende das abelhas mamangavas para ser polinizada antes do anoitecer.",
      "O nome vem do tupi mara kuya, que significa alimento preparado em cuia, descrevendo a casca cheia de polpa perfumada.",
      "A casca enrugada do maracujá é na verdade sinal de doçura no ponto, não de fruta passada.",
      "O maracujazeiro sobe usando gavinhas em espiral que se enrolam na treliça poucas horas após o primeiro toque.",
    ],
  },
  caju: {
    id: "caju",
    language: "PT",
    accentTone: "coral",
    tierNames: [
      "Cashew Fruit",
      "Cashew Bowl",
      "Cashew Basket",
      "Cashew Crate",
    ],
    tierNamesPt: [
      "Caju",
      "Tigela de Cajus",
      "Cesto de Cajus",
      "Caixa de Cajus",
    ],
    unitNoun: "harvest",
    unitNounPt: ["colheita", "colheitas"],
    facts: [
      "The juicy yellow-red cashew apple is actually a swollen flower stalk, while the true fruit is the curved nut hanging underneath.",
      "The world’s largest cashew tree in Pirangi do Norte, Brazil, covers roughly 8,500 square meters because its branches root wherever they touch the ground.",
      "Fresh cashew apples contain up to five times more vitamin C than an orange.",
      "Brazilian cashew trees thrive in sandy coastal winds where few other fruit trees can survive.",
    ],
    factsPt: [
      "A parte suculenta do caju é na verdade o pedúnculo floral inchado, enquanto o fruto verdadeiro é a castanha pendurada na ponta.",
      "O maior cajueiro do mundo, em Pirangi do Norte (RN), cobre cerca de 8.500 metros quadrados porque seus galhos criam raízes ao tocar o chão.",
      "O caju fresco tem até cinco vezes mais vitamina C do que uma laranja.",
      "O cajueiro prospera em solos arenosos e ventos litorâneos onde poucas outras frutíferas resistem.",
    ],
  },
  pitanga: {
    id: "pitanga",
    language: "PT",
    accentTone: "berry",
    tierNames: [
      "Pitanga",
      "Pitanga Bowl",
      "Pitanga Basket",
      "Pitanga Crate",
    ],
    tierNamesPt: [
      "Pitanga",
      "Tigela de Pitangas",
      "Cesto de Pitangas",
      "Caixa de Pitangas",
    ],
    unitNoun: "harvest",
    unitNounPt: ["colheita", "colheitas"],
    facts: [
      "Pitangas ripen from pale green through bright orange to deep crimson, and the sweetest ones drop right into your palm at the lightest touch.",
      "Crushing a single pitanga leaf releases a crisp, resinous forest scent that has inspired Brazilian botanical perfumes.",
      "Its ribbed, lantern-shaped silhouette makes pitanga one of the easiest native Atlantic Forest fruits to recognize.",
      "The word pitanga comes from the Tupi word for deep red.",
    ],
    factsPt: [
      "A pitanga amadurece do verde-claro ao laranja e ao vermelho escuro, e as mais doces caem na palma da mão ao menor toque.",
      "Amassar uma única folha de pitangueira libera um perfume fresco de mata que já inspirou diversos perfumes brasileiros.",
      "Seu formato gomo a gomo, parecido com uma lanterna pequena, torna a pitanga uma das frutas mais reconhecíveis da Mata Atlântica.",
      "A palavra pitanga vem do tupi e significa vermelho escuro.",
    ],
  },

  // ==================== English Orchard (EN: 4 species) ====================
  blackberry: {
    id: "blackberry",
    language: "EN",
    accentTone: "berry",
    tierNames: [
      "Wild Blackberry",
      "Blackberry Bowl",
      "Blackberry Basket",
      "Blackberry Crate",
    ],
    tierNamesPt: [
      "Amora",
      "Tigela de Amoras",
      "Cesto de Amoras",
      "Caixa de Amoras",
    ],
    unitNoun: "harvest",
    unitNounPt: ["colheita", "colheitas"],
    facts: [
      "Botanically, a blackberry isn’t a berry at all. Each tiny glossy bead is its own miniature stone fruit clustered together.",
      "Blackberry brambles belong to the rose family, which is why their white summer blossoms look like tiny wild roses.",
      "In English folklore, picking blackberries late in autumn was called going a-blackberrying, a classic end-of-summer ritual.",
      "A single wild bramble cane produces only leaves in its first year and saves all its flowers and fruit for its second summer.",
    ],
    factsPt: [
      "Botanicamente, a amora não é uma baga única: cada bolinha brilhante é um pequeno fruto com caroço agrupado em cacho.",
      "As amoreiras pertencem à família das rosas, por isso suas flores brancas de verão lembram pequenas rosas silvestres.",
      "Na tradição inglesa, colher amoras selvagens no fim do verão era um passeio clássico chamado blackberrying.",
      "Um ramo de amora silvestre produz só folhas no primeiro ano e guarda todas as flores e frutos para o segundo verão.",
    ],
  },
  apple: {
    id: "apple",
    language: "EN",
    accentTone: "coral",
    tierNames: [
      "Orchard Apple",
      "Apple Bowl",
      "Apple Basket",
      "Apple Crate",
    ],
    tierNamesPt: [
      "Maçã",
      "Tigela de Maçãs",
      "Cesto de Maçãs",
      "Caixa de Maçãs",
    ],
    unitNoun: "harvest",
    unitNounPt: ["colheita", "colheitas"],
    facts: [
      "Apples float in water because roughly a quarter of their volume is trapped air between the cells.",
      "Every apple seed grows into a genetically unique tree, so heritage orchards preserve beloved varieties by grafting branches instead of planting pips.",
      "There are more than 7,500 named apple varieties worldwide, from crisp green cookers to russet winter keepers.",
      "Apple blossoms need cold winter hours of dormancy before they can wake up and bloom in spring.",
    ],
    factsPt: [
      "A maçã boia na água porque cerca de um quarto do seu volume é ar guardado entre as células.",
      "Cada semente de maçã gera uma árvore geneticamente única, por isso pomares tradicionais preservam variedades por enxertia.",
      "Existem mais de 7.500 variedades de maçã catalogadas no mundo inteiro, das mais ácidas às mais doces de inverno.",
      "As macieiras precisam de horas de frio no inverno para despertar e florescer na primavera.",
    ],
  },
  pear: {
    id: "pear",
    language: "EN",
    accentTone: "amber",
    tierNames: [
      "Golden Pear",
      "Pear Bowl",
      "Pear Basket",
      "Pear Crate",
    ],
    tierNamesPt: [
      "Pera",
      "Tigela de Peras",
      "Cesto de Peras",
      "Caixa de Peras",
    ],
    unitNoun: "harvest",
    unitNounPt: ["colheita", "colheitas"],
    facts: [
      "Unlike most fruits, pears ripen best off the tree, softening from the inside out once picked.",
      "Classic walled English gardens trained pear trees flat against warm brick walls, a technique called espalier.",
      "Homer called pears a gift of the gods in the Odyssey, and ancient Roman farmers already grew dozens of distinct varieties.",
      "Pear wood is so smooth and fine-grained that luthiers and printmakers prized it for carving recorders and woodblocks.",
    ],
    factsPt: [
      "Ao contrário da maioria das frutas, a pera amadurece melhor fora da árvore, ficando macia de dentro para fora após colhida.",
      "Jardins murados clássicos na Inglaterra cultivavam pereiras conduzidas rente a muros de tijolos aquecidos pelo sol.",
      "Homero chamou a pera de presente dos deuses na Odisseia, e agricultores romanos já cultivavam dezenas de variedades.",
      "A madeira de pereira tem textura tão fina que artesãos a usavam para esculpir flautas e matrizes de gravura.",
    ],
  },
  strawberry: {
    id: "strawberry",
    language: "EN",
    accentTone: "berry",
    tierNames: [
      "Wild Strawberry",
      "Strawberry Bowl",
      "Strawberry Basket",
      "Strawberry Crate",
    ],
    tierNamesPt: [
      "Morango",
      "Tigela de Morangos",
      "Cesto de Morangos",
      "Caixa de Morangos",
    ],
    unitNoun: "harvest",
    unitNounPt: ["colheita", "colheitas"],
    facts: [
      "The tiny golden specks on the outside of a strawberry are actually its individual fruits, roughly 200 on a single berry.",
      "Woodland wild strawberries are smaller than a fingertip yet pack an aroma several times more intense than supermarket berries.",
      "Strawberry plants send out slender horizontal runners that walk across the soil and root brand-new daughter plants.",
      "Modern garden strawberries came from an accidental 18th-century cross in Brittany between North American and Chilean species.",
    ],
    factsPt: [
      "Os pontinhos dourados na casca do morango são na verdade os frutos verdadeiros, cerca de 200 em cada morango.",
      "Morangos silvestres são menores que a ponta do dedo, mas têm um aroma várias vezes mais intenso que os comuns.",
      "O morangueiro envia ramos rasteiros que caminham pelo solo e criam novas mudas sozinhos.",
      "O morango moderno surgiu no século XVIII na Bretanha, de um cruzamento entre espécies da América do Norte e do Chile.",
    ],
  },
};

export const ALL_ORCHARD_SPECIES_IDS = Object.keys(ORCHARD_SPECIES) as OrchardSpeciesId[];

export function isOrchardSpeciesId(value: unknown): value is OrchardSpeciesId {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(ORCHARD_SPECIES, value)
  );
}

export function getOrchardSpeciesByLanguage(language: OrchardLanguage): OrchardSpeciesMeta[] {
  return ALL_ORCHARD_SPECIES_IDS.map((id) => ORCHARD_SPECIES[id]).filter(
    (s) => s.language === language
  );
}

export function getDefaultOrchardSpecies(language: OrchardLanguage): OrchardSpeciesId {
  return language === "PT" ? "jabuticaba" : "blackberry";
}

export function resolveOrchardLanguageFromTag(rawTag: string | null | undefined): OrchardLanguage | null {
  if (!rawTag) return null;
  const canonical = canonicalizeBcp47Tag(rawTag) ?? rawTag.trim().toLowerCase();
  const base = canonical.split("-")[0]?.toLowerCase();
  if (base === "pt") return "PT";
  if (base === "en") return "EN";
  return null;
}

export function sanitizeOrchardState(raw: unknown): OrchardState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { active: {}, harvests: [] };
  }
  const obj = raw as { active?: unknown; harvests?: unknown };
  const active: Partial<Record<OrchardLanguage, OrchardPlantState>> = {};

  if (obj.active && typeof obj.active === "object" && !Array.isArray(obj.active)) {
    const rawActive = obj.active as Record<string, unknown>;
    for (const lang of ["PT", "EN"] as const) {
      const entry = rawActive[lang];
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
      const e = entry as Record<string, unknown>;
      const speciesId =
        isOrchardSpeciesId(e.speciesId) && ORCHARD_SPECIES[e.speciesId].language === lang
          ? e.speciesId
          : getDefaultOrchardSpecies(lang);
      const stage: OrchardStage =
        typeof e.stage === "number" && Number.isFinite(e.stage)
          ? (Math.max(0, Math.min(MAX_ORCHARD_STAGE, Math.floor(e.stage))) as OrchardStage)
          : 0;
      const effortInStage =
        stage >= MAX_ORCHARD_STAGE
          ? 0
          : typeof e.effortInStage === "number" && Number.isFinite(e.effortInStage)
            ? Math.max(0, Math.min(ORCHARD_STAGE_EFFORT - 1, Math.floor(e.effortInStage)))
            : 0;
      const plantedAt =
        typeof e.plantedAt === "string" &&
        e.plantedAt.trim() &&
        Number.isFinite(Date.parse(e.plantedAt.trim()))
          ? e.plantedAt.trim()
          : undefined;
      active[lang] = {
        speciesId,
        language: lang,
        stage,
        effortInStage,
        ...(plantedAt ? { plantedAt } : {}),
      };
    }
  }

  const harvests: OrchardHarvestEvent[] = [];
  if (Array.isArray(obj.harvests)) {
    const seen = new Set<string>();
    for (const item of obj.harvests) {
      if (!item || typeof item !== "object" || Array.isArray(item)) continue;
      const h = item as Record<string, unknown>;
      const id = typeof h.id === "string" && h.id.trim() ? h.id.trim() : null;
      if (!id || seen.has(id)) continue;
      if (!isOrchardSpeciesId(h.speciesId)) continue;
      const language = ORCHARD_SPECIES[h.speciesId].language;
      const harvestedAt =
        typeof h.harvestedAt === "string" &&
        h.harvestedAt.trim() &&
        Number.isFinite(Date.parse(h.harvestedAt.trim()))
          ? h.harvestedAt.trim()
          : null;
      if (!harvestedAt) continue;
      const plantedAt =
        typeof h.plantedAt === "string" &&
        h.plantedAt.trim() &&
        Number.isFinite(Date.parse(h.plantedAt.trim()))
          ? h.plantedAt.trim()
          : undefined;
      seen.add(id);
      harvests.push({
        id,
        speciesId: h.speciesId,
        language,
        harvestedAt,
        ...(plantedAt ? { plantedAt } : {}),
      });
    }
  }

  return { active, harvests };
}

export function getEnabledOrchardLanguages(params: {
  koreaderSync: KoreaderSyncSettings | undefined;
  orchard: OrchardState | undefined;
  isAdmin: boolean;
}): OrchardLanguage[] {
  const { koreaderSync, orchard, isAdmin } = params;
  const enabled = new Set<OrchardLanguage>();

  if (isAdmin) {
    const sync = sanitizeKoreaderSyncSettings(koreaderSync);
    if (sync.enabled) {
      for (const tag of sync.languages) {
        const lang = resolveOrchardLanguageFromTag(tag);
        if (lang) enabled.add(lang);
      }
    }
  }

  if (orchard) {
    const cleanOrchard = sanitizeOrchardState(orchard);
    if (cleanOrchard.active.PT) enabled.add("PT");
    if (cleanOrchard.active.EN) enabled.add("EN");
    for (const h of cleanOrchard.harvests) {
      enabled.add(h.language);
    }
  }

  const ordered: OrchardLanguage[] = [];
  if (enabled.has("PT")) ordered.push("PT");
  if (enabled.has("EN")) ordered.push("EN");
  return ordered;
}

export function getOrchardPlant(
  orchard: OrchardState | undefined,
  language: OrchardLanguage
): OrchardPlantState {
  const existing = sanitizeOrchardState(orchard).active[language];
  if (existing) return existing;
  return {
    speciesId: getDefaultOrchardSpecies(language),
    language,
    stage: 0,
    effortInStage: 0,
  };
}

export function applyOrchardRightAnswer(
  orchard: OrchardState | undefined,
  language: OrchardLanguage,
  now = new Date()
): {
  orchard: OrchardState;
  prevStage: OrchardStage;
  nextStage: OrchardStage;
  reachedHarvest: boolean;
} {
  const base = sanitizeOrchardState(orchard);
  const current = base.active[language] ?? {
    speciesId: getDefaultOrchardSpecies(language),
    language,
    stage: 0 as OrchardStage,
    effortInStage: 0,
    plantedAt: now.toISOString(),
  };

  if (current.stage >= MAX_ORCHARD_STAGE) {
    return {
      orchard: {
        ...base,
        active: { ...base.active, [language]: current },
      },
      prevStage: current.stage,
      nextStage: current.stage,
      reachedHarvest: false,
    };
  }

  const prevStage = current.stage;
  const totalInStage = current.effortInStage + 1;
  let nextStage = current.stage;
  let nextEffortInStage = totalInStage;

  if (totalInStage >= ORCHARD_STAGE_EFFORT) {
    nextStage = Math.min(MAX_ORCHARD_STAGE, current.stage + 1) as OrchardStage;
    nextEffortInStage = nextStage >= MAX_ORCHARD_STAGE ? 0 : totalInStage - ORCHARD_STAGE_EFFORT;
  }

  const updatedPlant: OrchardPlantState = {
    ...current,
    stage: nextStage,
    effortInStage: nextEffortInStage,
    plantedAt: current.plantedAt ?? now.toISOString(),
  };

  return {
    orchard: {
      ...base,
      active: {
        ...base.active,
        [language]: updatedPlant,
      },
    },
    prevStage,
    nextStage,
    reachedHarvest: prevStage < MAX_ORCHARD_STAGE && nextStage >= MAX_ORCHARD_STAGE,
  };
}

export function harvestAndPlantOrchardFruit(
  orchard: OrchardState | undefined,
  language: OrchardLanguage,
  nextSpeciesId: OrchardSpeciesId,
  now = new Date()
): {
  orchard: OrchardState;
  harvestEvent: OrchardHarvestEvent;
} {
  const base = sanitizeOrchardState(orchard);
  const current = getOrchardPlant(base, language);
  const safeNextSpecies =
    ORCHARD_SPECIES[nextSpeciesId]?.language === language
      ? nextSpeciesId
      : getDefaultOrchardSpecies(language);
  const prevPlantedMs = current.plantedAt ? Date.parse(current.plantedAt) : null;
  const harvestMs =
    prevPlantedMs !== null && Number.isFinite(prevPlantedMs)
      ? Math.max(now.getTime(), prevPlantedMs + 1)
      : now.getTime();
  const nowIso = new Date(harvestMs).toISOString();

  const harvestEvent: OrchardHarvestEvent = {
    id: `orchard-${language.toLowerCase()}-${current.speciesId}-${harvestMs}-${Math.random()
      .toString(36)
      .slice(2, 7)}`,
    speciesId: current.speciesId,
    language,
    harvestedAt: nowIso,
    ...(current.plantedAt ? { plantedAt: current.plantedAt } : {}),
  };

  const nextPlant: OrchardPlantState = {
    speciesId: safeNextSpecies,
    language,
    stage: 0,
    effortInStage: 0,
    plantedAt: nowIso,
  };

  return {
    orchard: {
      active: {
        ...base.active,
        [language]: nextPlant,
      },
      harvests: [harvestEvent, ...base.harvests],
    },
    harvestEvent,
  };
}

export interface CondensedOrchardSpecimen {
  speciesId: OrchardSpeciesId;
  language: OrchardLanguage;
  count: number;
  tier: CondenseTier;
  history: OrchardHarvestEvent[];
}

export function condenseOrchardHarvests(
  harvests: OrchardHarvestEvent[]
): CondensedOrchardSpecimen[] {
  if (!Array.isArray(harvests)) return [];
  const grouped = new Map<OrchardSpeciesId, OrchardHarvestEvent[]>();
  for (const h of harvests) {
    if (!h || typeof h !== "object" || !isOrchardSpeciesId(h.speciesId)) continue;
    const list = grouped.get(h.speciesId) ?? [];
    list.push(h);
    grouped.set(h.speciesId, list);
  }

  const result: CondensedOrchardSpecimen[] = [];
  for (const [speciesId, list] of grouped.entries()) {
    const meta = ORCHARD_SPECIES[speciesId];
    if (!meta) continue;
    const sorted = [...list].sort(
      (a, b) => new Date(b.harvestedAt).getTime() - new Date(a.harvestedAt).getTime()
    );
    const count = sorted.length;
    result.push({
      speciesId,
      language: meta.language,
      count,
      tier: getCondenseTier(count),
      history: sorted,
    });
  }

  return result.sort(
    (a, b) =>
      new Date(b.history[0].harvestedAt).getTime() -
      new Date(a.history[0].harvestedAt).getTime()
  );
}

export function getOrchardSpeciesName(
  speciesId: OrchardSpeciesId,
  locale: UiLocale,
  tier: CondenseTier = 1
): string {
  const meta = ORCHARD_SPECIES[speciesId];
  return locale === "pt" ? meta.tierNamesPt[tier - 1] : meta.tierNames[tier - 1];
}

export function getOrchardStageLabel(stage: OrchardStage, locale: UiLocale): string {
  return locale === "pt" ? ORCHARD_STAGE_LABELS_PT[stage] : ORCHARD_STAGE_LABELS_EN[stage];
}

export function getOrchardFact(
  speciesId: OrchardSpeciesId,
  stage: OrchardStage,
  locale: UiLocale
): string {
  const meta = ORCHARD_SPECIES[speciesId];
  const facts = locale === "pt" ? meta.factsPt : meta.facts;
  return facts[stage % facts.length];
}

export function getOrchardCountLabel(
  speciesId: OrchardSpeciesId,
  count: number,
  locale: UiLocale
): string {
  const meta = ORCHARD_SPECIES[speciesId];
  const tier = getCondenseTier(count);
  if (tier === 4) {
    if (locale === "pt") {
      const noun = count === 1 ? meta.unitNounPt[0] : meta.unitNounPt[1];
      return `${count} ${noun}, Pomar completo`;
    }
    const noun = count === 1 ? meta.unitNoun : `${meta.unitNoun}s`;
    return `${count} ${noun}, Full orchard`;
  }
  const nextThreshold = tier === 1 ? 3 : tier === 2 ? 6 : 12;
  const remaining = nextThreshold - count;
  if (locale === "pt") {
    const noun = count === 1 ? meta.unitNounPt[0] : meta.unitNounPt[1];
    return `${count} ${noun}, +${remaining} → ${meta.tierNamesPt[tier]}`;
  }
  const noun = count === 1 ? meta.unitNoun : `${meta.unitNoun}s`;
  return `${count} ${noun}, ${remaining} more → ${meta.tierNames[tier]}`;
}

/**
 * Merge local and remote orchard states safely (keeps the higher progress for active plants
 * and deduplicates harvests by ID).
 */
export function mergeOrchardStates(
  localRaw: OrchardState | undefined,
  remoteRaw: OrchardState | undefined
): OrchardState {
  const local = sanitizeOrchardState(localRaw);
  const remote = sanitizeOrchardState(remoteRaw);
  const active: Partial<Record<OrchardLanguage, OrchardPlantState>> = {};

  const byId = new Map<string, OrchardHarvestEvent>();
  for (const h of [...remote.harvests, ...local.harvests]) {
    byId.set(h.id, h);
  }
  const harvests = [...byId.values()].sort(
    (a, b) => Date.parse(b.harvestedAt) - Date.parse(a.harvestedAt)
  );

  const latestHarvestByLang: Partial<Record<OrchardLanguage, number>> = {};
  for (const h of harvests) {
    const ts = Date.parse(h.harvestedAt);
    if (!Number.isFinite(ts)) continue;
    const prev = latestHarvestByLang[h.language];
    if (prev === undefined || ts > prev) {
      latestHarvestByLang[h.language] = ts;
    }
  }

  for (const lang of ["PT", "EN"] as const) {
    const l = local.active[lang];
    const r = remote.active[lang];
    if (l && !r) {
      active[lang] = l;
    } else if (!l && r) {
      active[lang] = r;
    } else if (l && r) {
      const isAlreadyHarvested = (plant: OrchardPlantState): boolean =>
        Boolean(
          plant.plantedAt &&
            harvests.some(
              (h) =>
                h.language === lang &&
                h.speciesId === plant.speciesId &&
                h.plantedAt === plant.plantedAt
            )
        );
      const lHarvested = isAlreadyHarvested(l);
      const rHarvested = isAlreadyHarvested(r);
      const lPlanted = l.plantedAt ? Date.parse(l.plantedAt) : 0;
      const rPlanted = r.plantedAt ? Date.parse(r.plantedAt) : 0;
      const latestHarvest = latestHarvestByLang[lang];
      const newerPlanted = Math.max(lPlanted, rPlanted);
      const olderPlanted = Math.min(lPlanted, rPlanted);
      if (lHarvested !== rHarvested) {
        active[lang] = lHarvested ? r : l;
      } else if (
        // Only prefer a newer planting over higher progress when a merged harvest occurred between them
        lPlanted !== rPlanted &&
        latestHarvest !== undefined &&
        newerPlanted >= latestHarvest &&
        olderPlanted < latestHarvest
      ) {
        active[lang] = lPlanted > rPlanted ? l : r;
      } else {
        const lScore = l.stage * ORCHARD_STAGE_EFFORT + l.effortInStage;
        const rScore = r.stage * ORCHARD_STAGE_EFFORT + r.effortInStage;
        active[lang] = lScore >= rScore ? l : r;
      }
    }
  }

  return { active, harvests };
}
