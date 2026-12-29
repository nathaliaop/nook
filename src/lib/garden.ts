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
import {
  DAY_GRACE_CUTOFF_HOUR_BRT,
  EARLY_TOMORROW_START_HOUR,
  getLocalHour,
  isoDateStartMs,
  resolveEffectiveStudyDate,
  studyDateForTimestamp,
  todayIsoDate,
  tomorrowIsoDate,
} from "./fsrs";

/** Reference daily effort for calendar dot shading on the 1/2 card-point scale. */
export const DAILY_EFFORT_TARGET = 60;
export const PLANT_STAGE_EFFORT = 120;
export const V4_PLANT_STAGE_EFFORT = 250;
export const GARDEN_SCALE_VERSION = 5;
export const LEGACY_PLANT_STAGE_EFFORT = 600;
export const LEGACY_EFFORT_DIVISOR = 5;
export const RECALL_CARD_EFFORT_POINTS = 1;
export const PRODUCTION_CARD_EFFORT_POINTS = 2;
export const SENTENCE_CARD_EFFORT_POINTS = 3;
export const MAX_PLANT_WATERING_MULTIPLIER = 10;
export const MAX_PLANT_STAGE: PlantStage = 6;
/** New-scale points equivalent of one v1 daily-study bloom (6 * 600 / 5 = 720 pts). */
export const LEGACY_BLOOM_NEW_POINTS = Math.round(
  (MAX_PLANT_STAGE * LEGACY_PLANT_STAGE_EFFORT) / LEGACY_EFFORT_DIVISOR
);
/** Points required for one Full Bloom (6 * 120 = 720 pts). */
export const FULL_BLOOM_EFFORT = MAX_PLANT_STAGE * PLANT_STAGE_EFFORT;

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
      "Camellia flowers drop completely whole from the branch instead of petal by petal, which once made samurai avoid planting them because a falling head felt unlucky.",
      "Every cup of green tea, black tea, oolong, and matcha comes from a close cousin of this flower (Camellia sinensis).",
      "Winter-blooming camellias don’t wait for bees. They rely on tiny olive-green songbirds that hover and drink their nectar in the cold.",
      "Camellia oil pressed from the seeds is so pure and slow to turn rancid that Japanese swordsmiths traditionally used it to coat steel blades against rust.",
      "The volcanic island of Izu Oshima south of Tokyo is covered by more than three million wild camellias.",
      "Camellia wood is so dense and fine-grained that artisans carved it into traditional combs, stamps, and woodblock printing plates.",
      "Because camellias bloom in the dead of winter while everything else is bare, a single unopened bud was prized above an open flower in tea rooms.",
      "Camellia seeds pack so much natural oil that islanders once burned them like miniature candles.",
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
      "Some giant bamboo species can grow nearly a meter in a single day, fast enough that you can almost watch a shoot climb.",
      "Botanically, bamboo isn’t a tree at all. It’s the tallest member of the grass family, related to wheat and rice.",
      "Certain bamboo species flower only once every 60 to 120 years, and when they do, every plant from the same clone blooms simultaneously worldwide, even on different continents.",
      "Thomas Edison tested over 6,000 materials for his early lightbulb filament before choosing carbonized Japanese bamboo from Kyoto, which burned for over 1,200 hours.",
      "Bamboo spends years quietly building an underground root network before shooting to full height in a single spring.",
      "A traditional matcha whisk is carved from a single piece of dried bamboo split by hand into up to 120 hair-thin curls.",
      "Bamboo releases about 35% more oxygen than an equivalent stand of hardwood trees and regenerates from its roots without replanting.",
      "The wind rustling through Kyoto’s Arashiyama bamboo grove is officially listed among Japan’s 100 Soundscapes.",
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
      "Moss has no true roots at all. It drinks mist and rainwater straight through its tiny leaves, which is why it can grow on bare rock and roof tiles.",
      "A patch of forest moss can hold up to twenty times its dry weight in water, acting like a tiny living sponge.",
      "Mosses colonized land over 400 million years ago, long before dinosaurs, trees, or flowers existed.",
      "Some mosses can dry out completely for decades and still snap back to bright green within minutes of getting wet again.",
      "During World War I, dried sphagnum moss was used as surgical wound dressing because it absorbs twice as much fluid as cotton and is naturally antiseptic.",
      "Moss doesn’t make seeds or flowers. Instead, it launches microscopic spores into the air on tiny spring-loaded stalks.",
      "Kyoto’s famous Moss Temple protects more than 120 velvety varieties of moss under a single shaded forest canopy.",
      "Japan’s national anthem mentions moss growing thick over pebbles as an image of something enduring for ages.",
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
      "Most cherry trees across Japan are genetically identical clones of a single hybrid tree created in Tokyo in the 1800s, which is why whole cities burst into bloom on the exact same week.",
      "Japan’s national weather agency and news channels broadcast a daily cherry blossom forecast moving north from Okinawa to Hokkaido like a weather front.",
      "Cherry blossom petals are edible: pickled in salt and steeped in hot water, they unfurl into a pale-pink tea traditionally served at weddings.",
      "In 1912, Tokyo gifted 3,000 cherry trees to Washington, D.C. after an earlier shipment of 2,000 trees had to be burned due to insects.",
      "Sakura trees need a cold winter chill to wake up properly. Without enough freezing hours, their flower buds refuse to open in spring.",
      "Japan’s 100-yen coin is stamped with a cluster of cherry blossoms because spring bloom marks the start of both the school year and the fiscal year.",
      "Cherry blossoms don’t produce the sweet eating cherries from the grocery store. Ornamental sakura mostly bear tiny, sour purple fruit that birds love.",
      "When fallen petals drift together on a river into pink ribbons, Japanese poets call the sight a flower raft.",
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
      "In Minoh, Osaka, people deep-fry fallen maple leaves in sweet tempura batter after aging the leaves in salt barrels for a full year to soften them.",
      "Japanese maple seeds grow in winged pairs that spin like tiny helicopters, letting the wind carry them far away from the parent tree’s shade.",
      "A maple leaf doesn’t actually turn red by losing color. The tree actively manufactures bright red pigment in autumn as sunscreen while it pulls nutrients back into its branches.",
      "Crisp autumn nights paired with bright sunny days trap extra sugar inside the leaves, creating the most intense scarlet colors.",
      "There are over 1,000 cultivated varieties of Japanese maple, with leaves ranging from neon lime and coral pink to deep purple-black.",
      "Hiroshima’s signature maple-leaf sponge cake was created in 1906 for visitors to Miyajima Island, inspired by the crimson valley behind the shrine.",
      "A single Japanese maple can hold multiple leaf colors at once: shaded inner leaves stay green while sunlit outer tips blaze scarlet.",
      "Japanese maples naturally grow as understory trees beneath taller forest giants, which is why they prefer dappled shade over harsh midday sun.",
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
      "Japanese wisteria vines always coil clockwise as they climb, while Chinese wisteria coils counter-clockwise.",
      "Botanically, wisteria is a member of the pea and bean family. After the purple flowers fade, the vines grow long velvety seed pods.",
      "When wisteria seed pods dry out in late summer, they snap open with an audible pop and fling their seeds meters away.",
      "One 150-year-old wisteria tree in Ashikaga Flower Park has grown so heavy that its 1,000-square-meter canopy has to be held up by a forest of steel beams.",
      "A single mature Japanese wisteria flower cluster can hang more than a meter long, opening gradually from the top down like a slow purple waterfall.",
      "Wisteria is famously patient: a vine grown from seed can take 7 to 15 years before it produces its very first flower.",
      "Wisteria vines are strong enough to twist and crush metal porch railings or strangle nearby trees if left unchecked.",
      "The world’s largest recorded wisteria vine, planted in California in 1894, weighs over 250 tons and stretches across more than an acre.",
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
      "Hydrangeas act like living litmus paper: acidic soil unlocks aluminum that turns their blooms blue, while alkaline soil locks it away and turns the very same plant pink.",
      "What looks like a big cluster of colorful petals on a hydrangea are actually modified leaves called sepals. The true flowers are tiny specks tucked in the center.",
      "You can even get blue and pink blooms on the exact same bush at the same time if the soil chemistry varies around its roots.",
      "White hydrangeas are the one exception: they lack the pigment needed to react with aluminum, so they stay white no matter the soil pH.",
      "Dried hydrangea leaves from a specific Japanese variety are naturally hundreds of times sweeter than sugar and are brewed into a ceremonial tea.",
      "Because hydrangea clusters slowly shift color from pale green to vivid blue or pink and finally muted antique tones, old Japanese poets nicknamed them seven transformations.",
      "Hydrangeas got their Greek name (water vessel) because their seed capsules look like tiny round jugs, and the plants drink huge amounts of water.",
      "Japanese mountain hydrangeas sparked a plant-hunting craze in 1800s Europe after Dutch traders smuggled specimens out of Nagasaki.",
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
      "Bonsai trees aren’t genetically dwarf species. They are ordinary full-sized trees kept miniature through careful root and branch pruning, and if planted in the ground they grow huge.",
      "A white pine bonsai planted in 1625 survived the Hiroshima atomic blast less than two miles from the epicenter and is still alive today in Washington, D.C.",
      "Some prized Japanese pine bonsai have been passed down through the same family for over 400 years and are worth more than a house.",
      "Even though a bonsai tree is tiny, its fruit and flowers stay normal full size, so a miniature apple bonsai grows a regular-sized apple.",
      "Bonsai growers use copper and aluminum wire wrapped around branches for months to gently train trunks into wind-swept mountain shapes.",
      "The oldest known living bonsai in Japan is a juniper estimated to be around 1,000 years old, originally collected as a wild cliff tree.",
      "Every traditional Noh theater stage in Japan has a single gnarled pine tree painted on the back wall because early performances were held outdoors in front of a real sacred pine.",
      "Pine trees keep their needles for two to five years before shedding them, which is why they stay green through heavy winter snow.",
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
      "Lavender belongs to the mint family, which is why its stems are square instead of round if you roll one between your fingers.",
      "Ancient Romans scented their bathwater with lavender so routinely that its name comes from the Latin word for washing.",
      "In medieval France, glove makers in Grasse perfumed leather with lavender oil to mask tanning smells, accidentally birthing the world’s perfume capital.",
      "True fine Provençal lavender only thrives high in the mountains above 800 meters. Most of the iconic postcard fields at lower elevations are actually a larger hybrid called lavandin.",
      "Queen Elizabeth I drank lavender tea for migraines and insisted on having fresh lavender conserve on the royal table every single day.",
      "Moths and mosquitoes hate the scent of lavender, which is why French linen cupboards have been tucked with dried sachets for centuries.",
      "Bees that forage exclusively on Provençal lavender fields produce a pale, almost white floral honey.",
      "A single square meter of blooming lavender can feed dozens of honeybees and bumblebees at once without them competing, because its tiny flowers refill with nectar all day.",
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
      "Green and black olives aren’t different species. They grow on the exact same tree, with green ones picked early and black ones left to ripen longer in the sun.",
      "You can’t eat an olive straight off the tree. Raw olives are unbearably bitter until they are cured in brine, salt, or lye.",
      "Olive trees can live for more than 2,000 years, and even a hollow, gnarled ancient trunk will keep producing fruit.",
      "The silvery underside of an olive leaf acts like a mirror, reflecting harsh Mediterranean sunlight to keep the tree cool in drought.",
      "Ancient Greeks brought olive trees to Marseille around 600 BCE, long before the Romans arrived in France.",
      "Vincent van Gogh painted 15 canvases of olive groves in a single year while recovering in Saint-Rémy-de-Provence.",
      "Traditional Marseille soap was required by a 1688 royal decree from King Louis XIV to contain at least 72% pure olive oil.",
      "If a wildfire or freeze kills an olive tree’s trunk, its deep root system can send up brand-new shoots and regrow the entire tree.",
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
      "A fig isn’t technically a fruit at all. It’s an inside-out stem packed with hundreds of tiny hidden flowers blooming in total darkness.",
      "King Louis XIV was so obsessed with figs that his royal gardener grew over 700 potted fig trees in the Versailles Orangerie to keep him supplied.",
      "Wild figs rely on a microscopic wasp no bigger than a fruit fly to pollinate them, though most modern supermarket and garden figs ripen without wasps.",
      "Many southern French fig trees produce two completely different harvests a year: one early summer crop on old wood and a sweeter autumn crop on new branches.",
      "Fig trees were among the very first plants ever domesticated by humans, with fossilized figs found in the Jordan Valley dating back over 11,000 years.",
      "Warm Mediterranean sun makes fig leaves themselves release a creamy, green-woody scent that inspired an entire genre of French perfumes.",
      "The French idiom “half fig, half grape” means having mixed feelings, reportedly dating back to merchants sneaking cheap figs into bags of pricier raisins.",
      "Fresh figs are one of the few fruits that stop ripening the moment they are picked, which is why ripe figs are so delicate to ship.",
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
      "Poppy seeds can lie dormant underground for up to 80 years and suddenly sprout the moment the soil is turned to sunlight.",
      "Wild poppy petals are packed so tightly inside the bud that when they unfold at dawn, they look crumpled like tissue paper before smoothing out in the sun.",
      "The French name coquelicot comes from the bright red comb of a rooster and even echoes the sound of its crow.",
      "In the town of Nemours south of Paris, confectioners have been making floral red poppy candies from wild petals since 1850.",
      "Poppy buds hang upside down like shy lanterns until the morning they bloom, when the stem straightens upright in just a few hours.",
      "A single wild poppy seed pod works like a miniature salt shaker, scattering up to 2,000 tiny seeds through little pores whenever the wind shakes it.",
      "Because wild poppy petals wilt almost immediately once cut, French florists rarely sell them and say they belong strictly to open fields.",
      "Claude Monet’s famous 1873 poppy field painting was created near Argenteuil, where poppies still thrive along disturbed meadow edges.",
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
      "Winemakers plant rose bushes at the end of vineyard rows as an early-warning alarm: roses catch fungal mildew days before the grapevines do.",
      "Almost every French grapevine alive today is actually grafted onto American roots, which saved European wine after a tiny root aphid wiped out vineyards in the 1860s.",
      "Grapevines actually make better fruit when they struggle. Rocky, dry slopes force roots to dig meters deep and concentrate flavor in smaller berries.",
      "In early spring, freshly pruned vines drip clear sap for days, a phenomenon French winemakers call “the tears of the vine.”",
      "A grapevine’s curly tendrils can sense touch within minutes and wrap tightly around a trellis wire like miniature springs.",
      "It takes roughly 600 to 800 grapes to make a single bottle of wine, and a healthy vine can keep producing for over 100 years.",
      "In Burgundy, tiny walled vineyard plots mapped out by medieval monks are now protected as a UNESCO World Heritage site.",
      "Each autumn after harvest, grapevine leaves turn bright gold, copper, or deep crimson depending on whether the vine grows white or red grapes.",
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
      "A single sunflower isn’t one flower. It’s 1,000 to 2,000 tiny individual flowers packed into a spiral, and each seed comes from its own miniature blossom.",
      "Sunflowers were planted around Chernobyl and Fukushima because their roots naturally pull radioactive isotopes out of contaminated soil and water.",
      "Young sunflower buds track the sun from east to west all day and swing back east overnight using an internal 24-hour circadian clock.",
      "Once a sunflower finishes opening, it stops following the sun and faces east permanently so morning warmth attracts up to five times more bees.",
      "The spirals of seeds in a sunflower’s center almost always follow Fibonacci numbers, like 34 spirals one way and 55 the other, to pack the maximum seeds with zero wasted space.",
      "The tallest sunflower ever recorded grew over 9 meters tall in Germany, taller than a two-story house.",
      "In the original French Tintin comics, the brilliantly eccentric Professor Calculus is named Professeur Tournesol (Professor Sunflower).",
      "Sunflowers were domesticated in North America over 4,000 years ago and didn’t reach France until explorers brought them across the Atlantic in the 1500s.",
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
      "It takes roughly 350 kilograms of freshly picked rose petals in Grasse to produce a single kilogram of rose essence for perfume.",
      "Roses are closely related to apples, pears, strawberries, and almonds, and their bright orange-red seed pods (rose hips) pack more vitamin C than oranges.",
      "The world’s oldest known living rose bush has been climbing the wall of a cathedral in Germany for over 1,000 years and even regrew from its roots after World War II bombing.",
      "Botanically, roses don’t actually have thorns. Those sharp hooks are prickles that grow only from the outer skin of the stem, which is why they snap off cleanly.",
      "In Grasse, France’s perfume capital, May roses are picked by hand at dawn because midday sun evaporates their most delicate scent molecules.",
      "Empress Joséphine built one of the first great rose gardens at Château de Malmaison, and ships were even granted safe passage through naval blockades to bring her rare roses.",
      "In 1998, a miniature rose was sent into orbit aboard the Space Shuttle Discovery so scientists could see if zero gravity changed its scent. It did.",
      "There is still no truly blue rose in nature because roses lack the gene to make blue pigment, so every “blue” rose is either dyed or pale lavender.",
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
      "Each fluffy yellow mimosa pom-pom isn’t made of petals at all. It’s a tiny sphere of dozens of golden stamens packed together.",
      "The mimosa covering the French Riviera isn’t native to France. British aristocrats brought it from Australia in the 1800s, and it loved the mild winter coast so much it went wild.",
      "Every winter from January to March, a 130-kilometer coastal road along the Riviera turns bright yellow and is officially called the Route du Mimosa.",
      "The brunch cocktail mimosa was invented at the Ritz Paris in 1925 and named after this flower because its bubbly golden color matched the winter blooms.",
      "Mimosa is actually a species of acacia, related to the flat-topped savanna trees that giraffes eat in Africa.",
      "Florists on the Côte d’Azur gently wake cut mimosa branches in warm, steamy rooms so all the yellow puffs open at once before shipping them north.",
      "Mimosa leaves fold subtly at night to conserve moisture, a sleep movement shared by many plants in the pea and acacia family.",
      "In France, an armful of blooming mimosa is nicknamed “the winter sun” because it bursts into bright gold during the grayest weeks of February.",
    ],
  },
  ginkgo: {
    id: "ginkgo",
    language: "JP",
    singleName: "Ginkgo",
    condensedName: "Ginkgo Branch",
    tierNames: [
      "Ginkgo",
      "Ginkgo Branch",
      "Golden Ginkgo Grove",
      "Ancient Ginkgo Avenue",
    ],
    unitNoun: "leaf",
    facts: [
      "Ginkgo is a living fossil whose fan-shaped leaves have stayed almost unchanged for over 200 million years, outlasting the dinosaurs.",
      "The iconic tree-lined Meiji Jingu Gaien avenue in Tokyo turns a glowing tunnel of gold every November when its ginkgo trees drop their leaves.",
      "A single ginkgo tree can live for more than 1,000 years, and several ancient temple ginkgos in Japan are protected as national natural monuments.",
      "The Japanese word ichou (銀杏) is also the official symbol of Tokyo, inspired by the tree’s resilience and clean symmetrical leaf.",
      "Ginkgo trees are remarkably tough against pollution, pests, and fire, which is why six hibakujumoku ginkgos survived in Hiroshima and still sprout every spring.",
      "Every autumn, a ginkgo tree often drops almost all of its golden leaves over just one or two crisp mornings, carpeting the ground overnight.",
      "Unlike most modern broad-leaved trees, ginkgo veins fork cleanly in pairs without ever forming a net, a trait shared with ancient ferns.",
      "Roasted ginkgo nuts (ginnan) are a classic autumn delicacy in Japan, served lightly salted or tucked inside warm chawanmushi.",
    ],
  },
  oak: {
    id: "oak",
    language: "FR",
    singleName: "Oak",
    condensedName: "Young Oak",
    tierNames: [
      "Oak",
      "Young Oak",
      "Oak Grove",
      "Ancient Oak Forest",
    ],
    unitNoun: "tree",
    facts: [
      "French oak forests such as Tronçais and Fontainebleau have been carefully tended since the 1600s, originally planted to build ships and fine cooperage.",
      "A single mature oak tree can produce thousands of acorns in a rich mast year while supporting hundreds of species of birds, insects, and fungi.",
      "The French proverb “Petit à petit, l’oiseau fait son nid” pairs naturally with oak trees, which grow slowly for decades before reaching their full majestic canopy.",
      "King Louis IX of France famously held open-air court beneath a great oak tree in the forest of Vincennes, making the oak a lasting symbol of wisdom.",
      "French oak barrels (fûts de chêne) are prized around the world because slow-grown French oak has tight grain that gently softens and flavors aging wine.",
      "An oak’s deep taproot reaches straight down into the earth before its branches spread wide, anchoring the tree through centuries of storms.",
      "The ancient Chêne d’Allouville in Normandy is estimated to be over 800 years old and even houses two tiny chapels inside its hollow trunk.",
      "Oak leaves stay dry and russet on young branches well into winter, a quiet botanical trait called marcescence that shelters new spring buds.",
    ],
  },
};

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

