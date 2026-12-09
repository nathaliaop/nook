import type {
  BotanicalSpeciesId,
  DailyEffortState,
  ExerciseType,
  GardenActiveState,
  GardenBloomEvent,
  Language,
  LanguageFilter,
  PlantStage,
} from "@/types/nook";
import { isoDateStartMs, resolveEffectiveStudyDate, todayIsoDate } from "./fsrs";

export const DAILY_EFFORT_TARGET = 300;
export const KEEP_STUDYING_BONUS_CAP = 150;
export const KEEP_STUDYING_WATERING_RATE = 0.5;
export const DEEP_STUDY_TRICKLE_POINTS = 1;
export const PLANT_STAGE_EFFORT = 600;
export const MAX_PLANT_WATERING_MULTIPLIER = 10;
export const MAX_PLANT_STAGE: PlantStage = 6;
export const CONDENSE_THRESHOLDS = [1, 3, 6, 12] as const;
export const CONDENSE_THRESHOLD = 3; // Tier 2 condensing threshold

export type CondenseTier = 1 | 2 | 3 | 4;

export const STAGE_LABELS = [
  "Seed",
  "Sprout",
  "Seedling",
  "Leaves",
  "Budding",
  "Opening",
  "Full Bloom",
] as const;

export interface BotanicalSpeciesMeta {
  id: BotanicalSpeciesId;
  language: Language;
  singleName: string; // Tier 1 (1-2x)
  condensedName: string; // Tier 2 (3-5x)
  tierNames: readonly [string, string, string, string]; // Tiers 1..4
  unitNoun: string; // e.g. "stalk", "stem", "tree", "bloom"
  facts: readonly string[];
}

