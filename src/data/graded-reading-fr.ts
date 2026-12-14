import type { GradedReadingItem } from "./graded-reading-types";

export const FR_GRADED_READINGS: GradedReadingItem[] = [
  // =========================================================================
  // MINI-BOOKS (3 serialized stories, 3–4 chapters each)
  // =========================================================================
  {
    id: "fr-book-chat-toits",
    language: "FR",
    format: "book",
    title: "Le chat des toits de Lyon",
    englishTitle: "The Cat of Lyon’s Rooftops",
    levelBadge: "Easy (A2)",
    blurb:
      "A ginger cat in a faded blue ribbon visits Camille’s Croix-Rousse windowsill every dusk, and carries secret notes across the rooftops.",
    chapters: [
      {
        title: "Chapitre 1 : Le visiteur du crépuscule",
        subtitle: "The Visitor at Dusk",
        paragraphs: [
          {
            text: "Camille habite depuis trois semaines au cinquième étage d’un vieil immeuble de la Croix-Rousse, à Lyon. Son appartement est minuscule, mais il possède une grande fenêtre ouverte sur une mer de toits en tuiles rouges. Le soir, quand le travail est fini, elle prépare une tasse de thé à la menthe et regarde le ciel passer du rose à l’abricot.",
            english:
              "Camille has lived for three weeks on the fifth floor of an old building in Croix-Rousse, in Lyon. Her apartment is tiny, but it has a wide window opening onto a sea of red-tiled roofs. In the evening, when work is over, she makes a cup of mint tea and watches the sky shift from pink to apricot.",
          },
          {
            text: "Un mardi, au crépuscule, une silhouette silencieuse apparaît sur le rebord de sa fenêtre. C’est un chat roux aux yeux verts, un peu rond, qui marche avec l’assurance d’un vieux quartier-maître. Autour de son cou, il porte un ruban bleu délavé, noué avec soin mais légèrement effiloché par le vent.",
            english:
              "One Tuesday at dusk, a silent silhouette appears on her windowsill. It is a ginger cat with green eyes, slightly plump, walking with the confidence of an old quartermaster. Around his neck, he wears a faded blue ribbon, tied carefully yet slightly frayed by the wind.",
          },
          {
            text: "Camille reste immobile pour ne pas l’effrayer. Le chat observe la pièce, renifle l’odeur du thé chaud, puis s’assoit tranquillement face à elle. Quand elle tend doucement la main, il penche la tête sous ses doigts et commence aussitôt à ronronner, comme s’ils se connaissaient depuis toujours.",
            english:
              "Camille stays still so as not to frighten him. The cat inspects the room, sniffs the scent of warm tea, then sits calmly facing her. When she gently holds out her hand, he tilts his head beneath her fingers and immediately begins to purr, as if they had always known each other.",
          },
          {
            text: "Le lendemain, il revient exactement à la même heure, puis le surlendemain encore. Il ne demande jamais à entrer. Il profite simplement de la chaleur du soir pendant un quart d’heure avant de disparaître derrière une cheminée. Camille se demande à qui appartient ce voyageur discret, et d’où vient ce joli ruban bleu.",
            english:
              "The next day, he comes back at the exact same hour, and the day after that too. He never asks to come inside. He simply enjoys the evening warmth for a quarter of an hour before vanishing behind a chimney. Camille wonders whom this quiet traveler belongs to, and where that pretty blue ribbon comes from.",
          },
        ],
        glossary: [
          { word: "le crépuscule", meaning: "dusk, twilight" },
          { word: "le rebord de la fenêtre", meaning: "windowsill" },
          { word: "délavé", meaning: "faded, washed-out (color)" },
          { word: "ronronner", meaning: "to purr" },
          { word: "le surlendemain", meaning: "two days later, the day after tomorrow" },
        ],
      },
      {
        title: "Chapitre 2 : Le petit mot plié",
        subtitle: "The Folded Note",
        paragraphs: [
          {
            text: "Le vendredi soir, la curiosité de Camille est plus forte que sa timidité. Elle découpe une fine bande de papier dans un carnet, choisit son meilleur stylo et réfléchit quelques secondes. Elle écrit d’une petite écriture ronde: « Bonjour ! Votre chat vient prendre le thé chez moi chaque soir. Comment s’appelle-t-il ? Camille, 5e étage. »",
            english:
              "On Friday evening, Camille’s curiosity proves stronger than her shyness. She cuts a thin strip of paper from a notebook, picks up her best pen, and thinks for a few seconds. In neat, round handwriting she writes: “Hello! Your cat comes for tea at my place every evening. What is his name? Camille, 5th floor.”",
          },
          {
            text: "Lorsque le chat roux arrive sur le zinc encore tiède, elle lui gratte d’abord le menton pour le mettre en confiance. Puis elle plie le billet en quatre et le glisse délicatement sous le nœud du ruban bleu. Le chat cligne lentement des yeux, secoue une oreille, et repart en trottinant sur la crête du toit.",
            english:
              "When the ginger cat arrives on the still-warm zinc ledge, she first scratches his chin to put him at ease. Then she folds the note in quarters and slips it gently beneath the knot of the blue ribbon. The cat blinks slowly, twitches an ear, and trots off along the ridge of the roof.",
          },
          {
            text: "Toute la journée du samedi, Camille guette l’horizon entre deux courses au marché. Elle craint un peu d’avoir paru indiscrète, ou que le papier soit tombé dans une gouttière en chemin. À dix-neuf heures passées, le ciel devient violet et le rebord reste vide. Elle soupire et s’apprête à fermer les volets.",
            english:
              "All day Saturday, Camille watches the horizon between errands at the market. She worries a little that she may have seemed nosy, or that the paper fell into a gutter along the way. Past seven o’clock, the sky turns violet and the sill remains empty. She sighs and gets ready to close the shutters.",
          },
          {
            text: "Tout à coup, un bruit léger résonne sur les tuiles. Le chat est là, l’air très fier, et un nouveau papier dépasse de son collier. Camille le déplie avec émotion. À l’encre verte, d’une écriture élégante et penchée, quelqu’un a répondu: « Il s’appelle Safran. Merci de veiller sur ses promenades ! Ne lui donnez pas de fromage, il ment sur son régime. J. »",
            english:
              "All of a sudden, a light sound taps across the tiles. The cat is there, looking very proud, and a new slip of paper peeks out from his collar. Camille unfolds it eagerly. In green ink, in elegant slanted handwriting, someone has replied: “His name is Safran. Thank you for keeping an eye on his walks! Don’t give him cheese, he lies about his diet. J.”",
          },
        ],
        glossary: [
          { word: "un petit mot", meaning: "a short note, quick message" },
          { word: "le menton", meaning: "chin" },
          { word: "mettre en confiance", meaning: "to put at ease, reassure" },
          { word: "guetter", meaning: "to watch out for, keep an eye out for" },
          { word: "une gouttière", meaning: "roof gutter" },
          { word: "les volets", meaning: "shutters" },
        ],
      },
      {
        title: "Chapitre 3 : Correspondance sur les tuiles",
        subtitle: "Correspondence Across the Tiles",
        paragraphs: [
          {
            text: "À partir de ce soir-là, Safran devient le facteur le plus ponctuel de la Croix-Rousse. Deux ou trois fois par semaine, un message plié traverse la rue suspendu à son ruban bleu. Camille et « J. » se racontent de petites choses simples : un livre qui les a fait rire, la pluie qui tambourine sur les mansardes, ou le chant d’un merle au petit matin.",
            english:
              "From that evening on, Safran becomes the most punctual mail carrier in Croix-Rousse. Two or three times a week, a folded message crosses the street tucked into his blue ribbon. Camille and “J.” share small, simple things: a book that made them laugh, rain drumming on the attic roofs, or a blackbird’s song at dawn.",
          },
          {
            text: "Petit à petit, Camille apprend quelques détails sur son correspondant mystérieux. « J. » habite l’immeuble d’en face, cultive du romarin et des géraniums sur un minuscule balcon, et connaît toutes les vieilles histoires du quartier. Un soir de brouillard, le billet contient même la recette manuscrite d’un gâteau aux poires qui sent bon la cannelle.",
            english:
              "Little by little, Camille learns a few details about her mysterious pen pal. “J.” lives in the building across the way, grows rosemary and geraniums on a tiny balcony, and knows all the old stories of the neighborhood. On a foggy evening, the note even includes a handwritten recipe for a pear cake scented with cinnamon.",
          },
          {
            text: "De son côté, Camille avoue qu’elle vient d’arriver à Lyon pour un nouveau poste d’illustratrice et qu’elle se sentait un peu seule dans cette grande ville. Elle glisse dans son message un petit croquis de Safran assis devant la basilique de Fourvière, dessiné au crayon bleu.",
            english:
              "For her part, Camille confesses that she has just moved to Lyon for a new job as an illustrator and had been feeling a little lonely in this big city. She tucks a small sketch of Safran sitting in front of the Fourvière basilica, drawn in blue pencil, into her message.",
          },
          {
            text: "Le lendemain, Safran ne rentre pas les pattes vides, ou presque. Sous son ruban, un papier un peu plus épais porte un dessin maladroit mais plein de tendresse: une théière fumante entourée de deux tasses. En dessous, l’encre verte propose: « Dimanche, le soleil revient. Et si nous quittions les toits pour un vrai thé ? »",
            english:
              "The next day, Safran does not return empty-pawed, or nearly so. Under his ribbon, a slightly thicker slip of paper bears a clumsy yet affectionate drawing: a steaming teapot surrounded by two cups. Underneath, the green ink asks: “Sunday, the sun returns. What if we left the rooftops for a real cup of tea?”",
          },
        ],
        glossary: [
          { word: "le facteur", meaning: "mail carrier, postman" },
          { word: "petit à petit", meaning: "little by little, gradually" },
          { word: "en face", meaning: "across the street, opposite" },
          { word: "un croquis", meaning: "a sketch" },
          { word: "maladroit", meaning: "clumsy, awkward" },
        ],
      },
      {
        title: "Chapitre 4 : Un thé au-dessus de la ville",
        subtitle: "Tea Above the City",
        paragraphs: [
          {
            text: "Le dimanche après-midi, Camille prépare le fameux gâteau aux poires encore tiède et l’enveloppe dans un torchon propre. Elle traverse la rue pavée, pousse la lourde porte en bois de l’immeuble d’en face et grimpe les quatre étages d’un escalier en pierre usée. Son cœur bat un peu vite devant la porte ornée d’une couronne de lavande sèche.",
            english:
              "On Sunday afternoon, Camille makes the famous pear cake, still warm, and wraps it in a clean tea towel. She crosses the cobblestone street, pushes open the heavy wooden door of the opposite building, and climbs four flights of worn stone stairs. Her heart beats a little fast in front of the door decorated with a wreath of dried lavender.",
          },
          {
            text: "C’est une femme d’une soixantaine d’années aux cheveux argentés et au sourire vif qui lui ouvre. « Je suis Jeanne, enchantée ! » dit-elle en lui serrant la main avec chaleur. « Et voici notre facteur officiel, qui attend déjà sa part de gâteau. » Au bout du couloir, Safran s’étire paresseusement dans un rayon de soleil.",
            english:
              "A woman in her sixties with silver hair and a bright smile opens the door. “I’m Jeanne, lovely to meet you!” she says, shaking her hand warmly. “And here is our official mailman, already waiting for his slice of cake.” At the end of the hallway, Safran stretches lazily in a beam of sunlight.",
          },
          {
            text: "L’appartement de Jeanne ressemble à un petit atelier plein de lumière. Sur les murs, des aquarelles de fleurs et de toits lyonnais voisinent avec le croquis au crayon bleu de Camille, déjà posé contre une théière en céramique. Jeanne raconte qu’elle était fleuriste avant sa retraite et que Safran adore rendre visite aux nouveaux voisins du quartier.",
            english:
              "Jeanne’s apartment feels like a bright little studio. On the walls, watercolors of flowers and Lyon rooftops hang beside Camille’s blue-pencil sketch, already propped against a ceramic teapot. Jeanne explains that she used to be a florist before retiring and that Safran loves visiting the neighborhood’s newest residents.",
          },
          {
            text: "Installées sur le petit balcon fleuri, elles boivent un thé parfumé à la bergamote en regardant les nuages glisser au-dessus du Rhône. Entre leurs deux tasses, Safran s’endort profondément, son ruban bleu enfin débarrassé de tout courrier. Pour la première fois depuis son arrivée, Camille se sent vraiment chez elle à Lyon.",
            english:
              "Settled on the small flower-filled balcony, they drink bergamot-scented tea while watching clouds drift above the Rhône. Between their two cups, Safran falls fast asleep, his blue ribbon finally relieved of its mail duties. For the first time since arriving, Camille truly feels at home in Lyon.",
          },
        ],
        glossary: [
          { word: "un torchon", meaning: "dish towel, tea towel" },
          { word: "enchanté(e)", meaning: "pleased to meet you" },
          { word: "s’étirer", meaning: "to stretch (oneself)" },
          { word: "la retraite", meaning: "retirement" },
          { word: "se sentir chez soi", meaning: "to feel at home" },
        ],
      },
    ],
  },

  {
    id: "fr-book-libraire",
    language: "FR",
    format: "book",
    title: "La librairie du passage couvert",
    englishTitle: "The Bookshop in the Covered Passage",
    levelBadge: "Steady (B1)",
    blurb:
      "Sheltering from an October storm in a Parisian covered passage, Léo discovers a bookshop where every novel hides a handwritten clue.",
    chapters: [
      {
        title: "Chapitre 1 : L’averse d’octobre",
        subtitle: "The October Downpour",
        paragraphs: [
          {
            text: "En ce jeudi d’octobre, le ciel de Paris se déchire sans prévenir alors que Léo quitte son bureau près des Grands Boulevards. Privé de parapluie et déjà trempé jusqu’aux épaules, il accélère le pas et s’engouffre sous l’arche discrète d’un passage couvert qu’il n’avait jamais remarqué auparavant. Là-haut, la pluie crépite contre la haute verrière, transformant le vacarme de la rue en un murmure apaisant.",
            english:
              "On this October Thursday, the Paris sky tears open without warning just as Léo leaves his office near the Grands Boulevards. Without an umbrella and already soaked to the shoulders, he quickens his pace and ducks beneath the discreet arch of a covered passage he had never noticed before. Overhead, the rain crackles against the tall glass roof, turning the street noise into a soothing murmur.",
          },
          {
            text: "Au milieu de la galerie, entre un relieur et un petit salon de thé, une vitrine éclairée d’une lumière ambrée attire son regard. L’enseigne peinte à la main indique simplement: « L’Encre Grise, Livres d’occasion ». Léo pousse la porte, déclenchant le tintement d’une clochette de laiton, et se laisse aussitôt envelopper par l’odeur rassurante du papier ancien et du bois ciré.",
            english:
              "Halfway down the arcade, between a bookbinder and a tiny tearoom, a shop window glowing with amber light catches his eye. The hand-painted sign reads simply: “L’Encre Grise, Secondhand Books.” Léo pushes open the door, setting off the chime of a brass bell, and lets himself be enveloped at once by the comforting scent of old paper and waxed wood.",
          },
          {
            text: "La boutique est si étroite que deux visiteurs devraient se serrer pour se croiser. Pourtant, les rayonnages grimpent jusqu’au plafond et débordent de romans, de récits de voyage et de recueils de poésie. Derrière un comptoir encombré de piles instables, un libraire aux lunettes rondes lève brièvement les yeux et lui adresse un signe de tête bienveillant avant de retourner à son classement.",
            english:
              "The shop is so narrow that two visitors would have to squeeze past each other. Yet the shelves climb all the way to the ceiling, overflowing with novels, travelogues, and collections of poetry. Behind a counter crowded with precarious stacks, a bookseller in round glasses briefly looks up and gives him a kind nod before returning to his sorting.",
          },
          {
            text: "En s’approchant des étagères, Léo remarque un détail singulier : de presque chaque volume dépasse une mince fiche de papier crème, comme un marque-page oublié. Il en tire une avec précaution et y découvre une unique phrase manuscrite à l’encre bleue : « Pour ceux qui aiment les trains de nuit et les départs sans valise. » Intrigé, il en consulte une deuxième, puis une troisième, oubliant totalement l’orage qui gronde au-dehors.",
            english:
              "Stepping closer to the shelves, Léo notices a curious detail: peeking out from almost every volume is a thin cream-colored paper slip, like a forgotten bookmark. He pulls one out carefully and finds a single sentence handwritten in blue ink: “For those who love night trains and departures without a suitcase.” Intrigued, he checks a second, then a third, completely forgetting the storm rumbling outside.",
          },
        ],
        glossary: [
          { word: "une averse", meaning: "a sudden downpour, heavy shower" },
          { word: "la verrière", meaning: "glass roof, skylight canopy" },
          { word: "la librairie", meaning: "bookshop (false friend: not “library”)" },
          { word: "d’occasion", meaning: "secondhand, used" },
          { word: "le tintement", meaning: "chiming, ringing sound" },
        ],
      },
      {
        title: "Chapitre 2 : La phrase glissée entre deux pages",
        subtitle: "The Sentence Slipped Between Two Pages",
        paragraphs: [
          {
            text: "Tout au fond du rayon consacré à la littérature française, un roman de poche à la couverture usée retient l’attention de Léo. Sur sa fiche crème, la même écriture vive et légèrement penchée affirme : « À lire un soir de pluie, quand on hésite encore à changer de vie. » Léo reste figé quelques instants, troublé par la justesse de ces mots : depuis des mois, il songe à quitter son poste de comptable sans jamais oser franchir le pas.",
            english:
              "At the very back of the French literature section, a worn paperback novel catches Léo’s attention. On its cream slip, the same brisk, slightly slanted handwriting declares: “To be read on a rainy evening, when you are still hesitating to change your life.” Léo stands frozen for a few moments, struck by how accurately the words land: for months, he has been thinking of leaving his accounting job without ever daring to take the leap.",
          },
          {
            text: "Au comptoir, le libraire, Monsieur Vasseur, d’après la carte posée près de la caisse, glisse le livre et sa fiche dans un sac en papier kraft. « C’est vous qui rédigez tous ces petits mots ? » demande Léo, curieux. Monsieur Vasseur sourit dans sa barbe grise: « Oh non, je n’ai plus cette patience-là ! Disons que la boutique a une complice très fidèle. »",
            english:
              "At the counter, the bookseller, Monsieur Vasseur, according to the business card beside the register, slips the book and its card into a kraft paper bag. “Are you the one who writes all these little notes?” asks Léo, curious. Monsieur Vasseur smiles into his gray beard: “Oh no, I no longer have that kind of patience! Let’s just say the shop has a very devoted accomplice.”",
          },
          {
            text: "L’averse ayant faibli, Léo s’installe au café qui fait l’angle du passage et commande un allongé. Dès les premières pages, l’histoire d’un horloger qui décide de partir réparer des pendules le long de la Loire l’absorbe complètement. Ce n’est pas un chef-d’œuvre célèbre, mais un récit tendre, lucide, qui semble parler directement à sa fatigue des derniers mois.",
            english:
              "Now that the downpour has eased, Léo takes a seat at the café on the corner of the passage and orders a long espresso. From the opening pages, the story of a watchmaker who decides to travel along the Loire repairing old clocks absorbs him completely. It is not a famous masterpiece, but a tender, clear-eyed tale that seems to speak directly to his weariness of recent months.",
          },
          {
            text: "Vers le milieu du roman, Léo tombe sur un passage souligné d’un trait de crayon presque effacé : « On croit toujours attendre le bon moment, alors qu’on attend seulement le courage. » Léo referme un instant le volume et sourit. Quelqu’un, dans cette ville immense, avait lu exactement ces lignes avant lui et jugé qu’elles méritaient d’être transmises à un inconnu.",
            english:
              "About halfway through the novel, Léo stumbles upon a passage underlined in nearly faded pencil: “We always think we are waiting for the right moment, when really we are only waiting for courage.” Léo closes the book for a moment and smiles. Somewhere in this vast city, someone had read those exact lines before him and decided they deserved to be passed along to a stranger.",
          },
        ],
        glossary: [
          { word: "franchir le pas", meaning: "to take the leap, make the move" },
          { word: "un allongé", meaning: "a long espresso (café allongé)" },
          { word: "tomber sur", meaning: "to stumble across, come upon" },
          { word: "souligné", meaning: "underlined" },
          { word: "un(e) complice", meaning: "an accomplice, partner in crime" },
        ],
      },
      {
        title: "Chapitre 3 : Une réponse sur papier crème",
        subtitle: "A Reply on Cream Paper",
        paragraphs: [
          {
            text: "Une semaine plus tard, après avoir dévoré le roman jusqu’à la dernière ligne, Léo éprouve le besoin de rendre la pareille. Il parcourt sa propre bibliothèque et en retire un livre auquel il tient beaucoup : un recueil de nouvelles sur les artisans de montagne, qu’il avait lu à vingt ans. Sur une feuille découpée au même format que les fiches de la librairie, il écrit soigneusement sa propre recommandation.",
            english:
              "A week later, after devouring the novel down to its final line, Léo feels the urge to return the favor. He scans his own bookshelf and pulls down a book he cares deeply about: a collection of short stories about mountain craftspeople that he had read at twenty. On a strip of paper cut to the same size as the bookshop’s slips, he carefully writes his own recommendation.",
          },
          {
            text: "« Pour ceux qui aiment l’odeur du bois fraîchement coupé et qui cherchent encore le métier de leurs mains », trace-t-il au stylo noir. En bas de la fiche, il hésite une seconde avant d’ajouter : « P.-S. : Merci pour l’horloger de la Loire. Il m’a donné envie d’oser. »",
            english:
              "“For those who love the scent of freshly cut wood and are still searching for the craft of their hands,” he writes in black pen. At the bottom of the card, he hesitates for a second before adding: “P.S. Thank you for the watchmaker of the Loire. He made me want to be bold.”",
          },
          {
            text: "Le jeudi suivant, sous un ciel gris mais sec, Léo retrouve L’Encre Grise à l’heure du déjeuner. Monsieur Vasseur accepte le don avec plaisir et lui demande s’il souhaite déposer lui-même l’ouvrage sur la table des nouveautés. Léo glisse discrètement sa fiche entre les pages, salue le libraire et ressort dans le passage en se sentant étrangement léger.",
            english:
              "The following Thursday, beneath a gray but dry sky, Léo returns to L’Encre Grise at lunchtime. Monsieur Vasseur gladly accepts the donation and asks if he would like to place the book himself on the new-arrivals table. Léo discreetly slips his card between the pages, says goodbye to the bookseller, and steps back into the passage feeling strangely light.",
          },
          {
            text: "Quelques mètres plus loin, il s’arrête devant une vitrine d’estampes anciennes et jette machinalement un dernier regard vers la librairie. À travers la vitre embuée, il aperçoit une jeune femme en manteau vert sapin qui vient d’entrer avec un carton rempli de livres. Elle s’arrête devant la table des nouveautés, saisit le recueil que Léo vient de déposer, lit la fiche… et éclate d’un sourire silencieux qui illumine toute la boutique.",
            english:
              "A few yards further on, he pauses in front of a vintage print shop and instinctively glances back toward the bookshop. Through the slightly fogged glass, he spots a young woman in a pine-green coat who has just walked in carrying a box full of books. She stops at the new-arrivals table, picks up the collection Léo has just left, reads the slip… and breaks into a quiet smile that lights up the whole shop.",
          },
        ],
        glossary: [
          { word: "rendre la pareille", meaning: "to return the favor" },
          { word: "tenir à", meaning: "to care deeply about, value" },
          { word: "un ouvrage", meaning: "a book, literary work" },
          { word: "machinalement", meaning: "instinctively, mechanically" },
          { word: "embué", meaning: "fogged up, misted over" },
        ],
      },
      {
        title: "Chapitre 4 : L’écriture à l’encre bleue",
        subtitle: "The Handwriting in Blue Ink",
        paragraphs: [
          {
            text: "Le samedi matin, Léo retourne au passage couvert sans même chercher l’excuse de la pluie. Le soleil d’automne traverse la verrière et projette de grands carreaux dorés sur le dallage ancien. Quand il pousse la porte de L’Encre Grise, la clochette tinte et son regard file aussitôt vers la table des nouveautés.",
            english:
              "On Saturday morning, Léo goes back to the covered passage without even needing rain as an excuse. Autumn sunlight pours through the glass roof, casting large golden squares onto the old stone tiles. When he pushes open the door of L’Encre Grise, the little bell chimes and his eyes dart straight to the new-arrivals table.",
          },
          {
            text: "Son recueil de nouvelles est toujours là, posé bien en évidence. Mais la fiche qu’il avait glissée dedans comporte désormais une seconde ligne, écrite juste sous la sienne de cette fameuse écriture penchée à l’encre bleue: « Alors n’attendez plus l’hiver pour commencer. Et si vous passez samedi matin, le thé du passage est excellent. Clara. »",
            english:
              "His short-story collection is still there, placed prominently on display. Yet the slip he tucked inside now carries a second line, written right beneath his in that unmistakable slanted blue ink: “Then don’t wait for winter to begin. And if you stop by Saturday morning, the tea in the passage is excellent. Clara.”",
          },
          {
            text: "Une voix claire s’élève alors derrière l’étagère des romans étrangers : « J’espérais bien que vous viendriez vérifier si votre livre avait trouvé preneur. » La jeune femme au manteau vert sapin apparaît, un stylo-plume encore coincé entre les doigts. Elle explique en riant qu’elle est la nièce de Monsieur Vasseur et qu’elle passe ses samedis à lire les arrivages pour laisser une petite boussole aux lecteurs égarés.",
            english:
              "A clear voice then rises from behind the foreign-fiction shelf: “I was really hoping you’d come check whether your book had found a taker.” The young woman in the pine-green coat emerges, a fountain pen still tucked between her fingers. Laughing, she explains that she is Monsieur Vasseur’s niece and spends her Saturdays reading new arrivals to leave a small compass for wandering readers.",
          },
          {
            text: "Dix minutes plus tard, assis au petit salon de thé voisin, Léo et Clara discutent de livres aimés, de métiers rêvés et de passages secrets dans Paris. Léo lui confie qu’il s’est inscrit la veille à un atelier d’ébénisterie du soir. Dehors, les passants pressés traversent la galerie, tandis qu’entre deux tasses fumantes, une toute nouvelle histoire vient tout juste de commencer.",
            english:
              "Ten minutes later, seated at the little tearoom next door, Léo and Clara talk about beloved books, dream vocations, and secret passages across Paris. Léo tells her that just the evening before, he signed up for an evening woodworking class. Outside, hurried passersby cross the arcade, while between two steaming cups, a brand-new story has only just begun.",
          },
        ],
        glossary: [
          { word: "bien en évidence", meaning: "in plain sight, prominently displayed" },
          { word: "trouver preneur", meaning: "to find a buyer / taker" },
          { word: "une boussole", meaning: "a compass" },
          { word: "un atelier d’ébénisterie", meaning: "a cabinetmaking / fine woodworking workshop" },
          { word: "la veille", meaning: "the day before, the previous evening" },
        ],
      },
    ],
  },

  {
    id: "fr-book-lettres",
    language: "FR",
    format: "book",
    title: "Trois cartes postales de Bretagne",
    englishTitle: "Three Postcards from Brittany",
    levelBadge: "Steady (B1)",
    blurb:
      "In her grandmother’s attic near Saint-Malo, Inès uncovers three unsent 1978 postcards and follows them along the windy Breton coast.",
    chapters: [
      {
        title: "Chapitre 1 : La boîte du grenier",
        subtitle: "The Box in the Attic",
        paragraphs: [
          {
            text: "Le vent de la Manche fait vibrer les ardoises tandis qu’Inès aide sa mère à trier les cartons accumulés dans le grenier de sa grand-mère Odette, près de Saint-Malo. Partout s’empilent de vieux draps brodés, des carnets de recettes et des bocaux vides. Tout au fond d’une malle en osier, Inès met la main sur une boîte à biscuits en fer-blanc, soigneusement ficelée avec un bout de corde marine.",
            english:
              "The wind off the English Channel rattles the slate tiles as Inès helps her mother sort through boxes piled up in her grandmother Odette’s attic near Saint-Malo. Everywhere lie stacks of old embroidered sheets, recipe notebooks, and empty jars. At the very bottom of a wicker trunk, Inès lays her hands on a tin biscuit box, neatly tied with a length of maritime twine.",
          },
          {
            text: "À l’intérieur, à côté d’un coquillage nacré et d’un ticket de bac jauni, reposent trois cartes postales datées de juillet 1978. Aucune ne porte de timbre : elles n’ont jamais été envoyées. Toutes les trois sont adressées à la même destinataire : « Mademoiselle Solène Kervella, Maison du phare, Pointe du Grouin. »",
            english:
              "Inside, beside a pearly shell and a yellowed ferry ticket, rest three postcards dated July 1978. None of them bears a stamp: they were never mailed. All three are addressed to the same recipient: “Mademoiselle Solène Kervella, Lighthouse House, Pointe du Grouin.”",
          },
          {
            text: "Intriguée, Inès lit à voix basse l’écriture fine d’Odette. Chaque carte évoque une crique différente de la côte d’Émeraude : l’anse aux galets gris où elles s’abritaient des grains, le banc de pierre au-dessus des ajoncs où Odette dessinait au fusain, et la petite cale blanche près du phare où elles promettaient de se retrouver à la fin de l’été.",
            english:
              "Intrigued, Inès reads Odette’s delicate handwriting under her breath. Each card mentions a different cove along the Emerald Coast: the inlet of gray pebbles where they sheltered from squalls, the stone bench above the gorse where Odette sketched in charcoal, and the little white slipway near the lighthouse where they promised to meet again at summer’s end.",
          },
          {
            text: "« Grand-mère ne m’a jamais parlé de cette Solène », murmure Inès en montrant les cartes à sa mère. Celle-ci secoue doucement la tête : « En 1978, Odette a dû partir travailler à Rennes beaucoup plus tôt que prévu. Elle n’a peut-être jamais osé envoyer ces mots après coup. » En glissant les trois cartes dans sa poche, Inès prend aussitôt sa décision : ce week-end, elle suivra la côte jusqu’à la pointe.",
            english:
              "“Grandmother never told me about this Solène,” Inès murmurs, showing the cards to her mother. Her mother shakes her head gently: “In 1978, Odette had to leave for a job in Rennes much earlier than planned. Maybe she never dared mail those words afterward.” Slipping the three cards into her pocket, Inès makes up her mind at once: this weekend, she will follow the coast all the way to the point.",
          },
        ],
        glossary: [
          { word: "le grenier", meaning: "attic (false friend: not “granary” in everyday use)" },
          { word: "mettre la main sur", meaning: "to get hold of, stumble upon" },
          { word: "en fer-blanc", meaning: "made of tinplate, tin" },
          { word: "une crique", meaning: "a small cove, rocky inlet" },
          { word: "un grain", meaning: "a sudden coastal squall, brief storm" },
        ],
      },
      {
        title: "Chapitre 2 : Le sentier des douaniers",
        subtitle: "The Coastal Path",
        paragraphs: [
          {
            text: "Le samedi matin, enveloppée dans le vieux ciré jaune de son grand-père, Inès s’engage sur le sentier des douaniers. L’air sent l’iode, la fougère mouillée et les embruns que le vent soulève en fines gouttelettes. À marée basse, la mer découvre des rochers sombres couverts d’algues brillantes, tandis que les goélands planent sans effort dans le ciel changeant.",
            english:
              "On Saturday morning, wrapped in her grandfather’s old yellow slicker, Inès sets out along the coastal customs path. The air smells of sea salt, wet bracken, and the spray that the wind lifts into fine droplets. At low tide, the sea reveals dark rocks draped in glistening seaweed, while gulls glide effortlessly across the shifting sky.",
          },
          {
            text: "Au bout d’une demi-heure de marche, un escalier taillé dans le granit descend vers la première crique mentionnée par Odette. C’est une anse étroite, bordée de galets lisses qui roulent doucement sous les pas. Inès sort la première carte : « Solène, j’ai encore en tête le bruit de la pluie sur ta capuche hier soir, quand nous avons attendu l’éclaircie sous le rocher. » En regardant l’abri naturel creusé dans la falaise, Inès a presque l’impression d’entendre leurs rires de jeunes filles.",
            english:
              "After half an hour’s walk, a staircase carved into the granite leads down to the first cove Odette mentioned. It is a narrow inlet lined with smooth pebbles that shift softly underfoot. Inès pulls out the first card: “Solène, I still hear the sound of rain on your hood last night, when we waited out the storm under the overhang.” Looking at the natural shelter hollowed into the cliff, Inès can almost hear their young laughter.",
          },
          {
            text: "Plus loin, le sentier grimpe entre des touffes d’ajoncs jaunes qui résistent aux rafales. Tout en haut d’un promontoire, Inès découvre enfin le banc de pierre cité sur la deuxième carte. De là, la vue embrasse toute la baie vert émeraude, avec au loin la silhouette blanche du phare qui veille sur les courants. Elle s’assoit quelques minutes pour reprendre son souffle et regarder les nuages courir sur l’eau.",
            english:
              "Further on, the trail climbs between clumps of yellow gorse braving the gusts. At the top of a headland, Inès finally finds the stone bench mentioned on the second card. From there, the view takes in the entire emerald-green bay, with the white silhouette of the lighthouse watching over the currents in the distance. She sits for a few minutes to catch her breath and watch clouds race across the water.",
          },
          {
            text: "Sur cette deuxième carte, Odette avait ajouté une ligne plus grave : « Si je pars sans te dire au revoir, garde ce phare pour nous deux, je reviendrai te trouver un jour de grand vent. » Le cœur serré, Inès range précieusement le carton jauni dans la poche intérieure de son ciré. Le phare n’est plus qu’à deux kilomètres, et le vent justement commence à se lever.",
            english:
              "On that second card, Odette had added a more solemn line: “If I leave without saying goodbye, keep this lighthouse for both of us, I’ll come back to find you on a windy day.” With a lump in her throat, Inès tucks the yellowed card safely into the inner pocket of her rain jacket. The lighthouse is less than two kilometers away now, and right on cue, the wind is beginning to rise.",
          },
        ],
        glossary: [
          { word: "un ciré", meaning: "waterproof slicker / Breton rain jacket" },
          { word: "le sentier des douaniers", meaning: "coastal customs path (Brittany’s cliffside trail)" },
          { word: "les embruns", meaning: "sea spray" },
          { word: "une éclaircie", meaning: "a break in the clouds, bright spell" },
          { word: "avoir le cœur serré", meaning: "to feel choked up, have a heavy heart" },
        ],
      },
      {
        title: "Chapitre 3 : La maison au bout de la pointe",
        subtitle: "The House at the End of the Point",
        paragraphs: [
          {
            text: "En début d’après-midi, Inès atteint la troisième crique, blottie juste au pied du phare. La maison des anciens gardiens existe toujours : ses volets bleu marine tranchent sur la chaux blanche des murs. Dans la petite cour abritée du vent, une femme aux cheveux courts poivre et sel repeint patiemment de vieilles bouées en bois posées sur un établi.",
            english:
              "In the early afternoon, Inès reaches the third cove, tucked right at the foot of the lighthouse. The former keepers’ cottage is still standing, its navy-blue shutters crisp against the whitewashed walls. In the small courtyard sheltered from the wind, a woman with short salt-and-pepper hair is patiently repainting old wooden buoys set on a workbench.",
          },
          {
            text: "Inès hésite à la grille, puis lance doucement : « Bonjour… Est-ce que vous seriez Solène Kervella ? » La femme pose son pinceau, essuie ses mains sur son tablier et la dévisage avec surprise. « C’est bien moi, répond-elle. Mais nous ne nous connaissons pas, si ? » Alors Inès se présente comme la petite-fille d’Odette et lui tend en silence les trois cartes postales de 1978.",
            english:
              "Inès hesitates at the gate, then calls out softly: “Hello… Would you happen to be Solène Kervella?” The woman sets down her brush, wipes her hands on her apron, and studies her with surprise. “That’s me,” she replies. “We don’t know each other, do we?” Then Inès introduces herself as Odette’s granddaughter and silently holds out the three postcards from 1978.",
          },
          {
            text: "En reconnaissant l’écriture, Solène porte une main à sa bouche et reste muette un long moment. Ses yeux brillent d’une émotion qu’elle ne cherche pas à cacher. « Odette… murmure-t-elle. J’ai cru pendant des années qu’elle m’avait oubliée en partant à la ville. » Elle invite aussitôt Inès à entrer dans la cuisine, où la bouilloire chauffe déjà et où un far breton aux pruneaux achève de tiédir sur la table.",
            english:
              "Recognizing the handwriting, Solène raises a hand to her mouth and stays speechless for a long moment. Her eyes shine with an emotion she makes no effort to hide. “Odette…” she whispers. “For years I thought she had forgotten me when she left for the city.” She immediately invites Inès into the kitchen, where the kettle is already warming and a Breton prune custard cake is cooling on the table.",
          },
          {
            text: "Pendant deux heures, autour de deux bols de cidre tiède, Solène raconte leur été de vingt ans : les tempêtes observées depuis la lanterne du phare, les chansons sur la cale et l’amitié lumineuse qui les unissait. Quand Inès reprend le chemin du retour au crépuscule, le phare s’allume derrière elle. Elle sait que sa grand-mère aurait souri : même quarante ans plus tard, les promesses d’un jour de grand vent finissent toujours par arriver à bon port.",
            english:
              "For two hours, over two bowls of warm cider, Solène recounts their twentieth summer: storms watched from the lighthouse lantern, songs on the slipway, and the luminous friendship that bound them. When Inès heads back at dusk, the lighthouse beam switches on behind her. She knows her grandmother would have smiled: even forty years later, promises made on a windy day always find their way safely to shore.",
          },
        ],
        glossary: [
          { word: "la chaux", meaning: "limewash, whitewash" },
          { word: "poivre et sel", meaning: "salt-and-pepper (hair)" },
          { word: "dévisager", meaning: "to look closely at, study someone’s face" },
          { word: "le far breton", meaning: "traditional Breton custard cake (often with prunes)" },
          { word: "arriver à bon port", meaning: "to arrive safely (lit. reach a good harbor)" },
        ],
      },
    ],
  },

  // =========================================================================
  // SHORT READS (6 standalone pieces, 3–4 paragraphs each)
  // =========================================================================
  {
    id: "fr-short-boulangerie",
    language: "FR",
    format: "short",
    title: "Le matin à la boulangerie",
    englishTitle: "Morning at the Bakery",
    levelBadge: "Easy (A2)",
    readTimeLabel: "3 min",
    blurb:
      "At seven-fifteen in the morning, the warm smell of fresh yeast and crispy crust turns a sleepy street into a neighborhood ritual.",
    chapters: [
      {
        title: "Le matin à la boulangerie",
        subtitle: "Morning at the Bakery",
        paragraphs: [
          {
            text: "À sept heures et quart, la rue est encore calme et l’air pique légèrement les joues. Pourtant, dès le coin de la place, une odeur chaude de beurre et de pain doré flotte déjà sur le trottoir. Les vitres de la boulangerie sont couvertes d’un peu de buée, comme un signe discret que la première fournée vient tout juste de sortir du four.",
            english:
              "At seven-fifteen, the street is still quiet and the air stings your cheeks just a little. Yet right from the corner of the square, a warm scent of butter and golden bread is already drifting along the sidewalk. The bakery windows are veiled with a touch of steam, a quiet sign that the first batch has just come out of the oven.",
          },
          {
            text: "À l’intérieur, trois ou quatre habitués font déjà la queue dans une ambiance douce et réveillée. On entend le froissement du papier blanc, le bruit rapide de la caisse et les « Bonjour, vous avez bien dormi ? » échangés avec le sourire. Derrière le comptoir, la boulangère connaît les préférences de presque tout le monde : deux croissants pour le voisin du troisième, une brioche tranchée pour Madame Leroy.",
            english:
              "Inside, three or four regulars are already standing in line in a gentle, waking-up atmosphere. You hear the rustle of white wrapping paper, the brisk clink of the register, and “Good morning, did you sleep well?” exchanged with a smile. Behind the counter, the baker knows almost everyone’s favorite order: two croissants for the third-floor neighbor, a sliced brioche for Madame Leroy.",
          },
          {
            text: "Quand vient mon tour, je prononce la petite phrase rituelle : « Une tradition bien cuite, s’il vous plaît, et un pain au chocolat. » La baguette qu’elle me tend est encore si chaude qu’elle réchauffe mes doigts à travers la feuille de papier. Sa croûte craque légèrement, couleur noisette, exactement comme je l’aime.",
            english:
              "When my turn comes, I say the little ritual phrase: “One well-baked tradition baguette, please, and a pain au chocolat.” The baguette she hands me is still so hot that it warms my fingers right through the sheet of paper. Its crust crackles lightly, hazelnut-brown, just the way I like it.",
          },
          {
            text: "Sur le chemin du retour, il est presque impossible de résister. Avant même d’arriver devant ma porte, je casse doucement le quignon, ce petit bout croustillant qui ne survit jamais au trajet. Le goût simple du pain chaud et de la farine suffit à donner au reste de la journée une allure beaucoup plus douce.",
            english:
              "On the walk home, it is almost impossible to resist. Even before reaching my front door, I gently snap off the quignon, that crispy end piece that never survives the trip home. The simple taste of warm bread and flour is enough to give the rest of the day a much gentler start.",
          },
        ],
        glossary: [
          { word: "la fournée", meaning: "a batch (of bread or pastries from the oven)" },
          { word: "faire la queue", meaning: "to stand in line, queue up" },
          { word: "un habitué", meaning: "a regular customer" },
          { word: "bien cuite", meaning: "well-baked, dark and crusty (for a baguette)" },
          { word: "le quignon", meaning: "the crispy heel / end piece of a baguette" },
        ],
      },
    ],
  },

  {
    id: "fr-short-marche",
    language: "FR",
    format: "short",
    title: "Le marché du samedi matin",
    englishTitle: "The Saturday Morning Market",
    levelBadge: "Easy (A2)",
    readTimeLabel: "3 min",
    blurb:
      "Striped awnings, fragrant peaches, a sliver of aged comté on the tip of a knife, and a basket that always grows heavier than planned.",
    chapters: [
      {
        title: "Le marché du samedi matin",
        subtitle: "The Saturday Morning Market",
        paragraphs: [
          {
            text: "Chaque samedi matin, la petite place du quartier se transforme complètement. Dès huit heures, les commerçants installent leurs auvents rayés rouge et blanc, alignent des caisses en bois et écrivent les prix du jour à la craie sur des ardoises. On y vient avec un grand panier en osier, une liste très courte, et la certitude presque absolue d’acheter deux fois plus que prévu.",
            english:
              "Every Saturday morning, the little neighborhood square transforms completely. Starting at eight o’clock, the vendors set up their red-and-white striped awnings, line up wooden crates, and write the day’s prices in chalk on small slates. You arrive with a big wicker basket, a very short shopping list, and the near certainty of buying twice as much as planned.",
          },
          {
            text: "Les couleurs et les parfums se mêlent à chaque pas. Sur le premier étal, des tomates charnues brillent à côté de bottes de basilic frais et de barquettes de fraises qui embaument toute l’allée. Un peu plus loin, le maraîcher appelle les passants d’une voix joyeuse : « Goûtez mes pêches, elles sont sucrées comme du miel ! »",
            english:
              "Colors and scents blend together at every step. On the first stall, plump tomatoes shine beside bunches of fresh basil and punnets of strawberries perfuming the whole aisle. A little further on, the vegetable grower calls out cheerfully to passersby: “Try my peaches, they’re sweet as honey!”",
          },
          {
            text: "Mon arrêt préféré reste toujours le camion du fromager. Avant même que je choisisse, il coupe une fine lamelle de comté affiné et me la tend au bout de son couteau. « Celui-ci a dix-huit mois, il a un petit goût de noisette », précise-t-il en souriant. Impossible de repartir sans un morceau, accompagné d’un petit chèvre frais enveloppé dans du papier ciré.",
            english:
              "My favorite stop is always the cheesemonger’s van. Before I even choose, he slices a thin sliver of aged comté and offers it to me on the tip of his knife. “This one is eighteen months old, it has a hint of hazelnut,” he adds with a smile. It is impossible to walk away without a wedge, along with a small fresh goat cheese wrapped in waxed paper.",
          },
          {
            text: "Vers onze heures, le panier devient lourd et un bouquet de tournesols dépasse joyeusement sur le côté. Avant de rentrer cuisiner, je m’accorde un quart d’heure à la terrasse du café d’en face. Un petit expresso à la main, j’observe les voisins qui se croisent, s’arrêtent pour bavarder et repartent les bras chargés des promesses du week-end.",
            english:
              "Around eleven o’clock, the basket grows heavy and a bunch of sunflowers pokes out cheerfully from the side. Before heading home to cook, I treat myself to a quarter of an hour on the terrace of the café across the square. With a small espresso in hand, I watch neighbors cross paths, stop to chat, and head off with their arms full of the weekend’s promises.",
          },
        ],
        glossary: [
          { word: "un étal", meaning: "a market stall / display table" },
          { word: "une barquette", meaning: "a small punnet or tray (for berries, tomatoes)" },
          { word: "embaumer", meaning: "to fill the air with a delicious scent" },
          { word: "le maraîcher", meaning: "market gardener, local produce grower" },
          { word: "affiné", meaning: "aged, matured (of cheese)" },
          { word: "bavarder", meaning: "to chat, gossip amiably" },
        ],
      },
    ],
  },

  {
    id: "fr-short-bouquiniste",
    language: "FR",
    format: "short",
    title: "Les boîtes vertes de la Seine",
    englishTitle: "The Green Bookstalls Along the Seine",
    levelBadge: "Steady (B1)",
    readTimeLabel: "3 min",
    blurb:
      "When the padlocks open along the stone parapets of Paris, the iconic green boxes reveal yellowed novels, old engravings, and quiet discoveries.",
    chapters: [
      {
        title: "Les boîtes vertes de la Seine",
        subtitle: "The Green Bookstalls Along the Seine",
        paragraphs: [
          {
            text: "Dès que le ciel s’éclaircit au-dessus de Paris, un cliquetis familier parcourt les quais de la Seine. L’un après l’autre, les bouquinistes ouvrent leurs cadenas, soulèvent les lourds couvercles métalliques et dévoilent leurs trésors accrochés au parapet de pierre. Peintes d’un vert sombre surnommé « vert wagon », ces boîtes forment ensemble la plus belle librairie à ciel ouvert du monde.",
            english:
              "As soon as the sky clears over Paris, a familiar metallic clicking ripples along the banks of the Seine. One after another, the bouquinistes unlock their padlocks, lift the heavy metal lids, and reveal their treasures fastened to the stone parapet. Painted a deep green nicknamed “railcar green,” these boxes together form the loveliest open-air bookshop in the world.",
          },
          {
            text: "On ne vient pas ici avec une idée trop précise. Tout le plaisir consiste justement à chiner au hasard. Entre des romans de poche aux pages jaunies et des éditions reliées du siècle dernier, on tombe sur des affiches de cinéma anciennes, des cartes géographiques dépliantes et des gravures représentant un Paris disparu. Chaque couvercle ouvert ressemble à un petit cabinet de curiosités.",
            english:
              "You don’t come here with too fixed an idea in mind. The whole pleasure lies precisely in browsing at random. Between paperbacks with yellowed pages and bound editions from the last century, you stumble across vintage film posters, fold-out maps, and engravings depicting a vanished Paris. Each raised lid looks like a little cabinet of curiosities.",
          },
          {
            text: "Les vendeurs, eux, ne pressent jamais personne. Certains lisent tranquillement sur un tabouret pliant, une écharpe nouée autour du cou. D’autres engagent volontiers la conversation dès qu’ils voient un passant s’attarder sur un auteur qu’ils admirent. Si vous cherchez un recueil introuvable, il suffit parfois de poser la question : ils savent souvent quel collègue, deux ponts plus loin, le garde au fond de sa troisième boîte.",
            english:
              "The booksellers themselves never rush anyone. Some read quietly on a folding stool, a scarf looped around their neck. Others gladly strike up a conversation as soon as they see a passerby linger over an author they admire. If you’re searching for an out-of-print collection, sometimes all it takes is asking: they often know which colleague, two bridges down, keeps it tucked in the back of a third box.",
          },
          {
            text: "En fin d’après-midi, la lumière oblique dore les tours de Notre-Dame tandis qu’une péniche glisse lentement sur le fleuve en contrebas. On repart souvent avec un livre modeste, à peine payé quelques euros, qui porte encore sur la première page une dédicace oubliée de 1962. C’est la magie discrète des quais : offrir une seconde vie aux histoires qui n’attendaient qu’un nouveau lecteur.",
            english:
              "In the late afternoon, the slanting light gilds the towers of Notre-Dame while a barge glides slowly along the river below. You often walk away with a modest book, costing barely a few euros, still bearing a forgotten dedication from 1962 on its flyleaf. That is the quiet magic of the embankments: giving a second life to stories that were only waiting for a new reader.",
          },
        ],
        glossary: [
          { word: "un cadenas", meaning: "a padlock" },
          { word: "chiner", meaning: "to hunt for secondhand treasures, browse flea markets or stalls" },
          { word: "jauni", meaning: "yellowed (with age)" },
          { word: "s’attarder", meaning: "to linger, dwell on" },
          { word: "une péniche", meaning: "a river barge, houseboat" },
          { word: "en contrebas", meaning: "down below, at a lower level" },
        ],
      },
    ],
  },

  {
    id: "fr-short-dimanche",
    language: "FR",
    format: "short",
    title: "Un dimanche sans téléphone",
    englishTitle: "A Sunday Without a Phone",
    levelBadge: "Steady (B1)",
    readTimeLabel: "3 min",
    blurb:
      "Slipping a switched-off phone into a kitchen drawer feels odd for the first hour, until Sunday suddenly stretches wide and peaceful.",
    chapters: [
      {
        title: "Un dimanche sans téléphone",
        subtitle: "A Sunday Without a Phone",
        paragraphs: [
          {
            text: "Dimanche matin, à neuf heures, j’ai pris une décision presque révolutionnaire : j’ai éteint mon téléphone et je l’ai rangé au fond d’un tiroir de la cuisine, sous les torchons. Depuis des semaines, j’avais l’impression que mes week-ends filaient à toute vitesse, découpés en dizaines de messages, d’alertes et de vidéos regardées machinalement. J’avais simplement envie de retrouver le goût d’une journée entière, sans interruption.",
            english:
              "On Sunday morning at nine o’clock, I made an almost revolutionary decision: I turned off my phone and tucked it at the back of a kitchen drawer, underneath the dish towels. For weeks, I had felt my weekends slipping by at breakneck speed, chopped into dozens of messages, alerts, and videos watched on autopilot. I simply wanted to recapture the feeling of a whole day, uninterrupted.",
          },
          {
            text: "La première heure, je dois l’avouer, a été étrangement comique. Trois fois de suite, ma main droite s’est posée sur la table à la recherche d’un écran absent, comme un vieux réflexe tenace. En préparant le café, je me suis demandé quel temps il ferait l’après-midi, avant de sourire et d’ouvrir tout simplement la fenêtre pour regarder le ciel par moi-même.",
            english:
              "The first hour, I have to admit, was oddly comical. Three times in a row, my right hand reached across the table in search of a missing screen, like a stubborn old habit. While making coffee, I wondered what the weather would be like in the afternoon, before smiling and simply opening the window to look at the sky for myself.",
          },
          {
            text: "Puis, peu à peu, quelque chose s’est desserré. Sans notifications à portée de main, le temps s’est mis à couler plus lentement, presque avec générosité. J’ai lu trois chapitres d’un roman sans vérifier l’heure une seule fois, j’ai épluché des légumes pour une soupe en écoutant la radio, et j’ai même pris le temps d’observer les taches de soleil se déplacer doucement sur le parquet.",
            english:
              "Then, little by little, something loosened. Without notifications within arm’s reach, time began to flow more slowly, almost generously. I read three chapters of a novel without checking the clock once, peeled vegetables for soup while listening to the radio, and even took the time to watch patches of sunlight drift slowly across the floorboards.",
          },
          {
            text: "Le soir venu, lorsque j’ai enfin rallumé l’appareil, aucune urgence du monde ne m’avait attendu, seulement quelques nouvelles d’amis qui pouvaient parfaitement patienter jusqu’au lundi. Je me suis rendu compte que l’ennui léger que nous fuyons toute la semaine est en réalité un luxe précieux: c’est l’espace silencieux où nos idées respirent enfin.",
            english:
              "When evening came and I finally switched the device back on, no global emergency had been waiting for me, only a few messages from friends that could easily wait until Monday. I realized that the mild boredom we run from all week is actually a precious luxury: it is the quiet space where our thoughts finally get to breathe.",
          },
        ],
        glossary: [
          { word: "filer à toute vitesse", meaning: "to fly by at top speed" },
          { word: "à portée de main", meaning: "within arm’s reach, close at hand" },
          { word: "éplucher", meaning: "to peel (vegetables or fruit)" },
          { word: "se rendre compte", meaning: "to realize" },
          { word: "l’ennui", meaning: "boredom (also: trouble, bother in the plural)" },
        ],
      },
    ],
  },

  {
    id: "fr-short-cinema",
    language: "FR",
    format: "short",
    title: "La petite salle de quartier",
    englishTitle: "The Neighborhood Cinema",
    levelBadge: "Steady (B1)",
    readTimeLabel: "4 min",
    blurb:
      "Red velvet seats that creak softly, no booming ads, and the quiet companionship of strangers sharing a rainy Tuesday night film.",
    chapters: [
      {
        title: "La petite salle de quartier",
        subtitle: "The Neighborhood Cinema",
        paragraphs: [
          {
            text: "À deux rues du métro, coincée entre une pharmacie et un fleuriste, survit une petite salle de cinéma d’art et d’essai qui semble avoir échappé au temps. Sa façade ne clignote pas. On y trouve seulement trois vitrines en bois où les affiches sont changées à la main chaque mercredi matin. Quand il pleut le mardi soir, il n’existe à mes yeux aucun refuge plus accueillant.",
            english:
              "Two streets from the metro, wedged between a pharmacy and a florist, a small independent art-house cinema survives as though it had slipped outside of time. Its facade doesn’t flash with neon. There are only three wooden display cases where the posters are changed by hand every Wednesday morning. When it rains on a Tuesday evening, there is in my eyes no more welcoming shelter.",
          },
          {
            text: "Au guichet, une femme aux lunettes colorées déchire encore des billets en papier épais et glisse parfois un petit commentaire complice sur le film du soir : « Vous verrez, la musique est magnifique. » Ici, pas de grands seaux de pop-corn bruyants ni vingt minutes de publicités assourdissantes. On descend cinq marches vers une salle modeste aux fauteuils de velours rouge qui craquent doucement lorsqu’on s’y installe.",
            english:
              "At the ticket booth, a woman in colorful glasses still tears thick paper tickets and occasionally slips in a warm aside about the evening’s film: “You’ll see, the score is wonderful.” Here, there are no giant noisy tubs of popcorn and no twenty minutes of deafening commercials. You walk down five steps into a modest auditorium of red velvet seats that creak softly as you settle in.",
          },
          {
            text: "Dans le public, on reconnaît des visages familiers : un couple de retraités fidèles au troisième rang, deux étudiants qui chuchotent en feuilletant le programme du mois, et quelques spectateurs venus seuls, comme moi. Lorsque les appliques murales s’éteignent lentement, un silence attentif descend sur la salle. Partager l’obscurité avec trente inconnus crée une camaraderie étrange et très douce : on rit au même instant, on retient son souffle ensemble.",
            english:
              "In the audience, you recognize familiar faces: a retired couple loyal to the third row, two students whispering as they flip through the month’s program, and a few moviegoers who came alone, like me. When the wall sconces dim slowly, an attentive hush settles over the room. Sharing the dark with thirty strangers creates a strange, gentle camaraderie: you laugh at the exact same beat, you hold your breath together.",
          },
          {
            text: "À la fin de la séance, presque personne ne se précipite vers la sortie avant la dernière note du générique. Quand les lumières reviennent enfin, on cligne un peu des yeux en retrouvant la réalité, encore à moitié habité par les images qui viennent de défiler. Dehors, les trottoirs brillent sous les lampadaires, et la ville ordinaire paraît soudain un peu plus cinématographique.",
            english:
              "At the end of the screening, almost no one rushes for the exit before the final note of the credits. When the lights finally come back up, you blink a little returning to reality, still half inhabited by the images that have just unfolded. Outside, the sidewalks gleam under the streetlights, and the ordinary city suddenly looks a little more cinematic.",
          },
        ],
        glossary: [
          { word: "d’art et d’essai", meaning: "independent / art-house (cinema)" },
          { word: "le guichet", meaning: "ticket booth, box-office window" },
          { word: "le fauteuil", meaning: "cinema seat, armchair" },
          { word: "la séance", meaning: "a movie screening / showing (false friend)" },
          { word: "le générique", meaning: "opening or closing credits of a film" },
          { word: "défiler", meaning: "to roll past, unfold sequentially" },
        ],
      },
    ],
  },

  {
    id: "fr-short-savoie",
    language: "FR",
    format: "short",
    title: "Première neige en Savoie",
    englishTitle: "First Snow in Savoie",
    levelBadge: "Stretch (B1+)",
    readTimeLabel: "4 min",
    blurb:
      "Before even opening the wooden shutters, an unmistakable hushed silence announces that winter has quietly arrived over the Savoie valley.",
    chapters: [
      {
        title: "Première neige en Savoie",
        subtitle: "First Snow in Savoie",
        paragraphs: [
          {
            text: "Avant même d’ouvrir les volets, on devine qu’il a neigé pendant la nuit. Ce n’est pas un bruit qui nous réveille, mais au contraire une qualité de silence tout à fait particulière : un calme feutré, profond, comme si quelqu’un avait posé une couverture de laine épaisse sur toute la vallée. Par les fentes du bois filtre une clarté blanche et inhabituelle qui fait pâlir les murs du chalet.",
            english:
              "Even before opening the shutters, you can tell it snowed during the night. It isn’t a sound that wakes you, but rather an unmistakable quality of silence: a muffled, deep stillness, as if someone had laid a thick wool blanket across the entire valley. Through the slits in the wood filters an unusual white brightness that turns the chalet walls pale.",
          },
          {
            text: "D’un geste vif, je pousse les deux battants et l’air glacé s’engouffre dans la chambre. Au-dehors, le paysage de la veille a disparu sous une neige fraîche et intacte qui s’étend à perte de vue. Les branches des épicéas ploient doucement sous leur charge poudreuse, tandis qu’au fond du hameau, de minces rubans de fumée montent tout droit des cheminées dans un ciel d’un bleu presque minéral.",
            english:
              "With a brisk push, I swing open both shutters and the icy air rushes into the bedroom. Outside, yesterday’s landscape has vanished beneath fresh, untouched snow stretching as far as the eye can see. The spruce boughs bow gently under their powdery load, while down in the hamlet, slender ribbons of woodsmoke rise straight from the chimneys into an almost mineral-blue sky.",
          },
          {
            text: "Impossible de résister à l’appel de cette matinée en suspens. J’enfile un gros pull en laine, un bonnet et mes bottes fourrées pour descendre jusqu’à la fontaine du village. À chaque pas, la neige sèche crisse nettement sous mes semelles, seul son dans cet immense décor immobile. Sur le rebord du lavoir, le givre dessine des fougères de cristal autour d’un mince filet d’eau qui refuse encore de geler.",
            english:
              "It is impossible to resist the call of this suspended morning. I pull on a chunky wool sweater, a knit hat, and my fleece-lined boots to walk down to the village fountain. With each step, the dry snow crunches crisply beneath my soles, the only sound in this vast, still setting. Along the edge of the stone washhouse, frost traces crystal ferns around a slender trickle of water that still refuses to freeze.",
          },
          {
            text: "De retour au chalet, les joues brûlantes de froid, je me blottis près du poêle où craquent déjà deux bûches de hêtre. Mes mains se réchauffent lentement autour d’un grand bol de chocolat chaud, pendant que de nouveaux flocons recommencent à tournoyer devant la fenêtre. L’hiver vient officiellement de prendre ses quartiers en Savoie, et, étrangement, on lui souhaite la bienvenue de bon cœur.",
            english:
              "Back at the chalet, cheeks tingling from the cold, I curl up beside the stove where two beech logs are already crackling. My hands warm slowly around a big mug of hot chocolate, while fresh snowflakes begin to swirl once more outside the window. Winter has officially taken up residence in Savoie, and, strangely enough, you find yourself welcoming it wholeheartedly.",
          },
        ],
        glossary: [
          { word: "feutré", meaning: "muffled, hushed, soft" },
          { word: "s’engouffrer", meaning: "to rush in, sweep into" },
          { word: "à perte de vue", meaning: "as far as the eye can see" },
          { word: "crisser", meaning: "to crunch, squeak (like boots on fresh snow)" },
          { word: "le givre", meaning: "frost, rime" },
          { word: "se blottir", meaning: "to curl up, snuggle close" },
        ],
      },
    ],
  },
];