export function pluralizeUnit(noun: string, count: number): string {
  if (count === 1) return noun;
  if (noun === "leaf") return "leaves";
  if (noun.endsWith("ch") || noun.endsWith("sh") || noun.endsWith("s")) {
    return `${noun}es`;
  }
  return `${noun}s`;
}

/** Finishing a graded Short Read or chapter awards +30 pts (1×/week). */
export const SHORT_READ_EFFORT_POINTS = 30;
/** Watching a Desk Watch video awards +30 pts (1×/week). */
export const WATCH_VIDEO_EFFORT_POINTS = 30;
/** Completing a Desk Voice Chat awards +35 pts (1×/week). */
export const VOICE_CHAT_EFFORT_POINTS = 35;
/** Completing a Desk Essay awards +40 pts. */
export const ESSAY_EFFORT_POINTS = 40;

export function getExerciseEffortPoints(
  type: ExerciseType | "essay" | "short_read" | "watch_video" | "voice_chat"
): number {
  if (type === "essay") return ESSAY_EFFORT_POINTS;
  if (type === "short_read") return SHORT_READ_EFFORT_POINTS;
  if (type === "watch_video") return WATCH_VIDEO_EFFORT_POINTS;
  if (type === "voice_chat") return VOICE_CHAT_EFFORT_POINTS;
  if (type === "kanji" || type === "transform" || type === "produce") {
    return SENTENCE_CARD_EFFORT_POINTS; // heavy production: kanji writing and full-sentence writing (3 pts)
  }
  if (type === "cloze" || type === "speak") {
    return PRODUCTION_CARD_EFFORT_POINTS; // short active production (2 pts)
  }
  return RECALL_CARD_EFFORT_POINTS; // quick recall: vocab, kanji_read, nuance, reading, listen (1 pt)
}