export const BOTANICAL_SPECIES: Record<BotanicalSpeciesId, BotanicalSpeciesMeta> = {
  // ==================== Japanese Flora (JP: 8 species) ====================
  camellia: {
    id: "camellia",
    language: "JP",
    singleName: "Japanese Camellia",
    condensedName: "Camellia Bouquet",
    tierNames: [
      "Japanese Camellia",
      "Camellia Bouquet",
      "Camellia Bed",
      "Camellia Garden",
    ],
    unitNoun: "bloom",
    facts: [
      "The kanji 椿 combines tree (木) and spring (春), as camellias bloom brightly right as winter gives way to spring.",
      "Tsubaki oil pressed from camellia seeds has been used in Japan for centuries to care for hair and wooden combs.",
      "Camellia flowers drop whole from the branch rather than petal by petal, leaving quiet crimson spots on winter moss.",
      "Camellia sinensis, a close botanical cousin of Japanese camellia, is the very plant that gives us green tea and matcha.",
      "Izu Ōshima, a volcanic island south of Tokyo, holds over three million wild camellias and hosts an annual Tsubaki Festival.",
      "In traditional Japanese tea rooms (chashitsu), a single winter camellia bud in a bamboo vase is prized for wabi-sabi simplicity.",
      "Unlike spring flowers pollinated by bees, winter-blooming tsubaki rely heavily on small green songbirds called mejiro (white-eyes).",
      "Camellia wood is so dense and fine-grained that Japanese artisans traditionally carved it into chess pieces, combs, and woodblocks.",
    ],
  },
  bamboo: {
    id: "bamboo",
    language: "JP",
    singleName: "Bamboo",
    condensedName: "Bamboo Cluster",
    tierNames: [
      "Bamboo",
      "Bamboo Cluster",
      "Bamboo Grove",
      "Bamboo Forest",
    ],
    unitNoun: "stalk",
    facts: [
      "In Japan, bamboo (竹) joins pine and plum in Shōchikubai (松竹梅), a classic trio symbolizing resilience and flexibility.",
      "Bamboo spends years building a quiet underground root network before shooting skyward in a single spring.",
      "The sound of wind rustling through Kyoto’s Arashiyama bamboo grove is officially listed among Japan’s 100 Soundscapes.",
      "Botanically, bamboo isn’t a tree at all. It’s the tallest member of the grass family, with hollow, jointed stems.",
      "The oldest surviving Japanese folktale, Taketori Monogatari (“The Tale of the Bamboo Cutter”), begins with a glowing stalk of bamboo.",
      "Young bamboo shoots (takenoko, 筍) are a beloved spring delicacy, often simmered gently with rice into takenoko-gohan.",
      "Traditional matcha whisks (chasen) are carved from a single piece of dried bamboo split into up to 120 hair-thin tines.",
      "During Tanabata every July, people write wishes on colorful paper strips (tanzaku) and hang them on leafy bamboo branches.",
    ],
  },
  moss: {
    id: "moss",
    language: "JP",
    singleName: "Moss Bowl",
    condensedName: "Moss Trio",
    tierNames: [
      "Moss Bowl",
      "Moss Trio",
      "Moss Courtyard",
      "Zen Moss Garden",
    ],
    unitNoun: "bowl",
    facts: [
      "Kyoto’s Saihō-ji, the famous “Moss Temple” (苔寺), is home to more than 120 velvety varieties of moss.",
      "Moss has no true roots. It drinks mist and rainwater straight through its tiny leaves, thriving in cool shade.",
      "Kokedama (苔玉, moss balls) grew out of Edo-period bonsai art as a gentle, pot-free way to display forest plants.",
      "Mosses are among the oldest land plants on Earth, quietly carpeting damp rocks for over 400 million years.",
      "In Japanese aesthetics, moss growing over weathered garden stone embodies sabi: beauty deepened by time and patience.",
      "Moss can dry out almost completely in drought and spring back to bright emerald green minutes after a gentle rain.",
      "Japan’s national anthem, Kimigayo, even mentions moss growing thick over pebbles as a poetic image of enduring peace.",
      "A lush patch of forest moss can hold up to twenty times its dry weight in water, acting like a tiny living sponge.",
    ],
  },
  sakura: {
    id: "sakura",
    language: "JP",
    singleName: "Cherry Blossom",
    condensedName: "Blossom Spray",
    tierNames: [
      "Cherry Blossom",
      "Blossom Spray",
      "Cherry Blossom Row",
      "Cherry Blossom Grove",
    ],
    unitNoun: "branch",
    facts: [
      "Each spring, Japan tracks the sakura-zensen (桜前線), the cherry blossom front moving north from Okinawa to Hokkaido.",
      "The Japanese word for a snowstorm of falling cherry petals is sakura-fubuki (桜吹雪).",
      "Sakura petals and leaves are lightly salted and used to wrap sakura-mochi, a classic spring sweet.",
      "Most ornamental cherry trees in Japan are Somei Yoshino, genetically identical clones grafted since the late Edo period.",
      "Viewing cherry blossoms illuminated at night is called yozakura (夜桜), a favorite quiet ritual in temple gardens.",
      "When petals drift across a river and collect into pink ribbons on the water, Japanese poetry calls it hana-ikada (“flower raft”).",
      "Japan’s 100-yen coin features a cluster of sakura blossoms, echoing how deeply spring renewal marks the school and work calendar.",
      "Pickled cherry blossoms steeped in hot water make sakura-yu, a fragrant pale-pink tea traditionally served at weddings.",
    ],
  },
  maple: {
    id: "maple",
    language: "JP",
    singleName: "Japanese Maple",
    condensedName: "Autumn Trio",
    tierNames: [
      "Japanese Maple",
      "Autumn Trio",
      "Maple Slope",
      "Temple Maple Garden",
    ],
    unitNoun: "sapling",
    facts: [
      "Momijigari (紅葉狩り, literally “hunting red leaves”) is Japan’s autumn counterpart to spring cherry-blossom viewing.",
      "Crisp autumn nights paired with sunny days trigger the deepest scarlet pigments in Japanese maple leaves.",
      "The kanji 紅葉 can be read both momiji (Japanese maple) and kōyō (autumn foliage across the mountains).",
      "In Osaka’s Minoh Park, real autumn maple leaves are preserved in salt for a year and fried into sweet, crisp momiji tempura.",
      "Hiroshima’s famous maple-leaf-shaped sponge cake, momiji manjū, was inspired by the crimson trees of Miyajima Island.",
      "Japanese maple seeds grow in tiny winged pairs called samaras that spin gently like miniature helicopters on autumn breezes.",
      "In Kyoto, late-November evening illuminations at temples like Eikandō reflect glowing crimson maples across dark ponds.",
      "Classical Japanese kimono artisans named dozens of subtle seasonal shades after maple transitions, from wakakaede (young green) to deep crimson.",
    ],
  },
  wisteria: {
    id: "wisteria",
    language: "JP",
    singleName: "Wisteria",
    condensedName: "Hanging Spray",
    tierNames: [
      "Wisteria",
      "Hanging Spray",
      "Wisteria Trellis",
      "Wisteria Tunnel",
    ],
    unitNoun: "vine",
    facts: [
      "Japanese wisteria (藤) vines naturally coil clockwise, whereas Chinese wisteria coils counter-clockwise.",
      "The ancient Great Wisteria at Ashikaga Flower Park is over 150 years old and spreads across a huge canopy.",
      "Fuji (藤) appears in dozens of classic Japanese surnames, including Satō (佐藤) and Katō (加藤).",
      "In The Tale of Genji, Lady Fujitsubo (“Wisteria Courtyard”) is named after the palace pavilion where wisteria trailed outside.",
      "Botanically, wisteria belongs to the pea and bean family. After blooming, its vines grow long velvety seed pods.",
      "Traditional Japanese wisteria trellises (fujidana) are built overhead so visitors can look up through fragrant lavender curtains.",
      "In classical kabuki dance, Fuji Musume (“The Wisteria Maiden”) depicts the spirit of a painting stepping out beneath trailing vines.",
      "A single mature Japanese wisteria flower cluster (raceme) can grow over a meter long and opens gradually from top to tip.",
    ],
  },
  hydrangea: {
    id: "hydrangea",
    language: "JP",
    singleName: "Hydrangea",
    condensedName: "Hydrangea Bouquet",
    tierNames: [
      "Hydrangea",
      "Hydrangea Bouquet",
      "Rainy Hedge",
      "Temple Hydrangea Path",
    ],
    unitNoun: "stem",
    facts: [
      "Ajisai (紫陽花) are the signature blooms of Japan’s June rainy season (梅雨 / tsuyu), glowing brightest in the drizzle.",
      "Hydrangea blossoms shift color depending on soil pH: acidic soil turns them cool blue, while alkaline soil leans pink.",
      "Kamakura’s Meigetsu-in is affectionately nicknamed Ajisai-dera (“Hydrangea Temple”) for its misty blue hillside paths.",
      "The Japanese name ajisai is thought to come from azusai (“gathering of true indigo”), referring to its clustered blue florets.",
      "Because hydrangea clusters gently shift hue as they mature, old Japanese poetry sometimes nicknamed them nanahenge (“seven transformations”).",
      "Most of what looks like colorful petals on a hydrangea are actually modified leaves called sepals protecting tiny true flowers at the center.",
      "Japanese hydrangea species native to mountain slopes inspired European plant hunters in the 1800s and shaped gardens worldwide.",
      "On rainy June mornings in Kyoto and Kamakura, temple stone steps framed by dripping blue ajisai are a classic seasonal postcard.",
    ],
  },
  bonsai: {
    id: "bonsai",
    language: "JP",
    singleName: "Pine Bonsai",
    condensedName: "Pine Trio",
    tierNames: [
      "Pine Bonsai",
      "Pine Trio",
      "Courtyard Pines",
      "Sanctuary Pine Grove",
    ],
    unitNoun: "pine",
    facts: [
      "The word bonsai (盆栽) literally means “planted in a shallow tray,” using the same 盆 found in serving trays.",
      "Because pines stay evergreen through winter snow, matsu (松) symbolizes patience, longevity, and quiet steadiness.",
      "Some Japanese pine bonsai have been tended across multiple generations and are over 400 years old.",
      "In Japanese wordplay, matsu (松, pine) shares its sound with matsu (待つ, to wait), inspiring centuries of poetic puns.",
      "Bonsai trees aren’t genetically dwarf species. They are full-sized pines kept miniature through careful root and needle pruning.",
      "Japanese black pine (kuromatsu) and five-needle white pine (goyōmatsu) are two of the most treasured species in traditional bonsai.",
      "Every traditional Noh theater stage has a single gnarled pine tree (kagami-ita) painted on the back wall as its timeless backdrop.",
      "Every New Year in Japan, kadomatsu (gate pines) are placed by doorways to welcome good fortune for the coming year.",
    ],
  },

  // ==================== French Flora (FR: 8 species) ====================
  lavender: {
    id: "lavender",
    language: "FR",
    singleName: "French Lavender",
    condensedName: "Lavender Bouquet",
    tierNames: [
      "French Lavender",
      "Lavender Bouquet",
      "Lavender Row",
      "Provence Field",
    ],
    unitNoun: "stem",
    facts: [
      "The word lavande traces back to Latin lavare (“to wash”), as Romans scented their bathwater with its blossoms.",
      "In Provence, true fine lavender grows high in the hills above 800 meters and turns the plateaus violet every July.",
      "Dried lavender sachets have tucked into French linen cupboards for generations to keep sheets crisp and fragrant.",
      "Bees foraging on Provençal lavender fields produce miel de lavande, a pale, floral honey prized across France.",
      "Every August, hill towns like Sault celebrate la Fête de la Lavande with sickle-harvesting contests and fragrant markets.",
      "Lavender belongs to the mint family (Lamiaceae), which is why its stems are gently square if you roll one between your fingers.",
      "In traditional Provençal herb blends (herbes de Provence), a small pinch of lavender buds adds floral warmth alongside thyme and rosemary.",
      "The Valensole Plateau in Haute-Provence is so iconic in bloom that golden wheat fields often sit right beside rows of deep violet lavender.",
    ],
  },
  olive: {
    id: "olive",
    language: "FR",
    singleName: "Olive Tree",
    condensedName: "Olive Trio",
    tierNames: [
      "Olive Tree",
      "Olive Trio",
      "Olive Grove",
      "Olive Orchard",
    ],
    unitNoun: "tree",
    facts: [
      "Ancient Greeks brought olive trees to Marseille around 600 BCE, shaping southern France’s hills and cuisine ever since.",
      "An olive tree’s silvery undersides reflect intense Mediterranean sunlight to keep the tree cool in dry summers.",
      "Olive trees can live for over a thousand years. Even gnarled ancient trunks still send out tender silver-green shoots.",
      "Vincent van Gogh painted fifteen luminous canvases of olive groves while living in Saint-Rémy-de-Provence in 1889.",
      "A small Provençal village, Nyons, was the very first olive oil region in France to earn protected AOC status.",
      "Green and black olives grow on the exact same tree: green ones are picked early in autumn, while black ones ripen longer in the sun.",
      "Traditional Marseille soap (savon de Marseille) has been crafted with Provençal olive oil since the Middle Ages.",
      "In Provençal dialect and folklore, the olivier is called the tree of patience because a newly planted sapling takes years before its first generous harvest.",
    ],
  },
  fig: {
    id: "fig",
    language: "FR",
    singleName: "Fig Tree",
    condensedName: "Fig Trio",
    tierNames: [
      "Fig Tree",
      "Fig Trio",
      "Fig Grove",
      "Fig Orchard",
    ],
    unitNoun: "tree",
    facts: [
      "The Violette de Solliès, grown in the Var region of Provence, is France’s prized AOC-protected sweet dark fig.",
      "King Louis XIV adored figs so much that his gardener grew over 700 potted fig trees in the Versailles Orangerie.",
      "A fig isn’t technically a single fruit. It’s an inverted cluster of hundreds of tiny hidden flowers inside.",
      "Many southern French fig trees are bifère, meaning they gift two distinct harvests a year, in early summer and early autumn.",
      "Warm Mediterranean afternoons release a green, milky-woody scent from fig leaves themselves, inspiring beloved French perfumes.",
      "The French idiom « mi-figue, mi-raisin » (“half fig, half grape”) describes mixed feelings: partly pleased, partly hesitant.",
      "Across rural Provence, fig trees were traditionally planted near stone farmhouse doors for their wide, cool summer shade.",
      "Baked figs paired with warm goat cheese (chèvre) and thyme honey are a quintessential late-summer French table pairing.",
    ],
  },
  poppy: {
    id: "poppy",
    language: "FR",
    singleName: "Poppy",
    condensedName: "Wild Poppy Bunch",
    tierNames: [
      "Poppy",
      "Wild Poppy Bunch",
      "Poppy Bed",
      "Normandy Meadow",
    ],
    unitNoun: "stem",
    facts: [
      "The French name coquelicot comes from the bright red comb of a rooster (coq), and even echoes its crow!",
      "Claude Monet’s beloved 1873 painting Les Coquelicots captured wild red poppies blooming in the fields near Argenteuil.",
      "Poppy seeds can rest quietly in the earth for decades before sprouting the moment a meadow is turned to sunlight.",
      "In Nemours, south of Paris, confectioners have crafted floral red bonbons au coquelicot from wild poppy petals since 1850.",
      "Wild poppy buds droop gently downward like shy lanterns before lifting upright the morning their crinkled petals unfold.",
      "Because their paper-thin petals wilt almost immediately when picked, French gardeners say coquelicots belong strictly to open fields.",
      "In French wedding anniversaries, eight years of marriage is playfully celebrated as les noces de coquelicot.",
      "Every May and June across Normandy and the Loire, scarlet coquelicots dot golden wheat fields alongside blue cornflowers (bleuets).",
    ],
  },
  grapevine: {
    id: "grapevine",
    language: "FR",
    singleName: "Grapevine",
    condensedName: "Vine Trellis",
    tierNames: [
      "Grapevine",
      "Vine Trellis",
      "Vineyard Row",
      "Hillside Vineyard",
    ],
    unitNoun: "vine",
    facts: [
      "In French vineyards, les vendanges (the autumn grape harvest) has been a festive community ritual for centuries.",
      "Winemakers often plant roses at the end of each vine row, not just for beauty, but as an early warning for mildew.",
      "The French idea of terroir celebrates how soil, slope, rain, and sunshine give every hillside’s grapes their own character.",
      "Spring sap dripping from freshly pruned vines is poetically called les pleurs de la vigne (“the tears of the vine”).",
      "In Burgundy, centuries-old walled vineyards called climats were inscribed as a UNESCO World Heritage site in 2015.",
      "Grapevines actually prefer rocky, sun-baked slopes. Slight stress encourages deeper roots and more concentrated fruit.",
      "Each autumn after harvest, Burgundy and Champagne hillsides shift from green to patchwork stripes of gold, copper, and crimson.",
      "The tiny curly tendrils a vine uses to grip its wooden trellis are called vrilles in French, the same word used for a corkscrew spin.",
    ],
  },
  sunflower: {
    id: "sunflower",
    language: "FR",
    singleName: "Sunflower",
    condensedName: "Sunflower Trio",
    tierNames: [
      "Sunflower",
      "Sunflower Trio",
      "Sunflower Border",
      "Sunlit Field",
    ],
    unitNoun: "stalk",
    facts: [
      "Tournesol literally means “turns with the sun.” Young buds track the sun from east to west each day before settling east.",
      "In summer, the golden tournesol fields of Occitanie and the Loire Valley stretch for miles along country roads.",
      "A single sunflower head isn’t one flower. Its center holds up to 2,000 tiny spiral florets arranged in Fibonacci patterns.",
      "While living in Arles in southern France, Vincent van Gogh painted his famous series of Tournesols to welcome Paul Gauguin.",
      "Once a sunflower finishes opening, it stops tracking the sky and faces east permanently so morning sun warms bees faster.",
      "In Tintin comics (a Franco-Belgian classic), the brilliantly eccentric scientist Professor Calculus is named Professeur Tournesol!",
      "Sunflowers originally traveled to Europe from the Americas in the 1500s and quickly became a staple of sunny southwestern France.",
      "Farmers love planting sunflowers because their deep taproots loosen dry summer soil and shelter pollinators across huge meadows.",
    ],
  },
  rose: {
    id: "rose",
    language: "FR",
    singleName: "Rose",
    condensedName: "Rose Bouquet",
    tierNames: [
      "Rose",
      "Rose Bouquet",
      "Rose Bed",
      "Rose Garden",
    ],
    unitNoun: "stem",
    facts: [
      "In Grasse, the perfume capital of France, Rose de Mai petals are hand-picked at dawn in May before the sun fades their scent.",
      "It takes roughly 350 kilograms of fresh Rose de Grasse petals to yield a single kilogram of rose concrete for perfumery.",
      "Empress Joséphine created one of the world’s first great roseraies at Château de Malmaison, collecting over 250 rose varieties.",
      "Grasse’s century-old savoir-faire in growing jasmine and roses for perfume was recognized by UNESCO as Intangible Cultural Heritage.",
      "The French expression « voir la vie en rose » (“to see life through rose-colored glasses”) became timeless through Édith Piaf’s song.",
      "Rose de Mai is also called Rosa centifolia, literally the “hundred-petaled rose,” for its lush, tightly layered blossoms.",
      "In Antoine de Saint-Exupéry’s Le Petit Prince, the Little Prince’s beloved flower is a proud, tender rose on his tiny asteroid.",
      "French pastry chefs infuse delicate eau de rose into macarons, madeleines, and summer raspberry tarts.",
    ],
  },
  mimosa: {
    id: "mimosa",
    language: "FR",
    singleName: "Mimosa",
    condensedName: "Mimosa Sprays",
    tierNames: [
      "Mimosa",
      "Mimosa Sprays",
      "Golden Mimosa Grove",
      "Riviera Mimosa Slope",
    ],
    unitNoun: "spray",
    facts: [
      "Every January through March, the 130 km Route du Mimosa turns the French Riviera hills bright winter gold.",
      "Mimosa arrived on the Côte d’Azur from Australia in the 1800s and loved the mild coastal winters so much it stayed.",
      "Its honeyed, powdery scent is celebrated each February in towns like Mandelieu-la-Napoule during the Fête du Mimosa.",
      "In France, a bright armful of winter mimosa is nicknamed « le soleil d’hiver » (“the winter sun”) for brightening gray February days.",
      "Each fluffy yellow pom-pom isn’t one petal, but dozens of tiny golden stamens clustered into a weightless sphere.",
      "Florists on the Riviera gently “force” cut mimosa branches in warm, humid rooms (forceries) so their puffs open all at once.",
      "Mimosa blossoms are harvested in Provence not just for bouquets, but also for Grasse perfumery and delicate winter flower syrups.",
      "On Bormes-les-Mimosas’s hillside alleys, over ninety different varieties of mimosa bloom in waves from December into spring.",
    ],
  },
};

export function getActivePlantFact(
  speciesId: BotanicalSpeciesId,
  blooms: GardenBloomEvent[]
): string {
  const meta = BOTANICAL_SPECIES[speciesId];
  const priorBlooms = blooms.filter((b) => b.speciesId === speciesId).length;
  return meta.facts[priorBlooms % meta.facts.length];
}

export const ALL_SPECIES_IDS = Object.keys(BOTANICAL_SPECIES) as BotanicalSpeciesId[];

export function isBotanicalSpeciesId(value: string): value is BotanicalSpeciesId {
  return Object.prototype.hasOwnProperty.call(BOTANICAL_SPECIES, value);
}

export function clampPlantStage(value: number): PlantStage {
  const n = Math.floor(Number.isFinite(value) ? value : 0);
  if (n <= 0) return 0;
  if (n >= MAX_PLANT_STAGE) return MAX_PLANT_STAGE;
  return n as PlantStage;
}

export function getSpeciesByLanguage(langFilter: LanguageFilter): BotanicalSpeciesId[] {
  if (langFilter === "ALL") return [...ALL_SPECIES_IDS];
  return ALL_SPECIES_IDS.filter((id) => BOTANICAL_SPECIES[id].language === langFilter);
}

export function getCondenseTier(count: number): CondenseTier {
  if (count >= 12) return 4;
  if (count >= 6) return 3;
  if (count >= 3) return 2;
  return 1;
}