/**
 * Compute how much a study card in `language` waters its matching plant when studying
 * both JP and FR proportionally to their card counts:
 * - e.g. if JP has 85% of cards and FR has 15%, JP gets ~1.18x and FR gets ~6.67x,
 *   so balanced study in All mode waters both plants at a comparable pace.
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
}

/**
 * Apply study effort points and water the matching language's active plant.
 * - Card reviews award 1 pt (recall) or 2 pts (production) with no daily cap.
 * - Desk bonuses award +15 pts (Short Read / Watch, up to 2×/week), +25 pts (Voice Chat, up to 2×/week),
 *   and +40 pts (Essay).
 * - Each plant stage requires PLANT_STAGE_EFFORT (250 pts; 6 stages = 1,500 pts to Full Bloom).
 * - Missing days never wilts or resets a plant's stage or accumulated effort.
 */
const GOLDEN_RATIO_CONJUGATE = 0.6180339887498949;

/**
 * Deterministically convert a fractional plant watering delta (e.g. 1 * 1.29) into
 * an integer without downward-rounding bias, using a golden-ratio low-discrepancy
 * sequence seeded on the independent daily effort counter so long-run totals stay
 * within ~1 pt of exact fractional effort while keeping DB columns pure integers.
 */
function roundWateringDelta(rawDelta: number, stepSeed: number): number {
  if (!Number.isFinite(rawDelta) || rawDelta <= 0) return 0;
  const whole = Math.floor(rawDelta);
  const frac = rawDelta - whole;
  if (frac <= 1e-9) return whole;
  const threshold = ((Math.abs(Math.floor(stepSeed)) + 1) * GOLDEN_RATIO_CONJUGATE) % 1;
  return threshold < frac ? whole + 1 : whole;
}