function getNextTierThreshold(tier: CondenseTier): number | null {
  if (tier === 1) return 3;
  if (tier === 2) return 6;
  if (tier === 3) return 12;
  return null;
}

function pluralizeUnit(noun: string, count: number): string {
  if (count === 1) return noun;
  if (noun.endsWith("ch") || noun.endsWith("sh") || noun.endsWith("s")) {
    return `${noun}es`;
  }
  return `${noun}s`;
}

/** Finishing a graded Short Read or chapter awards +150 pts (1/4 of a 600-pt plant stage), capped once per day. */
export const SHORT_READ_EFFORT_POINTS = 150;
/** Watching a Desk Watch video awards +150 pts (1/4 of a 600-pt plant stage), capped once per day. */
export const WATCH_VIDEO_EFFORT_POINTS = 150;

export function getExerciseEffortPoints(
  type: ExerciseType | "essay" | "short_read" | "watch_video"
): number {
  if (type === "essay") return DAILY_EFFORT_TARGET;
  if (type === "short_read") return SHORT_READ_EFFORT_POINTS;
  if (type === "watch_video") return WATCH_VIDEO_EFFORT_POINTS;
  if (
    type === "kanji" ||
    type === "cloze" ||
    type === "transform" ||
    type === "produce"
  ) {
    return 10; // full session cards
  }
  return 5; // quick-only cards: vocab, nuance, reading, speak, listen
}

export function getGentleDailyPhrase(effortPoints: number): string {
  const ratio = effortPoints / DAILY_EFFORT_TARGET;
  if (ratio >= 1) return "Done for today";
  if (ratio >= 0.75) return "Almost there";
  if (ratio >= 0.35) return "Growing nicely";
  if (effortPoints > 0) return "Just started";
  return "Quiet today";
}

/**
 * Compute how much a study card in `language` waters its matching plant when studying
 * both JP and FR proportionally to their card counts:
 * - e.g. if JP has 85% of cards and FR has 15%, JP gets ~1.18x and FR gets ~6.67x,
 *   so completing a balanced 300-pt day in All mode waters BOTH plants 300 pts (half a stage/day).
 * - If only one language has cards, returns 1.
 */
export function getLanguageWateringMultiplier(
  language: Language,
  cardCounts?: { JP: number; FR: number }
): number {
  if (!cardCounts) return 1;
  const jp = Math.max(0, cardCounts.JP);
  const fr = Math.max(0, cardCounts.FR);
  const total = jp + fr;
  if (total <= 0 || jp === 0 || fr === 0) return 1;
  const share = (language === "JP" ? jp : fr) / total;
  if (share <= 0) return 1;
  return Math.min(MAX_PLANT_WATERING_MULTIPLIER, 1 / share);
}

export interface EffortUpdateResult {
  dailyEffort: DailyEffortState;
  gardenActive: GardenActiveState;
  justCompletedDay: boolean;
  justBloomedActivePlant: boolean;
  /** Languages whose active plant advanced a stage on this rep. */
  advancedLanguages: Language[];
  /** Languages whose active plant reached Full Bloom on this rep. */
  bloomedLanguages: Language[];
  /** Watering points actually added to the target language's active plant on this rep. */
  appliedPlantEffort: number;
}

/**
 * 3-tier daily watering curve for study cards per language:
 * - Tier 1 (0 to 300 pts): 100% proportional watering (Daily goal)
 * - Tier 2 (300 to 450 pts): 50% proportional watering (Keep studying bonus, +150 pts/day)
 * - Tier 3 (450+ pts): +1 pt per card trickle (no card goes unrewarded, impossible to insta-bloom)
 */
export function computeTieredPlantWatering(
  rawEffort: number,
  plantWateringMultiplier: number,
  alreadyWateredToday: number
): number {
  if (rawEffort <= 0) return 0;
  const watered = Math.max(0, alreadyWateredToday);
  const mult = plantWateringMultiplier > 0 ? plantWateringMultiplier : 1;
  const baseRemaining = Math.max(0, DAILY_EFFORT_TARGET - watered);
  const bonusCapTotal = DAILY_EFFORT_TARGET + KEEP_STUDYING_BONUS_CAP;
  const bonusRemaining = Math.max(
    0,
    bonusCapTotal - Math.max(watered, DAILY_EFFORT_TARGET)
  );

  if (baseRemaining > 0) {
    const tier1Scaled = Math.round(rawEffort * mult);
    if (tier1Scaled <= baseRemaining) {
      return tier1Scaled;
    }
    const tier1Fraction = tier1Scaled > 0 ? baseRemaining / tier1Scaled : 1;
    const leftoverRaw = rawEffort * Math.max(0, 1 - tier1Fraction);
    const tier2Points = Math.min(
      bonusRemaining,
      Math.round(leftoverRaw * mult * KEEP_STUDYING_WATERING_RATE)
    );
    return baseRemaining + tier2Points;
  }

  if (bonusRemaining > 0) {
    const tier2Scaled = Math.max(
      DEEP_STUDY_TRICKLE_POINTS,
      Math.round(rawEffort * mult * KEEP_STUDYING_WATERING_RATE)
    );
    return Math.min(tier2Scaled, bonusRemaining);
  }

  return DEEP_STUDY_TRICKLE_POINTS;
}

/**
 * Apply effort points to today's daily goal and water the matching language's active plant.
 * - Each plant stage requires PLANT_STAGE_EFFORT (600 pts; 6 stages = 3,600 pts to Full Bloom).
 * - Study cards fill DAILY_EFFORT_TARGET (300 pts/day = 1/2 stage -> 12 days/bloom alone).
 * - When `languagePlantWateredToday` is passed, study cards use the 3-tier curve:
 *   100% up to 300 pts, 50% for the next +150 bonus pts, then +1 pt/card trickle past 450 pts.
 * - First Short Read/chapter of the day (+150 pts = +1/4 stage) and first Watch video of the day (+150 pts = +1/4 stage)
 *   water the matching language's plant outside the card cap (8 days with either, 6 days with both).
 * - Missing days never wilts or resets a plant's stage or accumulated effort.
 */