export function applyStudyEffort(
  currentDaily: DailyEffortState,
  currentActive: GardenActiveState,
  exerciseType: ExerciseType | "essay" | "short_read" | "watch_video" | "voice_chat",
  now: Date = new Date(),
  options?: {
    language?: Language;
    plantWateringMultiplier?: number;
    effortMultiplier?: number;
  }
): EffortUpdateResult {
  const today = resolveEffectiveStudyDate(currentDaily, now);
  const daily: DailyEffortState =
    currentDaily.studyDate === today
      ? { ...currentDaily }
      : { studyDate: today, effortPoints: 0, dailyStageAwarded: false };
  const prevDailyEffortPoints = daily.effortPoints;

  const effortBoost =
    options?.effortMultiplier && options.effortMultiplier > 0
      ? options.effortMultiplier
      : 1;
  const delta = Math.round(getExerciseEffortPoints(exerciseType) * effortBoost);
  const isDeskBonus =
    exerciseType === "short_read" ||
    exerciseType === "watch_video" ||
    exerciseType === "voice_chat" ||
    exerciseType === "essay";

  if (!isDeskBonus) {
    daily.effortPoints = daily.effortPoints + delta;
  }

  const multiplier =
    !isDeskBonus &&
    options?.plantWateringMultiplier &&
    options.plantWateringMultiplier > 0
      ? options.plantWateringMultiplier
      : 1;
  const plantDelta = isDeskBonus
    ? delta
    : roundWateringDelta(delta * multiplier, prevDailyEffortPoints);

  const nextActive: GardenActiveState = { ...currentActive };
  const primaryLang = BOTANICAL_SPECIES[nextActive.speciesId].language;
  const targetLang = options?.language ?? primaryLang;

  if (plantDelta > 0) {
    if (targetLang === primaryLang) {
      let stage = nextActive.stage;
      let effort = (nextActive.effortInStage ?? 0) + plantDelta;
      while (stage < MAX_PLANT_STAGE && effort >= PLANT_STAGE_EFFORT) {
        effort -= PLANT_STAGE_EFFORT;
        stage = clampPlantStage(stage + 1);
        if (stage === MAX_PLANT_STAGE) {
          effort = 0;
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
      let stage = nextActive.secondaryStage ?? nextActive.stage;
      let effort = (nextActive.secondaryEffortInStage ?? 0) + plantDelta;
      while (stage < MAX_PLANT_STAGE && effort >= PLANT_STAGE_EFFORT) {
        effort -= PLANT_STAGE_EFFORT;
        stage = clampPlantStage(stage + 1);
        if (stage === MAX_PLANT_STAGE) {
          effort = 0;
        }
      }
      nextActive.secondaryStage = stage;
      nextActive.secondaryEffortInStage = stage >= MAX_PLANT_STAGE ? 0 : effort;
    }
  }

  return {
    dailyEffort: daily,
    gardenActive: nextActive,
  };
}

function rescalePlantToV2(
  stage: PlantStage,
  effortInStage?: number
): { stage: PlantStage; effortInStage: number } {
  if (stage >= MAX_PLANT_STAGE) {
    return { stage: MAX_PLANT_STAGE, effortInStage: 0 };
  }
  const legacyPts =
    Math.max(0, stage) * LEGACY_PLANT_STAGE_EFFORT + Math.max(0, effortInStage ?? 0);
  const newPts = Math.round(legacyPts / LEGACY_EFFORT_DIVISOR);
  const nextStage = clampPlantStage(Math.floor(newPts / V4_PLANT_STAGE_EFFORT));
  const nextEffort = nextStage >= MAX_PLANT_STAGE ? 0 : newPts % V4_PLANT_STAGE_EFFORT;
  return { stage: nextStage, effortInStage: nextEffort };
}

function rescalePlantV4ToV5(
  stage: PlantStage,
  effortInStage?: number
): { stage: PlantStage; effortInStage: number } {
  if (stage >= MAX_PLANT_STAGE) {
    return { stage: MAX_PLANT_STAGE, effortInStage: 0 };
  }
  const totalPts =
    Math.max(0, stage) * V4_PLANT_STAGE_EFFORT + Math.max(0, effortInStage ?? 0);
  const nextStage = clampPlantStage(Math.floor(totalPts / PLANT_STAGE_EFFORT));
  const nextEffort = nextStage >= MAX_PLANT_STAGE ? 0 : totalPts % PLANT_STAGE_EFFORT;
  return { stage: nextStage, effortInStage: nextEffort };
}

export type GardenWaitingQueue = Partial<
  Record<Language, Array<{ speciesId: BotanicalSpeciesId; plantedAt?: string }>>
>;

export function sanitizeGardenWaitingQueue(raw: unknown): GardenWaitingQueue | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const out: GardenWaitingQueue = {};
  for (const lang of ["JP", "FR"] as const) {
    const arr = obj[lang];
    if (!Array.isArray(arr) || arr.length === 0) continue;
    const valid: Array<{ speciesId: BotanicalSpeciesId; plantedAt?: string }> = [];
    for (const entry of arr) {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
      const e = entry as { speciesId?: unknown; plantedAt?: unknown };
      if (
        typeof e.speciesId === "string" &&
        isBotanicalSpeciesId(e.speciesId) &&
        BOTANICAL_SPECIES[e.speciesId].language === lang
      ) {
        const plantedAt =
          typeof e.plantedAt === "string" &&
          e.plantedAt.trim() &&
          Number.isFinite(Date.parse(e.plantedAt.trim()))
            ? e.plantedAt.trim()
            : undefined;
        valid.push({
          speciesId: e.speciesId,
          ...(plantedAt ? { plantedAt } : {}),
        });
      }
    }
    if (valid.length > 0) {
      out[lang] = valid;
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

export interface DailyPlantGrowthRecord {
  date: string;
  growths: Partial<Record<Language, { fromStage: number; toStage: number }>>;
  seen?: Partial<Record<Language, { speciesId: BotanicalSpeciesId; toStage: number }>>;
}

export function sanitizeDailyPlantGrowth(raw: unknown): DailyPlantGrowthRecord | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const date =
    typeof obj.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(obj.date.trim())
      ? obj.date.trim()
      : "";
  if (!date) return undefined;

  const growths: DailyPlantGrowthRecord["growths"] = {};
  if (obj.growths && typeof obj.growths === "object" && !Array.isArray(obj.growths)) {
    const rawGrowths = obj.growths as Record<string, unknown>;
    for (const lang of ["JP", "FR"] as const) {
      const entry = rawGrowths[lang];
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
      const e = entry as { fromStage?: unknown; toStage?: unknown };
      if (
        typeof e.fromStage === "number" &&
        Number.isFinite(e.fromStage) &&
        typeof e.toStage === "number" &&
        Number.isFinite(e.toStage)
      ) {
        const fromStage = clampPlantStage(e.fromStage);
        const toStage = clampPlantStage(e.toStage);
        if (toStage > fromStage) {
          growths[lang] = { fromStage, toStage };
        }
      }
    }
  }

  const seen: NonNullable<DailyPlantGrowthRecord["seen"]> = {};
  if (obj.seen && typeof obj.seen === "object" && !Array.isArray(obj.seen)) {
    const rawSeen = obj.seen as Record<string, unknown>;
    for (const lang of ["JP", "FR"] as const) {
      const entry = rawSeen[lang];
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
      const e = entry as { speciesId?: unknown; toStage?: unknown };
      if (
        typeof e.speciesId === "string" &&
        isBotanicalSpeciesId(e.speciesId) &&
        BOTANICAL_SPECIES[e.speciesId].language === lang &&
        typeof e.toStage === "number" &&
        Number.isFinite(e.toStage)
      ) {
        seen[lang] = {
          speciesId: e.speciesId,
          toStage: clampPlantStage(e.toStage),
        };
      }
    }
  }

  const hasGrowths = Object.keys(growths).length > 0;
  const hasSeen = Object.keys(seen).length > 0;
  if (!hasGrowths && !hasSeen) return undefined;
  return {
    date,
    growths,
    ...(hasSeen ? { seen } : {}),
  };
}

/**
 * Merge two daily plant growth records across devices:
 * - Newer ISO study date wins.
 * - On the same date, union JP/FR growths (keeping min fromStage and max toStage)
 *   and union seen modal stages (keeping max toStage for the same species).
 */
export function mergeDailyPlantGrowthRecords(
  a: DailyPlantGrowthRecord | undefined,
  b: DailyPlantGrowthRecord | undefined,
  preferredSpeciesByLang?: Partial<Record<Language, BotanicalSpeciesId>>
): DailyPlantGrowthRecord | undefined {
  const cleanA = sanitizeDailyPlantGrowth(a);
  const cleanB = sanitizeDailyPlantGrowth(b);
  if (!cleanA) return cleanB;
  if (!cleanB) return cleanA;
  if (cleanA.date > cleanB.date) return cleanA;
  if (cleanB.date > cleanA.date) return cleanB;

  const growths: DailyPlantGrowthRecord["growths"] = {};
  for (const lang of ["JP", "FR"] as const) {
    const ga = cleanA.growths[lang];
    const gb = cleanB.growths[lang];
    if (ga && gb) {
      growths[lang] = {
        fromStage: Math.min(ga.fromStage, gb.fromStage),
        toStage: Math.max(ga.toStage, gb.toStage),
      };
    } else if (ga) {
      growths[lang] = ga;
    } else if (gb) {
      growths[lang] = gb;
    }
  }

  const seen: NonNullable<DailyPlantGrowthRecord["seen"]> = {};
  for (const lang of ["JP", "FR"] as const) {
    const sa = cleanA.seen?.[lang];
    const sb = cleanB.seen?.[lang];
    if (sa && sb) {
      if (sa.speciesId === sb.speciesId) {
        seen[lang] = { speciesId: sa.speciesId, toStage: Math.max(sa.toStage, sb.toStage) };
      } else {
        const preferred = preferredSpeciesByLang?.[lang];
        if (preferred && sa.speciesId === preferred) {
          seen[lang] = sa;
        } else if (preferred && sb.speciesId === preferred) {
          seen[lang] = sb;
        } else {
          seen[lang] = sb;
        }
      }
    } else if (sa) {
      seen[lang] = sa;
    } else if (sb) {
      seen[lang] = sb;
    }
  }

  const hasSeen = Object.keys(seen).length > 0;
  return {
    date: cleanA.date,
    growths,
    ...(hasSeen ? { seen } : {}),
  };
}

export function isDailyStudyBloom(bloom: GardenBloomEvent): boolean {
  if (MILESTONE_ONLY_SPECIES.has(bloom.speciesId)) return false;
  const r = (bloom.reason ?? "").trim();
  if (/^(?:Graduated|Mastered|Weekly|Essay Milestone|Chat Milestone)/i.test(r)) {
    return false;
  }
  return true;
}

/**
 * One-time migration from v1 garden effort scale (5/10 card pts, 600 pts/stage)
 * to v2/v4 (1/2 card pts, 250 pts/stage, 1,500 pts/bloom):
 * - v1/v2 -> v3: rescales active plants (primary + companion) and current daily effort points.
 * - v3 -> v4: rescales past daily-study blooms per language (720 new pts each) without deleting
 *   any plant — oldest blooms that reach 1,500 pts stay Full Bloom, the next oldest becomes the
 *   active growing plant on the Potting Bench with leftover points, and any remaining plants
 *   (including the prior active plant if bumped) wait on the Potting Bench until it's their turn.
 */
export function migrateGardenScaleToV2(input: {
  gardenActive: GardenActiveState;
  dailyEffort: DailyEffortState;
  gardenBlooms?: GardenBloomEvent[];
  gardenWaitingQueue?: GardenWaitingQueue;
  gardenScaleVersion?: number;
}): {
  migrated: boolean;
  gardenActive: GardenActiveState;
  dailyEffort: DailyEffortState;
  gardenBlooms?: GardenBloomEvent[];
  gardenWaitingQueue?: GardenWaitingQueue;
  removedBloomIds: string[];
  gardenScaleVersion: number;
} {
  const currentVersion = input.gardenScaleVersion ?? 1;
  if (currentVersion >= GARDEN_SCALE_VERSION) {
    return {
      migrated: false,
      gardenActive: input.gardenActive,
      dailyEffort: input.dailyEffort,
      ...(input.gardenBlooms !== undefined ? { gardenBlooms: input.gardenBlooms } : {}),
      ...(input.gardenWaitingQueue !== undefined
        ? { gardenWaitingQueue: input.gardenWaitingQueue }
        : {}),
      removedBloomIds: [],
      gardenScaleVersion: currentVersion,
    };
  }

  let nextActive: GardenActiveState = { ...input.gardenActive };
  let nextDaily: DailyEffortState = { ...input.dailyEffort };

  // Step 1 (v1/v2 -> v3): rescale active plants and daily effort from 600/stage (5/10 pts) to 250/stage (1/2 pts)
  if (currentVersion < 3) {
    const primary = rescalePlantToV2(nextActive.stage, nextActive.effortInStage);
    nextActive = {
      ...nextActive,
      stage: primary.stage,
      effortInStage: primary.effortInStage,
    };

    if (
      nextActive.secondarySpeciesId !== undefined ||
      nextActive.secondaryStage !== undefined ||
      nextActive.secondaryEffortInStage !== undefined
    ) {
      const secondary = rescalePlantToV2(
        nextActive.secondaryStage ?? input.gardenActive.stage,
        nextActive.secondaryEffortInStage
      );
      nextActive.secondaryStage = secondary.stage;
      nextActive.secondaryEffortInStage = secondary.effortInStage;
    }

    nextDaily = {
      ...nextDaily,
      effortPoints: Math.round(Math.max(0, nextDaily.effortPoints) / LEGACY_EFFORT_DIVISOR),
    };
  }

  // Step 2 (v3 -> v4): rescale past daily-study blooms into Full Bloom + Potting Bench waiting queue
  let nextBlooms = input.gardenBlooms;
  const nextQueue: GardenWaitingQueue = {
    ...(input.gardenWaitingQueue?.JP ? { JP: [...input.gardenWaitingQueue.JP] } : {}),
    ...(input.gardenWaitingQueue?.FR ? { FR: [...input.gardenWaitingQueue.FR] } : {}),
  };
  const removedBloomIds: string[] = [];

  if (currentVersion < 4 && Array.isArray(input.gardenBlooms) && input.gardenBlooms.length > 0) {
    const primaryLang = BOTANICAL_SPECIES[nextActive.speciesId].language;
    const preStep2PrimaryStage = nextActive.stage;
    if (nextActive.secondarySpeciesId !== undefined && nextActive.secondaryStage === undefined) {
      nextActive = {
        ...nextActive,
        secondaryStage: preStep2PrimaryStage,
      };
    }
    const removedIdSet = new Set<string>();

    for (const lang of ["JP", "FR"] as const) {
      const dailyBlooms = input.gardenBlooms
        .filter((b) => b.language === lang && isDailyStudyBloom(b))
        .sort((a, b) => a.bloomedAt.localeCompare(b.bloomedAt)); // oldest first

      if (dailyBlooms.length === 0) continue;

      const isPrimary = lang === primaryLang;
      const hasActiveForLang =
        isPrimary ||
        (nextActive.secondarySpeciesId !== undefined &&
          BOTANICAL_SPECIES[nextActive.secondarySpeciesId].language === lang);

      const curStage = isPrimary
        ? nextActive.stage
        : hasActiveForLang
          ? (nextActive.secondaryStage ?? preStep2PrimaryStage)
          : 0;
      const curEffort = isPrimary
        ? (nextActive.effortInStage ?? 0)
        : hasActiveForLang
          ? (nextActive.secondaryEffortInStage ?? 0)
          : 0;
      const curSpecies = isPrimary
        ? nextActive.speciesId
        : hasActiveForLang
          ? nextActive.secondarySpeciesId!
          : DEFAULT_ACTIVE_SPECIES_BY_LANG[lang];
      const curPlantedAt = isPrimary
        ? nextActive.plantedAt
        : hasActiveForLang
          ? nextActive.secondaryPlantedAt
          : undefined;

      const v4FullBloomEffort = MAX_PLANT_STAGE * V4_PLANT_STAGE_EFFORT;
      const activePts = curStage * V4_PLANT_STAGE_EFFORT + curEffort;
      const totalPts = dailyBlooms.length * LEGACY_BLOOM_NEW_POINTS + activePts;
      const keepCount = Math.min(dailyBlooms.length, Math.floor(totalPts / v4FullBloomEffort));
      const unbloomed = dailyBlooms.slice(keepCount);

      for (const b of unbloomed) {
        removedIdSet.add(b.id);
        removedBloomIds.push(b.id);
      }

      const benchLineup: Array<{ speciesId: BotanicalSpeciesId; plantedAt?: string }> = [
        ...unbloomed.map((b) => ({
          speciesId: b.speciesId,
          plantedAt: b.plantedAt ?? b.bloomedAt,
        })),
        ...(hasActiveForLang
          ? [{ speciesId: curSpecies, ...(curPlantedAt ? { plantedAt: curPlantedAt } : {}) }]
          : []),
        ...(nextQueue[lang] ?? []),
      ];

      if (benchLineup.length === 0) continue;

      const [growingFirst, ...waitingRest] = benchLineup;
      const remPts = Math.max(0, totalPts - keepCount * v4FullBloomEffort);
      const nextStage = clampPlantStage(Math.floor(remPts / V4_PLANT_STAGE_EFFORT));
      const nextEffort = nextStage >= MAX_PLANT_STAGE ? 0 : remPts % V4_PLANT_STAGE_EFFORT;

      if (isPrimary) {
        nextActive = {
          ...nextActive,
          speciesId: growingFirst.speciesId,
          language: lang,
          stage: nextStage,
          effortInStage: nextEffort,
          ...(growingFirst.plantedAt ? { plantedAt: growingFirst.plantedAt } : {}),
        };
      } else {
        nextActive = {
          ...nextActive,
          secondarySpeciesId: growingFirst.speciesId,
          secondaryStage: nextStage,
          secondaryEffortInStage: nextEffort,
          ...(growingFirst.plantedAt ? { secondaryPlantedAt: growingFirst.plantedAt } : {}),
        };
      }

      if (waitingRest.length > 0) {
        nextQueue[lang] = waitingRest;
      } else {
        delete nextQueue[lang];
      }
    }

    if (removedIdSet.size > 0) {
      nextBlooms = input.gardenBlooms.filter((b) => !removedIdSet.has(b.id));
    }
  }

  // Step 3 (v4 -> v5): rescale active plants from 250 pts/stage to 120 pts/stage
  if (currentVersion < 5) {
    const preStep3PrimaryStage = nextActive.stage;
    const primary = rescalePlantV4ToV5(nextActive.stage, nextActive.effortInStage);
    nextActive = {
      ...nextActive,
      stage: primary.stage,
      effortInStage: primary.effortInStage,
    };

    if (
      nextActive.secondarySpeciesId !== undefined ||
      nextActive.secondaryStage !== undefined ||
      nextActive.secondaryEffortInStage !== undefined
    ) {
      const secondary = rescalePlantV4ToV5(
        nextActive.secondaryStage ?? preStep3PrimaryStage,
        nextActive.secondaryEffortInStage
      );
      nextActive.secondaryStage = secondary.stage;
      nextActive.secondaryEffortInStage = secondary.effortInStage;
    }
  }

  const finalQueue = Object.keys(nextQueue).length > 0 ? nextQueue : undefined;

  return {
    migrated: true,
    gardenActive: nextActive,
    dailyEffort: nextDaily,
    ...(nextBlooms !== undefined ? { gardenBlooms: nextBlooms } : {}),
    ...(finalQueue !== undefined ? { gardenWaitingQueue: finalQueue } : {}),
    removedBloomIds,
    gardenScaleVersion: GARDEN_SCALE_VERSION,
  };
}

export const MILESTONE_ONLY_SPECIES: ReadonlySet<BotanicalSpeciesId> = new Set<BotanicalSpeciesId>([
  "bamboo",
  "ginkgo",
  "moss",
  "olive",
  "oak",
  "grapevine",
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

function createSeededRng(seedKey: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedKey.length; i++) {
    h ^= seedKey.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  let state = h || 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministically pick 2 distinct language-matched next-seed choices for a specific
 * blooming plant instance. Keyed on the plant's language, speciesId, and normalized
 * plantedAt timestamp (with bloom count fallback for legacy plants without plantedAt) so
 * refreshes, auto-updates, snoozes, and cross-device syncs always present the exact same
 * two options until a new seed is planted.
 */
export function pickStableSeedsForBloom(
  lang: Language,
  plant: { speciesId: BotanicalSpeciesId; plantedAt?: string } | null | undefined,
  fallbackBloomCount = 0
): [BotanicalSpeciesId, BotanicalSpeciesId] {
  const rawPlantedAt = plant?.plantedAt?.trim();
  let instanceKey: string;
  if (rawPlantedAt) {
    const parsedMs = Date.parse(rawPlantedAt);
    instanceKey = Number.isFinite(parsedMs) ? String(parsedMs) : rawPlantedAt;
  } else {
    instanceKey = `b${Math.max(0, Math.floor(fallbackBloomCount))}`;
  }
  const seedKey = `${lang}:${plant?.speciesId ?? "none"}:${instanceKey}`;
  return pickLanguageMatchedSeeds(lang, plant?.speciesId, createSeededRng(seedKey));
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
  plantedAt?: string;
}

/**
 * Compute inclusive calendar days between `plantedAtIso` and `endAtIso` (minimum 1 day).
 */
export function computePlantGrowDays(
  plantedAtIso: string,
  endAtIso: string,
  timeZone?: string
): number {
  const startDate = new Date(plantedAtIso);
  const endDate = new Date(endAtIso);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return 1;
  }
  const startIso = todayIsoDate(startDate, timeZone);
  const endIso = todayIsoDate(endDate, timeZone);
  const startMs = isoDateStartMs(startIso, timeZone);
  const endMs = isoDateStartMs(endIso, timeZone);
  const diffDays = Math.round((endMs - startMs) / (24 * 60 * 60 * 1000));
  return Math.max(1, diffDays + 1);
}

function formatGardenShortDate(
  iso: string,
  locale: "en" | "pt",
  includeYear = false
): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(locale === "pt" ? "pt-BR" : "en-US", {
    month: "short",
    day: "numeric",
    ...(includeYear ? { year: "numeric" } : {}),
  });
}

/**
 * Format a completed plant's grow window consistently using full day/days (dia/dias),
 * e.g. "Nov 28 – Dec 9 (12 days)" or "28 de nov. – 9 de dez. (12 dias)".
 */
export function formatGrowWindow(
  plantedAtIso: string,
  bloomedAtIso: string,
  locale: "en" | "pt"
): string {
  const days = computePlantGrowDays(plantedAtIso, bloomedAtIso);
  const dayLabel =
    locale === "pt"
      ? `${days} ${days === 1 ? "dia" : "dias"}`
      : `${days} ${days === 1 ? "day" : "days"}`;
  const startDate = new Date(plantedAtIso);
  const endDate = new Date(bloomedAtIso);
  const includeYear =
    !Number.isNaN(startDate.getTime()) &&
    !Number.isNaN(endDate.getTime()) &&
    startDate.getFullYear() !== endDate.getFullYear();
  const startStr = formatGardenShortDate(plantedAtIso, locale, includeYear);
  const endStr = formatGardenShortDate(bloomedAtIso, locale, includeYear);
  if (startStr === endStr) {
    return `${endStr} (${dayLabel})`;
  }
  return `${startStr} – ${endStr} (${dayLabel})`;
}

/**
 * Format an active growing plant's planted date and elapsed day count for the Potting bench,
 * e.g. "Planted Dec 9, Day 2" or "Plantada em 9 de dez., Dia 2".
 */
export function formatPlantedSince(
  plantedAtIso: string,
  now: Date,
  locale: "en" | "pt"
): string {
  const dayNum = computePlantGrowDays(plantedAtIso, now.toISOString());
  const dateStr = formatGardenShortDate(plantedAtIso, locale);
  return locale === "pt"
    ? `Plantada em ${dateStr}, Dia ${dayNum}`
    : `Planted ${dateStr}, Day ${dayNum}`;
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
        ...(gardenActive.plantedAt ? { plantedAt: gardenActive.plantedAt } : {}),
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
      ...(gardenActive.secondaryPlantedAt
        ? { plantedAt: gardenActive.secondaryPlantedAt }
        : {}),
    };
  });
}

/**
 * True when an active stage-0 seed was planted (or promoted from the Potting Bench
 * after a same-day daily-study bloom) during the given effective study date.
 */
export function isSeedPlantedOnStudyDate(params: {
  plant: Pick<ActiveGardenPlant, "language" | "stage" | "plantedAt">;
  studyDate: string;
  now?: Date;
  gardenBlooms?: readonly Pick<GardenBloomEvent, "language" | "reason" | "bloomedAt">[];
  timeZone?: string;
}): boolean {
  const { plant, studyDate, now = new Date(), gardenBlooms, timeZone } = params;
  if (plant.stage !== 0 || !studyDate) return false;

  const isEarlyTomorrowWindow =
    getLocalHour(now, timeZone) >= EARLY_TOMORROW_START_HOUR &&
    tomorrowIsoDate(now, timeZone) === studyDate;
  const earlyTomorrowCalendarDate = isEarlyTomorrowWindow
    ? todayIsoDate(now, timeZone)
    : null;
  const isMidnightOpenedWindow =
    getLocalHour(now, timeZone) < DAY_GRACE_CUTOFF_HOUR_BRT &&
    todayIsoDate(now, timeZone) === studyDate;

  const matchesStudyDate = (iso?: string): boolean => {
    if (!iso) return false;
    const ms = Date.parse(iso);
    if (!Number.isFinite(ms)) return false;
    const d = new Date(ms);
    if (studyDateForTimestamp(d, timeZone) === studyDate) return true;
    if (
      earlyTomorrowCalendarDate !== null &&
      todayIsoDate(d, timeZone) === earlyTomorrowCalendarDate &&
      getLocalHour(d, timeZone) >= EARLY_TOMORROW_START_HOUR
    ) {
      return true;
    }
    if (
      isMidnightOpenedWindow &&
      todayIsoDate(d, timeZone) === studyDate &&
      getLocalHour(d, timeZone) < DAY_GRACE_CUTOFF_HOUR_BRT
    ) {
      return true;
    }
    return false;
  };

  if (matchesStudyDate(plant.plantedAt)) return true;

  if (gardenBlooms && gardenBlooms.length > 0) {
    return gardenBlooms.some(
      (b) =>
        b.language === plant.language &&
        b.reason === "Bloomed from daily study" &&
        matchesStudyDate(b.bloomedAt)
    );
  }

  return false;
}

export const WEEKLY_READ_GOAL = 1;
export const WEEKLY_WATCH_GOAL = 1;
export const WEEKLY_CHAT_GOAL = 1;
export const MIN_COMPLETED_CHAT_TURNS = 4;
export const ESSAY_BLOOM_MIN_SCORE = 80;
export const ESSAY_BLOOM_GOAL = 3;
export const CHAT_BLOOM_GOAL = 15;

export function countChatUserTurns(transcript: string): number {
  if (!transcript) return 0;
  return transcript
    .split(/\r?\n/)
    .filter((line) => line.startsWith("You: ") || line.startsWith("Você: ")).length;
}

export const SPEAK_PROMPT_PREFIX = "[Speak] ";

export function isCompletedChatEntry(entry: {
  prompt: string;
  essayText: string;
}): boolean {
  if (entry.prompt.startsWith(SPEAK_PROMPT_PREFIX)) {
    return entry.essayText.trim().length > 0;
  }
  return (
    entry.prompt.startsWith("[Chat] ") &&
    countChatUserTurns(entry.essayText) >= MIN_COMPLETED_CHAT_TURNS
  );
}

export function isEssayEntry(entry: { prompt: string }): boolean {
  return (
    !entry.prompt.startsWith("[Chat] ") &&
    !entry.prompt.startsWith(SPEAK_PROMPT_PREFIX)
  );
}

/**
 * Returns the opposite language of the most recent completed essay or chat so
 * Both-languages learners automatically alternate JP <-> FR without tracking it manually.
 * Defaults to "JP" when no matching history exists yet.
 */
export function getNextAlternatingLanguage(
  compositions: Array<{
    language: Language;
    prompt: string;
    essayText: string;
    createdAt: string;
  }>,
  kind: "essay" | "chat"
): Language {
  let latestTs = -Infinity;
  let latestLang: Language | null = null;
  for (const entry of compositions) {
    const matches =
      kind === "essay" ? isEssayEntry(entry) : isCompletedChatEntry(entry);
    if (!matches) continue;
    const ts = Date.parse(entry.createdAt);
    const sortKey = Number.isFinite(ts) ? ts : 0;
    if (sortKey >= latestTs) {
      latestTs = sortKey;
      latestLang = entry.language;
    }
  }
  if (latestLang === "JP") return "FR";
  if (latestLang === "FR") return "JP";
  return "JP";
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

export function countWeeklyCalendarActivities(
  studyCalendar:
    | Record<string, { activities?: Array<{ kind: "read" | "watch"; id?: string }> }>
    | undefined,
  todayIso: string
): { reads: number; watches: number } {
  if (!studyCalendar) return { reads: 0, watches: 0 };
  const weekStartIso = startOfIsoWeekIsoDate(todayIso);
  let reads = 0;
  let watches = 0;
  // The same story or video re-marked on a later day of the week counts once.
  const seenIds = new Set<string>();
  for (const [dateKey, day] of Object.entries(studyCalendar)) {
    if (dateKey < weekStartIso || dateKey > todayIso) continue;
    for (const act of day.activities ?? []) {
      if (act.id) {
        const key = `${act.kind}:${act.id}`;
        if (seenIds.has(key)) continue;
        seenIds.add(key);
      }
      if (act.kind === "read") reads += 1;
      else if (act.kind === "watch") watches += 1;
    }
  }
  return { reads, watches };
}

export function countWeeklyCompletedChats(
  compositions: Array<{ prompt: string; essayText: string; createdAt: string }>,
  todayIso: string
): number {
  const weekStartIso = startOfIsoWeekIsoDate(todayIso);
  let count = 0;
  for (const comp of compositions) {
    if (!isCompletedChatEntry(comp)) continue;
    const ts = new Date(comp.createdAt);
    if (Number.isNaN(ts.getTime())) continue;
    const compDate = studyDateForTimestamp(ts);
    if (compDate >= weekStartIso && compDate <= todayIso) {
      count += 1;
    }
  }
  return count;
}

export function countWeeklyEssays(
  compositions: Array<{ prompt: string; essayText: string; createdAt: string }>,
  todayIso: string
): number {
  const weekStartIso = startOfIsoWeekIsoDate(todayIso);
  let count = 0;
  for (const comp of compositions) {
    if (!isEssayEntry(comp)) continue;
    const ts = new Date(comp.createdAt);
    if (Number.isNaN(ts.getTime())) continue;
    const compDate = studyDateForTimestamp(ts);
    if (compDate >= weekStartIso && compDate <= todayIso) {
      count += 1;
    }
  }
  return count;
}

/**
 * Returns true when at least one weekly Garden Desk action (2 reads, 2 watches,
 * 2 voice chats, or 1 essay) is still open for the current ISO week.
 */
export function hasPendingWeeklyDeskActions(params: {
  studyCalendar: Record<string, { activities?: Array<{ kind: "read" | "watch" }> }> | undefined;
  compositions: Array<{ prompt: string; essayText: string; createdAt: string }>;
  todayIso: string;
}): boolean {
  const { reads, watches } = countWeeklyCalendarActivities(
    params.studyCalendar,
    params.todayIso
  );
  if (reads < WEEKLY_READ_GOAL || watches < WEEKLY_WATCH_GOAL) return true;

  const chats = countWeeklyCompletedChats(params.compositions, params.todayIso);
  if (chats < WEEKLY_CHAT_GOAL) return true;

  return countWeeklyEssays(params.compositions, params.todayIso) === 0;
}

export function getMilestoneSpecies(
  language: Language,
  kind: "lesson" | "backlog" | "essay" | "chat"
): BotanicalSpeciesId {
  if (language === "JP") {
    if (kind === "lesson") return "bamboo";
    if (kind === "backlog") return "ginkgo";
    if (kind === "chat") return "hydrangea";
    return "moss";
  }
  if (kind === "lesson") return "olive";
  if (kind === "backlog") return "oak";
  if (kind === "chat") return "mimosa";
  return "grapevine";
}

/**
 * Determine whether saving a new Essay earns a rare cumulative per-language
 * Greenhouse milestone bloom (no Monday reset):
 * - Essays: every 3 essays in that language scoring >= 80 -> Moss Bowl (JP) / Grapevine (FR).
 * - Chats now award weekly active-plant growth (+150 pts, up to 2/week) instead of a special bloom.
 */
export function shouldAwardCompositionMilestoneBloom(params: {
  newComp: {
    language: Language;
    prompt: string;
    essayText: string;
    accuracyScore?: number;
    grading?: { accuracyScore?: number };
  };
  priorCompositions: Array<{
    language: Language;
    prompt: string;
    essayText: string;
    accuracyScore?: number;
    grading?: { accuracyScore?: number };
  }>;
}): { speciesId: BotanicalSpeciesId; reason: string } | null {
  const { newComp, priorCompositions } = params;
  const lang = newComp.language;
  const getEssayScore = (c: { accuracyScore?: number; grading?: { accuracyScore?: number } }) =>
    c.accuracyScore ?? c.grading?.accuracyScore ?? 0;

  if (!isEssayEntry(newComp)) {
    return null;
  }

  const score = getEssayScore(newComp);
  if (score < ESSAY_BLOOM_MIN_SCORE) return null;
  const priorQualifyingEssays = priorCompositions.filter(
    (c) =>
      c.language === lang &&
      isEssayEntry(c) &&
      getEssayScore(c) >= ESSAY_BLOOM_MIN_SCORE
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

export interface GardenModalVisibility {
  isGardenVisible: boolean;
  isOrchardVisible: boolean;
  isWeeklyBoostVisible: boolean;
  shouldDismissStaleWeeklyBoost: boolean;
}

/**
 * Coordinate visibility across Garden Full Bloom, Orchard Harvest, and Weekly Boost
 * modals so no two dialogs overlap simultaneously, snoozing an unrelated Full Bloom
 * or Orchard modal does not suppress another language's Weekly Boost, and a Weekly
 * Boost whose own plant already reached Full Bloom is marked stale for auto-dismissal.
 */
export function resolveGardenModalVisibility(params: {
  hydrated: boolean;
  dayCompleteVisible: boolean;
  hasPendingSpecialBlooms: boolean;
  bloomingPlantsCount: number;
  bloomSignature: string;
  snoozedSignature: string | null;
  readyOrchardPlantsCount: number;
  orchardSignature: string;
  snoozedOrchardSignature: string | null;
  pendingWeeklyBoostLanguage: Language | null;
  activePlants: ActiveGardenPlant[];
}): GardenModalVisibility {
  const {
    hydrated,
    dayCompleteVisible,
    hasPendingSpecialBlooms,
    bloomingPlantsCount,
    bloomSignature,
    snoozedSignature,
    readyOrchardPlantsCount,
    orchardSignature,
    snoozedOrchardSignature,
    pendingWeeklyBoostLanguage,
    activePlants,
  } = params;

  const isGardenVisible =
    hydrated &&
    !dayCompleteVisible &&
    !hasPendingSpecialBlooms &&
    bloomingPlantsCount > 0 &&
    snoozedSignature !== bloomSignature;

  const isOrchardVisible =
    hydrated &&
    !dayCompleteVisible &&
    !hasPendingSpecialBlooms &&
    !isGardenVisible &&
    readyOrchardPlantsCount > 0 &&
    snoozedOrchardSignature !== orchardSignature;

  const boostedPlantAtFullBloom =
    pendingWeeklyBoostLanguage !== null &&
    activePlants.some(
      (p) => p.language === pendingWeeklyBoostLanguage && p.stage === MAX_PLANT_STAGE
    );

  const shouldDismissStaleWeeklyBoost =
    hydrated && pendingWeeklyBoostLanguage !== null && boostedPlantAtFullBloom;

  const isWeeklyBoostVisible =
    hydrated &&
    pendingWeeklyBoostLanguage !== null &&
    !boostedPlantAtFullBloom &&
    !dayCompleteVisible &&
    !hasPendingSpecialBlooms &&
    !isGardenVisible &&
    !isOrchardVisible;

  return {
    isGardenVisible,
    isOrchardVisible,
    isWeeklyBoostVisible,
    shouldDismissStaleWeeklyBoost,
  };
}

const DISMISSED_BLOOM_MODAL_KEY_PREFIX = "nook_dismissed_bloom_modal_v1_";
const DISMISSED_ORCHARD_MODAL_KEY_PREFIX = "nook_dismissed_orchard_modal_v1_";

/**
 * Build a stable signature for ready-to-plant blooms or ready-to-harvest orchard
 * fruits that includes `plantedAt` so dismissing one instance never suppresses a
 * future bloom/harvest of the same species.
 */
export function buildGardenModalSignature(
  plants: ReadonlyArray<{ language: string; speciesId: string; plantedAt?: string }>
): string {
  return plants
    .map((p) => `${p.language}:${p.speciesId}:${p.plantedAt ?? ""}`)
    .join("|");
}

function getDismissedGardenModalKey(
  kind: "bloom" | "orchard",
  userScope: string
): string {
  const safeScope = userScope.trim() || "local";
  return `${
    kind === "orchard" ? DISMISSED_ORCHARD_MODAL_KEY_PREFIX : DISMISSED_BLOOM_MODAL_KEY_PREFIX
  }${safeScope}`;
}

export function readDismissedGardenModalSignature(
  kind: "bloom" | "orchard",
  userScope: string
): string | null {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(getDismissedGardenModalKey(kind, userScope));
    return val && val.trim() ? val : null;
  } catch {
    return null;
  }
}

export function writeDismissedGardenModalSignature(
  kind: "bloom" | "orchard",
  userScope: string,
  signature: string | null
): void {
  if (typeof window === "undefined") return;
  try {
    const key = getDismissedGardenModalKey(kind, userScope);
    if (!signature) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, signature);
    }
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export interface StageGrowthEntry {
  language: Language;
  speciesId: BotanicalSpeciesId;
  fromStage: PlantStage;
  toStage: PlantStage;
}

export interface SeenStageGrowthRecord {
  date: string;
  stages: Partial<Record<Language, { speciesId: BotanicalSpeciesId; toStage: PlantStage }>>;
}

/**
 * Parses persisted per-plant seen stage growths for `studyDate`.
 * Also handles the legacy `"YYYY-MM-DD|LANG:species:from->to,..."` signature format.
 */
export function parseSeenStageGrowths(
  raw: string | null | undefined,
  studyDate: string
): SeenStageGrowthRecord {
  const empty: SeenStageGrowthRecord = { date: studyDate, stages: {} };
  if (!raw || !studyDate) return empty;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (
      parsed &&
      typeof parsed === "object" &&
      !Array.isArray(parsed) &&
      (parsed as { date?: unknown }).date === studyDate &&
      (parsed as { stages?: unknown }).stages &&
      typeof (parsed as { stages?: unknown }).stages === "object"
    ) {
      const stages: SeenStageGrowthRecord["stages"] = {};
      const rawStages = (parsed as { stages: Record<string, unknown> }).stages;
      for (const lang of ["JP", "FR"] as const) {
        const entry = rawStages[lang];
        if (
          entry &&
          typeof entry === "object" &&
          typeof (entry as { speciesId?: unknown }).speciesId === "string" &&
          typeof (entry as { toStage?: unknown }).toStage === "number"
        ) {
          stages[lang] = {
            speciesId: (entry as { speciesId: BotanicalSpeciesId }).speciesId,
            toStage: clampPlantStage((entry as { toStage: number }).toStage),
          };
        }
      }
      return { date: studyDate, stages };
    }
  } catch {
    // Legacy pipe-delimited signature: "YYYY-MM-DD|JP:maple:1->2,FR:sunflower:4->5"
    const [legacyDate, rest] = raw.split("|");
    if (legacyDate === studyDate && rest) {
      const stages: SeenStageGrowthRecord["stages"] = {};
      for (const part of rest.split(",")) {
        const match = /^(JP|FR):([^:]+):(\d+)->(\d+)$/.exec(part.trim());
        if (!match) continue;
        const lang = match[1] as Language;
        const speciesId = match[2] as BotanicalSpeciesId;
        const toStage = clampPlantStage(Number(match[4]));
        stages[lang] = { speciesId, toStage };
      }
      return { date: studyDate, stages };
    }
  }
  return empty;
}

/**
 * Filters today's cumulative plant growths down to ONLY plants whose latest stage
 * has not yet been celebrated today (and adjusts `fromStage` if the same plant grew again).
 */
export function filterUnseenStageGrowths(
  grewPlants: readonly StageGrowthEntry[],
  seen: SeenStageGrowthRecord | null | undefined
): StageGrowthEntry[] {
  if (grewPlants.length === 0) return [];
  const out: StageGrowthEntry[] = [];
  for (const p of grewPlants) {
    const prevSeen = seen?.stages?.[p.language];
    if (prevSeen && prevSeen.speciesId === p.speciesId) {
      if (p.toStage <= prevSeen.toStage) {
        continue;
      }
      out.push({
        ...p,
        fromStage: clampPlantStage(Math.max(p.fromStage, prevSeen.toStage)),
      });
    } else {
      out.push(p);
    }
  }
  return out;
}

export function mergeSeenStageGrowths(
  prev: SeenStageGrowthRecord | null | undefined,
  studyDate: string,
  dismissed: readonly StageGrowthEntry[]
): SeenStageGrowthRecord {
  const baseStages =
    prev && prev.date === studyDate ? { ...prev.stages } : {};
  for (const p of dismissed) {
    const existing = baseStages[p.language];
    if (existing && existing.speciesId === p.speciesId) {
      baseStages[p.language] = {
        speciesId: p.speciesId,
        toStage: clampPlantStage(Math.max(existing.toStage, p.toStage)),
      };
    } else {
      baseStages[p.language] = {
        speciesId: p.speciesId,
        toStage: p.toStage,
      };
    }
  }
  return { date: studyDate, stages: baseStages };
}

/**
 * Reverts today's cumulative `dailyPlantGrowth.growths` when an undo lowers an active
 * plant's stage, while preserving `seen` for the same species so:
 * 1. Undoing never re-triggers the StageGrowthModal for an earlier growth today.
 * 2. Re-answering the card and re-crossing the same stage today does not repeat a
 *    celebration the learner just dismissed (later higher stages still celebrate).
 */
export function revertDailyPlantGrowthAfterUndo(params: {
  current: DailyPlantGrowthRecord | undefined;
  snapDate: string;
  prevPlantGrowth: {
    date: string;
    growths: DailyPlantGrowthRecord["growths"];
  } | null;
  beforeUndoPlants: readonly ActiveGardenPlant[];
  revertedPlants: readonly ActiveGardenPlant[];
}): {
  record: DailyPlantGrowthRecord | undefined;
  changed: boolean;
} {
  const { current, snapDate, prevPlantGrowth, beforeUndoPlants, revertedPlants } = params;
  const decreasedLangs = new Set<Language>();
  for (const lang of ["JP", "FR"] as const) {
    const beforePlant = beforeUndoPlants.find((p) => p.language === lang);
    const afterPlant = revertedPlants.find((p) => p.language === lang);
    if (beforePlant && afterPlant && afterPlant.stage < beforePlant.stage) {
      decreasedLangs.add(lang);
    }
  }
  if (decreasedLangs.size === 0 || !current || current.date !== snapDate) {
    return { record: current, changed: false };
  }

  const nextGrowths: DailyPlantGrowthRecord["growths"] = { ...current.growths };
  const nextSeen: NonNullable<DailyPlantGrowthRecord["seen"]> = {
    ...(current.seen ?? {}),
  };
  for (const lang of decreasedLangs) {
    const prevLangGrowth =
      prevPlantGrowth && prevPlantGrowth.date === snapDate
        ? prevPlantGrowth.growths[lang]
        : undefined;
    const afterPlant = revertedPlants.find((p) => p.language === lang);
    if (prevLangGrowth && afterPlant && prevLangGrowth.toStage <= afterPlant.stage) {
      nextGrowths[lang] = prevLangGrowth;
    } else {
      delete nextGrowths[lang];
    }
    const curSeen = nextSeen[lang];
    if (curSeen && afterPlant && curSeen.speciesId !== afterPlant.speciesId) {
      delete nextSeen[lang];
    }
  }

  const cleaned = sanitizeDailyPlantGrowth({
    date: current.date,
    growths: nextGrowths,
    ...(Object.keys(nextSeen).length > 0 ? { seen: nextSeen } : {}),
  });
  return { record: cleaned, changed: true };
}