export function applyStudyEffort(
  currentDaily: DailyEffortState,
  currentActive: GardenActiveState,
  exerciseType: ExerciseType | "essay" | "short_read" | "watch_video",
  now: Date = new Date(),
  options?: {
    language?: Language;
    plantWateringMultiplier?: number;
    remainingLanguagePlantCap?: number;
    languagePlantWateredToday?: number;
    effortMultiplier?: number;
  }
): EffortUpdateResult {
  const today = resolveEffectiveStudyDate(currentDaily, now);
  const daily: DailyEffortState =
    currentDaily.studyDate === today
      ? { ...currentDaily }
      : { studyDate: today, effortPoints: 0, dailyStageAwarded: false };

  const prevEffort = daily.effortPoints;
  const effortBoost =
    options?.effortMultiplier && options.effortMultiplier > 0
      ? options.effortMultiplier
      : 1;
  const delta = Math.round(getExerciseEffortPoints(exerciseType) * effortBoost);
  const isSeparateImmersionBonus =
    exerciseType === "short_read" || exerciseType === "watch_video";
  const remainingToday = Math.max(0, DAILY_EFFORT_TARGET - prevEffort);
  const effectiveDelta = isSeparateImmersionBonus
    ? delta
    : Math.min(delta, remainingToday);
  if (!isSeparateImmersionBonus) {
    daily.effortPoints = Math.min(DAILY_EFFORT_TARGET, prevEffort + delta);
  }

  const multiplier =
    !isSeparateImmersionBonus &&
    options?.plantWateringMultiplier &&
    options.plantWateringMultiplier > 0
      ? options.plantWateringMultiplier
      : 1;
  let plantDelta: number;
  if (isSeparateImmersionBonus) {
    plantDelta = delta;
  } else if (options?.languagePlantWateredToday !== undefined) {
    plantDelta = computeTieredPlantWatering(
      delta,
      multiplier,
      options.languagePlantWateredToday
    );
  } else {
    const scaledPlantDelta = Math.round(effectiveDelta * multiplier);
    plantDelta =
      options?.remainingLanguagePlantCap !== undefined
        ? Math.min(scaledPlantDelta, Math.max(0, options.remainingLanguagePlantCap))
        : scaledPlantDelta;
  }

  let justCompletedDay = false;
  let justBloomedActivePlant = false;
  const advancedLanguages: Language[] = [];
  const bloomedLanguages: Language[] = [];
  const nextActive: GardenActiveState = { ...currentActive };

  const primaryLang = BOTANICAL_SPECIES[nextActive.speciesId].language;
  const targetLang = options?.language;
  let appliedPlantEffort = 0;

  if (targetLang) {
    // Language-matched watering mode
    if (plantDelta > 0) {
      appliedPlantEffort = plantDelta;
      if (targetLang === primaryLang) {
        let stage = nextActive.stage;
        let effort = (nextActive.effortInStage ?? 0) + plantDelta;
        while (stage < MAX_PLANT_STAGE && effort >= PLANT_STAGE_EFFORT) {
          effort -= PLANT_STAGE_EFFORT;
          stage = clampPlantStage(stage + 1);
          advancedLanguages.push(targetLang);
          if (stage === MAX_PLANT_STAGE) {
            effort = 0;
            justBloomedActivePlant = true;
            bloomedLanguages.push(targetLang);
          }
        }
        nextActive.stage = stage;
        nextActive.effortInStage = stage >= MAX_PLANT_STAGE ? 0 : effort;
      } else {
        const companionSpecies =
          nextActive.secondarySpeciesId &&
          BOTANICAL_SPECIES[nextActive.secondarySpeciesId].language === targetLang
            ? nextActive.secondarySpeciesId
            : DEFAULT_ACTIVE_SPECIES_BY_LANG[targetLang];
        nextActive.secondarySpeciesId = companionSpecies;
        let stage = nextActive.secondaryStage ?? 0;
        let effort = (nextActive.secondaryEffortInStage ?? 0) + plantDelta;
        while (stage < MAX_PLANT_STAGE && effort >= PLANT_STAGE_EFFORT) {
          effort -= PLANT_STAGE_EFFORT;
          stage = clampPlantStage(stage + 1);
          advancedLanguages.push(targetLang);
          if (stage === MAX_PLANT_STAGE) {
            effort = 0;
            justBloomedActivePlant = true;
            bloomedLanguages.push(targetLang);
          }
        }
        nextActive.secondaryStage = stage;
        nextActive.secondaryEffortInStage = stage >= MAX_PLANT_STAGE ? 0 : effort;
      }
    }

    if (!isSeparateImmersionBonus && daily.effortPoints >= DAILY_EFFORT_TARGET && !daily.dailyStageAwarded) {
      daily.dailyStageAwarded = true;
      justCompletedDay = true;
    }
  } else if (!isSeparateImmersionBonus && daily.effortPoints >= DAILY_EFFORT_TARGET && !daily.dailyStageAwarded) {
    // Legacy single-plant caller without explicit card language
    daily.dailyStageAwarded = true;
    justCompletedDay = true;
    appliedPlantEffort = DAILY_EFFORT_TARGET;
    let stage = nextActive.stage;
    let effort = (nextActive.effortInStage ?? 0) + DAILY_EFFORT_TARGET;
    while (stage < MAX_PLANT_STAGE && effort >= PLANT_STAGE_EFFORT) {
      effort -= PLANT_STAGE_EFFORT;
      stage = clampPlantStage(stage + 1);
      advancedLanguages.push(primaryLang);
      if (stage === MAX_PLANT_STAGE) {
        effort = 0;
        justBloomedActivePlant = true;
        bloomedLanguages.push(primaryLang);
      }
    }
    nextActive.stage = stage;
    nextActive.effortInStage = stage >= MAX_PLANT_STAGE ? 0 : effort;
  }

  return {
    dailyEffort: daily,
    gardenActive: nextActive,
    justCompletedDay,
    justBloomedActivePlant,
    advancedLanguages,
    bloomedLanguages,
    appliedPlantEffort,
  };
}

export const MILESTONE_ONLY_SPECIES: ReadonlySet<BotanicalSpeciesId> = new Set<BotanicalSpeciesId>([
  "bamboo",
  "moss",
  "hydrangea",
  "olive",
  "grapevine",
  "mimosa",
]);

export function getDailySeedSpeciesByLanguage(
  langFilter: LanguageFilter
): BotanicalSpeciesId[] {
  return getSpeciesByLanguage(langFilter).filter(
    (id) => !MILESTONE_ONLY_SPECIES.has(id)
  );
}

/**
 * Pick 2 distinct random daily seed species matched to the active language filter:
 * - JP mode -> 2 random daily Japanese flora (excludes milestone-only species)
 * - FR mode -> 2 random daily French flora (excludes milestone-only species)
 * - ALL mode -> 2 random daily species across all 10 JP + FR daily flora
 * Always excludes the species that just bloomed when possible.
 */
export function pickLanguageMatchedSeeds(
  langFilter: LanguageFilter,
  exclude?: BotanicalSpeciesId,
  rng: () => number = Math.random
): [BotanicalSpeciesId, BotanicalSpeciesId] {
  const base = getDailySeedSpeciesByLanguage(langFilter);
  const filtered = exclude ? base.filter((id) => id !== exclude) : [...base];
  const pool = filtered.length >= 2 ? filtered : [...base];

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return [pool[0], pool[1]];
}

export function pickSurpriseSpecies(
  exclude?: BotanicalSpeciesId,
  langFilter: LanguageFilter = "ALL"
): BotanicalSpeciesId {
  const base = getDailySeedSpeciesByLanguage(langFilter);
  const pool = exclude ? base.filter((s) => s !== exclude) : base;
  const list = pool.length > 0 ? pool : base;
  return list[Math.floor(Math.random() * list.length)];
}

export const DEFAULT_ACTIVE_SPECIES_BY_LANG: Record<Language, BotanicalSpeciesId> = {
  JP: "camellia",
  FR: "lavender",
};

export interface ActiveGardenPlant {
  speciesId: BotanicalSpeciesId;
  language: Language;
  stage: GardenActiveState["stage"];
  effortInStage?: number;
}

/**
 * Determine which languages the learner is actively studying based on unlocked
 * curriculum units, falling back to `langFilter` when no lessons are unlocked yet.
 * Always ordered as ["JP"], ["FR"], or ["JP", "FR"].
 */
export function getStudiedLanguages(
  units: Array<{ id: string; language: Language }>,
  unitStates: Record<string, "locked" | "vocab_prep" | "sprint" | "maintenance">,
  langFilter: LanguageFilter = "ALL"
): Language[] {
  const hasJp = units.some(
    (u) => u.language === "JP" && (unitStates[u.id] ?? "locked") !== "locked"
  );
  const hasFr = units.some(
    (u) => u.language === "FR" && (unitStates[u.id] ?? "locked") !== "locked"
  );

  if (hasJp && hasFr) return ["JP", "FR"];
  if (hasJp) return ["JP"];
  if (hasFr) return ["FR"];

  if (langFilter === "JP") return ["JP"];
  if (langFilter === "FR") return ["FR"];
  return ["JP", "FR"];
}

/**
 * Resolve the 1 or 2 active tending plants for the learner's studied languages.
 * Each plant carries its own independent stage & in-stage watering effort.
 */
export function getActiveGardenPlants(
  gardenActive: GardenActiveState,
  studiedLanguages: Language[]
): ActiveGardenPlant[] {
  const langs: Language[] = studiedLanguages.length > 0 ? studiedLanguages : [gardenActive.language];
  const primaryLang = BOTANICAL_SPECIES[gardenActive.speciesId].language;

  return langs.map((lang) => {
    if (lang === primaryLang) {
      return {
        speciesId: gardenActive.speciesId,
        language: lang,
        stage: gardenActive.stage,
        ...(gardenActive.effortInStage ? { effortInStage: gardenActive.effortInStage } : {}),
      };
    }

    const companionSpecies =
      gardenActive.secondarySpeciesId &&
      BOTANICAL_SPECIES[gardenActive.secondarySpeciesId].language === lang
        ? gardenActive.secondarySpeciesId
        : DEFAULT_ACTIVE_SPECIES_BY_LANG[lang];
    const companionStage =
      gardenActive.secondaryStage !== undefined
        ? gardenActive.secondaryStage
        : gardenActive.stage;
    const companionEffort = gardenActive.secondaryEffortInStage ?? 0;

    return {
      speciesId: companionSpecies,
      language: lang,
      stage: companionStage,
      ...(companionEffort ? { effortInStage: companionEffort } : {}),
    };
  });
}

export const WEEKLY_READ_GOAL = 2;
export const WEEKLY_WATCH_GOAL = 2;
export const WEEKLY_CHAT_GOAL = 2;
export const MIN_COMPLETED_CHAT_TURNS = 4;
export const ESSAY_BLOOM_MIN_SCORE = 60;
export const ESSAY_BLOOM_GOAL = 3;
export const CHAT_BLOOM_GOAL = 10;

export function countChatUserTurns(transcript: string): number {
  if (!transcript) return 0;
  return transcript
    .split(/\r?\n/)
    .filter((line) => line.startsWith("You: ")).length;
}

export function isCompletedChatEntry(entry: {
  prompt: string;
  essayText: string;
}): boolean {
  return (
    entry.prompt.startsWith("[Chat] ") &&
    countChatUserTurns(entry.essayText) >= MIN_COMPLETED_CHAT_TURNS
  );
}

export function isEssayEntry(entry: { prompt: string }): boolean {
  return !entry.prompt.startsWith("[Chat] ");
}

export function startOfIsoWeekIsoDate(todayIso: string): string {
  const [y, m, d] = todayIso.split("-").map(Number);
  const utcDay = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = utcDay === 0 ? 6 : utcDay - 1;
  const mondayUtc = new Date(Date.UTC(y, m - 1, d - diffToMonday));
  const my = mondayUtc.getUTCFullYear();
  const mm = String(mondayUtc.getUTCMonth() + 1).padStart(2, "0");
  const md = String(mondayUtc.getUTCDate()).padStart(2, "0");
  return `${my}-${mm}-${md}`;
}

export function startOfIsoWeekMs(nowMs: number, timeZone?: string): number {
  const mondayIso = startOfIsoWeekIsoDate(todayIsoDate(new Date(nowMs), timeZone));
  return isoDateStartMs(mondayIso, timeZone);
}

export function countWeeklyCalendarActivities(
  studyCalendar: Record<string, { activities?: Array<{ kind: "read" | "watch" }> }> | undefined,
  todayIso: string
): { reads: number; watches: number } {
  if (!studyCalendar) return { reads: 0, watches: 0 };
  const weekStartIso = startOfIsoWeekIsoDate(todayIso);
  let reads = 0;
  let watches = 0;
  for (const [dateKey, day] of Object.entries(studyCalendar)) {
    if (dateKey < weekStartIso || dateKey > todayIso) continue;
    for (const act of day.activities ?? []) {
      if (act.kind === "read") reads += 1;
      else if (act.kind === "watch") watches += 1;
    }
  }
  return { reads, watches };
}

export function getMilestoneSpecies(
  language: Language,
  kind: "lesson" | "essay" | "chat" | "book"
): BotanicalSpeciesId {
  if (language === "JP") {
    if (kind === "lesson") return "bamboo";
    if (kind === "chat") return "hydrangea";
    if (kind === "book") return "wisteria";
    return "moss";
  }
  if (kind === "lesson") return "olive";
  if (kind === "chat") return "mimosa";
  if (kind === "book") return "rose";
  return "grapevine";
}

/**
 * Determine whether saving a new Essay or Chat earns a rare cumulative per-language
 * Greenhouse milestone bloom (no Monday reset):
 * - Essays: every 3 essays in that language scoring >= 60 -> Moss Bowl (JP) / Grapevine (FR).
 * - Chats: every 10 completed chats in that language -> Hydrangea (JP) / Mimosa (FR).
 */
export function shouldAwardCompositionMilestoneBloom(params: {
  newComp: {
    language: Language;
    prompt: string;
    essayText: string;
    accuracyScore?: number;
  };
  priorCompositions: Array<{
    language: Language;
    prompt: string;
    essayText: string;
    accuracyScore?: number;
  }>;
}): { speciesId: BotanicalSpeciesId; reason: string } | null {
  const { newComp, priorCompositions } = params;
  const lang = newComp.language;

  if (newComp.prompt.startsWith("[Chat] ")) {
    if (!isCompletedChatEntry(newComp)) return null;
    const priorLangChats = priorCompositions.filter(
      (c) => c.language === lang && isCompletedChatEntry(c)
    ).length;
    const totalLangChats = priorLangChats + 1;
    if (totalLangChats % CHAT_BLOOM_GOAL === 0) {
      return {
        speciesId: getMilestoneSpecies(lang, "chat"),
        reason: `Chat Milestone (${lang})`,
      };
    }
    return null;
  }

  const score = newComp.accuracyScore ?? 0;
  if (score < ESSAY_BLOOM_MIN_SCORE) return null;
  const priorQualifyingEssays = priorCompositions.filter(
    (c) =>
      c.language === lang &&
      isEssayEntry(c) &&
      (c.accuracyScore ?? 0) >= ESSAY_BLOOM_MIN_SCORE
  ).length;
  const totalQualifyingEssays = priorQualifyingEssays + 1;
  if (totalQualifyingEssays % ESSAY_BLOOM_GOAL === 0) {
    return {
      speciesId: getMilestoneSpecies(lang, "essay"),
      reason: `Essay Milestone (${lang})`,
    };
  }
  return null;
}

export interface CondensedSpecimen {
  speciesId: BotanicalSpeciesId;
  language: Language;
  displayName: string;
  tier: CondenseTier;
  isCondensed: boolean;
  count: number;
  subtitle: string;
  history: GardenBloomEvent[];
}

/**
 * Group repeated bloom events by species into a 4-tier botanical evolution:
 * - Tier 1 (1-2): Single plant
 * - Tier 2 (3-5): Bouquet / Cluster / Trio
 * - Tier 3 (6-11): Bed / Grove / Row
 * - Tier 4 (12+): Full Sanctuary / Forest / Field / Orchard
 * Always preserves and displays the exact total plant count (never hides behind "12+").
 */
export function condenseGardenBlooms(
  blooms: GardenBloomEvent[],
  langFilter: LanguageFilter = "ALL"
): CondensedSpecimen[] {
  const grouped = new Map<BotanicalSpeciesId, GardenBloomEvent[]>();

  for (const bloom of blooms) {
    if (langFilter !== "ALL" && bloom.language !== langFilter) continue;
    const list = grouped.get(bloom.speciesId) ?? [];
    list.push(bloom);
    grouped.set(bloom.speciesId, list);
  }

  const results: CondensedSpecimen[] = [];
  for (const [speciesId, list] of grouped.entries()) {
    const meta = BOTANICAL_SPECIES[speciesId];
    if (!meta) continue;
    const sorted = [...list].sort(
      (a, b) => new Date(b.bloomedAt).getTime() - new Date(a.bloomedAt).getTime()
    );
    const count = sorted.length;
    const tier = getCondenseTier(count);
    const isCondensed = tier >= 2;
    const displayName = meta.tierNames[tier - 1];
    const plural = pluralizeUnit(meta.unitNoun, count);
    let subtitle: string;
    if (tier !== 4) {
      const nextThreshold = getNextTierThreshold(tier)!;
      const remaining = nextThreshold - count;
      const nextTierLabel = meta.tierNames[tier].split(" (")[0];
      subtitle = `${count} ${plural}, ${remaining} more → ${nextTierLabel}`;
    } else {
      subtitle = `${count} ${plural}, Full sanctuary`;
    }

    results.push({
      speciesId,
      language: meta.language,
      displayName,
      tier,
      isCondensed,
      count,
      subtitle,
      history: sorted,
    });
  }

  return results.sort((a, b) => {
    const aTime = new Date(a.history[0]?.bloomedAt ?? 0).getTime();
    const bTime = new Date(b.history[0]?.bloomedAt ?? 0).getTime();
    return bTime - aTime;
  });
}
