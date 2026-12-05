import type { LessonRecap } from "./lesson-recaps";

export const DEFI_LESSON_RECAPS: Record<string, LessonRecap> = {
  // ==================== Défi 2 (A2) — 8 Units × 4 Construire Lessons ====================
  "defi-2-1": {
    unitId: "defi-2-1",
    grammarPoints: [
      {
        pattern: "Les pronoms relatifs simples (qui, que, où)",
        summary: "Connect two clauses cleanly without repeating the noun: qui = subject (followed by a verb), que = direct object (followed by subject + verb), où = place or time.",
        examples: [
          { text: "C’est une application qui aide à donner des objets.", translation: "It's an app that helps give items away." },
          { text: "L’objet que j’ai acheté vient du marché où je vais le dimanche.", translation: "The item I bought comes from the market where I go on Sundays." },
        ],
      },
      {
        pattern: "Le comparatif (plus / moins / aussi ... que) et le verbe jeter",
        summary: "Compare qualities (plus/moins/aussi + adj.), quantities (plus de / moins de / autant de + noun), or actions, and watch the doubled-t stem of jeter (je jette / nous jetons).",
        examples: [
          { text: "Réparer coûte moins cher que d’acheter neuf. Je ne jette plus mes vieux appareils.", translation: "Repairing costs less than buying new. I no longer throw away my old devices." },
        ],
        formation: {
          rule: "Watch the two key irregular comparatives:",
          rows: [
            { label: "bon → meilleur(e)(s)", value: "Ce produit durable est meilleur que l’autre. (never plus bon)" },
            { label: "bien → mieux", value: "On consomme mieux en achetant local. (never plus bien)" },
          ],
        },
      },
      {
        pattern: "Les pronoms démonstratifs (celui, celle, ceux, celles)",
        summary: "Point back to a previously named noun without repeating it, paired with -ci / -là, de + noun, or a relative pronoun (celui qui / celle que).",
        examples: [
          { text: "Tu préfères ce bloc-notes ou celui qui est effaçable ?", translation: "Do you prefer this notebook or the erasable one?" },
          { text: "Ces inventions sont utiles, surtout celles du quotidien.", translation: "These inventions are useful, especially the everyday ones." },
        ],
      },
      {
        pattern: "Le passé composé (rappel : être vs avoir et accords)",
        summary: "Recount completed past actions and inventions. With être (movement + pronominal verbs), the past participle agrees with the subject. With avoir, it agrees only with a preceding COD.",
        examples: [
          { text: "Jean-Louis Orengo a créé un couvert trois-en-un qui est vite devenu célèbre.", translation: "Jean-Louis Orengo created a 3-in-1 utensil that quickly became famous." },
          { text: "Les objets qu’elle a recyclés ont été exposés au salon.", translation: "The objects she recycled were exhibited at the fair." },
        ],
        formation: {
          rule: "Check auxiliary first, then add -e (fem.) and/or -s (pl.) when agreement applies:",
          rows: [
            { label: "Auxiliary être", value: "Always matches subject: elle est allée, ils sont venus" },
            { label: "Auxiliary avoir", value: "No agreement unless COD comes BEFORE verb: les photos que j’ai prises" },
          ],
          irregulars: "Pronominal verbs don't agree if followed by a direct object: Elle s’est lavé les mains.",
        },
      },
    ],
  },

  "defi-2-2": {
    unitId: "defi-2-2",
    grammarPoints: [
      {
        pattern: "Le superlatif (le / la / les plus ... de)",
        summary: "Express the top or bottom extreme within a group when comparing health habits, remedies, or everyday ideas.",
        examples: [
          { text: "Le sommeil est le meilleur remède contre la fatigue.", translation: "Sleep is the best remedy for fatigue." },
          { text: "C’est la maladie la plus fréquente en hiver.", translation: "It's the most common illness in winter." },
        ],
        relatedLessons: [{ label: "Comparatif", unitId: "defi-2-1", unitCode: "Défi 2 U1" }],
      },
      {
        pattern: "Expliquer une maladie et des symptômes (avoir mal à, se sentir)",
        summary: "Describe symptoms at the doctor using avoir mal au / à la / à l’ / aux + body part, avoir de la fièvre, and être enrhumé(e).",
        examples: [
          { text: "J’ai mal à la gorge et j’ai de la fièvre depuis hier soir.", translation: "I have a sore throat and a fever since last night." },
        ],
      },
      {
        pattern: "L’interrogation totale et partielle (est-ce que, inversion, mots interrogatifs)",
        summary: "Ask yes/no questions (rising intonation, est-ce que, or subject-verb inversion) and open questions with où, quand, comment, pourquoi, combien, quel(le).",
        examples: [
          { text: "Avez-vous essayé la musicothérapie ? Depuis quand avez-vous mal au dos ?", translation: "Have you tried music therapy? Since when have you had back pain?" },
        ],
      },
      {
        pattern: "Les pronoms COI (me, te, lui, nous, vous, leur)",
        summary: "Replace an indirect person introduced by à (parler à, conseiller à, téléphoner à, prescrire à). lui works for both him and her!",
        examples: [
          { text: "Le médecin lui prescrit un comprimé matin, midi et soir.", translation: "The doctor prescribes them a tablet morning, noon, and night." },
          { text: "Mes amis stressent beaucoup : je leur conseille la méditation.", translation: "My friends are very stressed: I recommend meditation to them." },
        ],
      },
    ],
  },

  "defi-2-3": {
    unitId: "defi-2-3",
    grammarPoints: [
      {
        pattern: "Le pronom EN et exprimer la progression (de plus en plus / de moins en moins)",
        summary: "Use en to replace de + noun or quantities (tu manges des épices ? oui, j’en mets un peu), and de plus en plus / de moins en moins to describe evolving food trends.",
        examples: [
          { text: "Des plats faits maison ? J’en prépare de plus en plus souvent.", translation: "Homemade dishes? I prepare them more and more often." },
        ],
      },
      {
        pattern: "Les pronoms interrogatifs (lequel, laquelle, lesquels, lesquelles)",
        summary: "Ask “which one(s)?” matching the gender and number of the dish, ingredient, or recipe already mentioned.",
        examples: [
          { text: "Parmi ces deux recettes camerounaises, laquelle préfères-tu ?", translation: "Between these two Cameroonian recipes, which one do you prefer?" },
        ],
      },
      {
        pattern: "L’impératif (rappel) et la place des pronoms",
        summary: "In affirmative commands, pronouns go AFTER the verb with a hyphen (me → moi, te → toi, mangez-en !). In negative commands, they stay BEFORE the verb.",
        examples: [
          { text: "Goûtez ce plat et ajoutez-y un peu de sel ! Ne le faites pas trop cuire.", translation: "Taste this dish and add a little salt to it! Don't overcook it." },
        ],
        formation: {
          rule: "Take the present tense tu, nous, and vous forms and drop the subject pronoun. For -er verbs (and aller), drop the final -s on the tu form (except before en/y):",
          exampleVerb: "tourner → tourne / tournons / tournez",
          rows: [
            { label: "tu (-er verbs)", value: "tu tournes → Tourne ! (keep -s before en/y: Manges-en !)" },
            { label: "nous / vous", value: "Tournons ! / Tournez !" },
          ],
          irregulars: "être (sois, soyons, soyez), avoir (aie, ayons, ayez), savoir (sache, sachons, sachez).",
        },
      },
      {
        pattern: "Donner un avis (trouver que, penser que) et adverbes d’intensité",
        summary: "Qualify flavors, textures, and dining habits using je trouve que / je pense que + indicatif and intensity adverbs (un peu, assez, très, vraiment, trop).",
        examples: [
          { text: "Je trouve que cette sauce est assez épicée mais vraiment délicieuse.", translation: "I find this sauce quite spicy yet truly delicious." },
        ],
      },
    ],
  },

  "defi-2-4": {
    unitId: "defi-2-4",
    grammarPoints: [
      {
        pattern: "Le futur simple",
        summary: "Talk about future sports events, training plans, and predictions.",
        examples: [
          { text: "L’année prochaine, je courrai un semi-marathon et nous irons au stade.", translation: "Next year, I'll run a half-marathon and we'll go to the stadium." },
        ],
        formation: {
          rule: "Keep the full infinitive (drop final -e for -re verbs) as the stem, then add the futur endings (-ai, -as, -a, -ons, -ez, -ont):",
          exampleVerb: "parler → stem: parler- | prendre → drop -e → stem: prendr-",
          rows: [
            { label: "je", value: "parlerai (-ai)" },
            { label: "tu", value: "parleras (-as)" },
            { label: "il / elle / on", value: "parlera (-a)" },
            { label: "nous", value: "parlerons (-ons)" },
            { label: "vous", value: "parlerez (-ez)" },
            { label: "ils / elles", value: "parleront (-ont)" },
          ],
          irregularTables: [
            {
              verb: "être",
              rows: [
                { label: "je", value: "serai" },
                { label: "tu", value: "seras" },
                { label: "il / elle / on", value: "sera" },
                { label: "nous", value: "serons" },
                { label: "vous", value: "serez" },
                { label: "ils / elles", value: "seront" },
              ],
            },
            {
              verb: "avoir",
              rows: [
                { label: "j’", value: "aurai" },
                { label: "tu", value: "auras" },
                { label: "il / elle / on", value: "aura" },
                { label: "nous", value: "aurons" },
                { label: "vous", value: "aurez" },
                { label: "ils / elles", value: "auront" },
              ],
            },
            {
              verb: "aller",
              rows: [
                { label: "j’", value: "irai" },
                { label: "tu", value: "iras" },
                { label: "il / elle / on", value: "ira" },
                { label: "nous", value: "irons" },
                { label: "vous", value: "irez" },
                { label: "ils / elles", value: "iront" },
              ],
            },
            {
              verb: "faire",
              rows: [
                { label: "je", value: "ferai" },
                { label: "tu", value: "feras" },
                { label: "il / elle / on", value: "fera" },
                { label: "nous", value: "ferons" },
                { label: "vous", value: "ferez" },
                { label: "ils / elles", value: "feront" },
              ],
            },
            {
              verb: "pouvoir",
              rows: [
                { label: "je", value: "pourrai" },
                { label: "tu", value: "pourras" },
                { label: "il / elle / on", value: "pourra" },
                { label: "nous", value: "pourrons" },
                { label: "vous", value: "pourrez" },
                { label: "ils / elles", value: "pourront" },
              ],
            },
            {
              verb: "vouloir",
              rows: [
                { label: "je", value: "voudrai" },
                { label: "tu", value: "voudras" },
                { label: "il / elle / on", value: "voudra" },
                { label: "nous", value: "voudrons" },
                { label: "vous", value: "voudrez" },
                { label: "ils / elles", value: "voudront" },
              ],
            },
            {
              verb: "venir",
              rows: [
                { label: "je", value: "viendrai" },
                { label: "tu", value: "viendras" },
                { label: "il / elle / on", value: "viendra" },
                { label: "nous", value: "viendrons" },
                { label: "vous", value: "viendrez" },
                { label: "ils / elles", value: "viendront" },
              ],
            },
            {
              verb: "voir",
              rows: [
                { label: "je", value: "verrai" },
                { label: "tu", value: "verras" },
                { label: "il / elle / on", value: "verra" },
                { label: "nous", value: "verrons" },
                { label: "vous", value: "verrez" },
                { label: "ils / elles", value: "verront" },
              ],
            },
          ],
        },
      },
      {
        pattern: "Conseiller, suggérer et la négation complexe (1) (ne... plus / ne... jamais)",
        summary: "Recommend activities (je te conseille de, je te suggère de) and contrast ongoing habits with ne... plus (no longer) and ne... jamais (never).",
        examples: [
          { text: "Je ne prends plus l’ascenseur. Je te conseille de marcher vingt minutes par jour.", translation: "I no longer take the elevator. I advise you to walk twenty minutes a day." },
        ],
      },
      {
        pattern: "Le conditionnel présent (devoir et autres verbes)",
        summary: "Give soft advice (tu devrais, il faudrait), make polite suggestions (on pourrait), or imagine ideals in sports.",
        examples: [
          { text: "Tu devrais t’échauffer avant de courir. On pourrait s’inscrire ensemble.", translation: "You should warm up before running. We could sign up together." },
        ],
        formation: {
          rule: "Take the exact same stem as the futur simple, and add the imparfait endings (-ais, -ais, -ait, -ions, -iez, -aient):",
          exampleVerb: "devoir → futur stem: devr- + imparfait endings",
          rows: [
            { label: "je", value: "devrais (-ais)" },
            { label: "tu", value: "devrais (-ais)" },
            { label: "il / elle / on", value: "devrait (-ait)" },
            { label: "nous", value: "devrions (-ions)" },
            { label: "vous", value: "devriez (-iez)" },
            { label: "ils / elles", value: "devraient (-aient)" },
          ],
          irregularTables: [
            {
              verb: "être",
              rows: [
                { label: "je", value: "serais" },
                { label: "tu", value: "serais" },
                { label: "il / elle / on", value: "serait" },
                { label: "nous", value: "serions" },
                { label: "vous", value: "seriez" },
                { label: "ils / elles", value: "seraient" },
              ],
            },
            {
              verb: "avoir",
              rows: [
                { label: "j’", value: "aurais" },
                { label: "tu", value: "aurais" },
                { label: "il / elle / on", value: "aurait" },
                { label: "nous", value: "aurions" },
                { label: "vous", value: "auriez" },
                { label: "ils / elles", value: "auraient" },
              ],
            },
            {
              verb: "aller",
              rows: [
                { label: "j’", value: "irais" },
                { label: "tu", value: "irais" },
                { label: "il / elle / on", value: "irait" },
                { label: "nous", value: "irions" },
                { label: "vous", value: "iriez" },
                { label: "ils / elles", value: "iraient" },
              ],
            },
            {
              verb: "faire",
              rows: [
                { label: "je", value: "ferais" },
                { label: "tu", value: "ferais" },
                { label: "il / elle / on", value: "ferait" },
                { label: "nous", value: "ferions" },
                { label: "vous", value: "feriez" },
                { label: "ils / elles", value: "feraient" },
              ],
            },
            {
              verb: "pouvoir",
              rows: [
                { label: "je", value: "pourrais" },
                { label: "tu", value: "pourrais" },
                { label: "il / elle / on", value: "pourrait" },
                { label: "nous", value: "pourrions" },
                { label: "vous", value: "pourriez" },
                { label: "ils / elles", value: "pourraient" },
              ],
            },
            {
              verb: "vouloir",
              rows: [
                { label: "je", value: "voudrais" },
                { label: "tu", value: "voudrais" },
                { label: "il / elle / on", value: "voudrait" },
                { label: "nous", value: "voudrions" },
                { label: "vous", value: "voudriez" },
                { label: "ils / elles", value: "voudraient" },
              ],
            },
          ],
        },
        relatedLessons: [{ label: "Imparfait (endings)", unitId: "defi-2-7", unitCode: "Défi 2 U7" }],
      },
      {
        pattern: "La cause (parce que, grâce à), la conséquence (donc, alors) et le but (pour, afin de)",
        summary: "Connect ideas smoothly: parce que + clause / grâce à + positive noun (cause), donc / c’est pour ça que / alors (consequence), and pour / afin de + infinitive (purpose).",
        examples: [
          { text: "Grâce au sport sur ordonnance, il dort mieux, alors il s’entraîne pour garder la forme.", translation: "Thanks to prescribed exercise, he sleeps better, so he trains to stay in shape." },
        ],
      },
    ],
  },

  "defi-2-5": {
    unitId: "defi-2-5",
    grammarPoints: [
      {
        pattern: "Exprimer un souhait et situer dans le futur (quand + futur)",
        summary: "State study goals with j’aimerais / je voudrais / j’espère + infinitif, and use futur simple after quand (never present, unlike English “when I graduate”).",
        examples: [
          { text: "J’espère réussir mon master. Quand je finirai mes études, je travaillerai à l’étranger.", translation: "I hope to pass my master's. When I finish my studies, I'll work abroad." },
        ],
        relatedLessons: [{ label: "Futur simple", unitId: "defi-2-4", unitCode: "Défi 2 U4" }],
      },
      {
        pattern: "Exprimer une condition avec si (si + présent → futur / impératif)",
        summary: "Express realistic conditions about school or career: use the present tense right after si (never futur simple after si!), paired with futur simple, présent, or impératif.",
        examples: [
          { text: "Si tu suis un MOOC cet été, tu amélioreras vite ton CV.", translation: "If you take a MOOC this summer, you'll quickly improve your résumé." },
        ],
        relatedLessons: [{ label: "Hypothèse imaginaire (si + imparfait)", unitId: "defi-3-3", unitCode: "Défi 3 U3" }],
      },
      {
        pattern: "Les moments d’une action (venir de, être en train de, aller + infinitif)",
        summary: "Pinpoint where an action stands in time: venir de + inf. (just did), être en train de + inf. (in the middle of doing), aller + inf. (about to do).",
        examples: [
          { text: "Je viens de terminer le module 2 et je suis en train de réviser pour l’examen.", translation: "I just finished module 2 and I'm currently reviewing for the exam." },
        ],
      },
      {
        pattern: "Exprimer la durée (1) (depuis, pendant, il y a)",
        summary: "Distinguish ongoing duration (depuis + starting point/duration), bounded duration (pendant), and elapsed time ago (il y a + duration).",
        examples: [
          { text: "J’apprends en ligne depuis deux ans. J’ai obtenu mon diplôme il y a six mois.", translation: "I've been learning online for two years. I got my degree six months ago." },
        ],
        relatedLessons: [{ label: "Durée (2) : dès, en, jusqu’à", unitId: "defi-2-7", unitCode: "Défi 2 U7" }],
      },
    ],
  },

  "defi-2-6": {
    unitId: "defi-2-6",
    grammarPoints: [
      {
        pattern: "Exprimer ses émotions (être + adjectif, se sentir, avoir peur de)",
        summary: "Share workplace feelings and well-being using être ravi(e)/stressé(e)/inquiet(ète) de, se sentir épanoui(e), and avoir envie/peur de.",
        examples: [
          { text: "Je me sens beaucoup plus sereine depuis que je fais du télétravail.", translation: "I feel much calmer since I started working remotely." },
        ],
      },
      {
        pattern: "L’obligation, l’interdiction et la permission (devoir, pouvoir, être obligé de, il faut)",
        summary: "Explain workplace rules clearly: il faut / devoir / être obligé de (obligation), il est interdit de / ne pas devoir (prohibition), pouvoir / avoir le droit de (permission).",
        examples: [
          { text: "Ici, on a le droit de choisir ses horaires, mais il est interdit d’envoyer des mails le dimanche.", translation: "Here, you're allowed to choose your hours, but it's forbidden to send emails on Sunday." },
        ],
      },
      {
        pattern: "Le discours rapporté au présent (dire que, expliquer que, répondre que)",
        summary: "Report someone else’s statements in an interview or meeting using a reporting verb + que (or de + infinitif for orders/advice), adjusting pronouns as needed.",
        examples: [
          { text: "La recruteuse explique que le poste commence en septembre et me conseille d’envoyer mon portfolio.", translation: "The recruiter explains that the job starts in September and advises me to send my portfolio." },
        ],
        relatedLessons: [{ label: "Discours rapporté au passé", unitId: "defi-3-6", unitCode: "Défi 3 U6" }],
      },
      {
        pattern: "Le discours rapporté interrogatif (demander si / ce que / où / quand)",
        summary: "Turn direct questions into indirect ones: yes/no questions use si, « qu’est-ce que » becomes ce que, and « qu’est-ce qui » becomes ce qui.",
        examples: [
          { text: "Elle m’a demandé si j’aimais travailler en équipe et ce que je recherchais dans une start-up.", translation: "She asked me if I liked working in a team and what I was looking for in a start-up." },
        ],
      },
    ],
  },

  "defi-2-7": {
    unitId: "defi-2-7",
    grammarPoints: [
      {
        pattern: "L’imparfait (descriptions et habitudes au passé)",
        summary: "Paint background scenery, buildings before renovation, feelings, and repeated past habits (“used to / was doing”).",
        examples: [
          { text: "Autrefois, ce quartier était industriel. Les habitants venaient peu au musée.", translation: "In the past, this neighborhood was industrial. Residents rarely came to the museum." },
        ],
        formation: {
          rule: "Take the nous form in the present tense, drop -ons to get the stem, and add the imparfait endings (-ais, -ais, -ait, -ions, -iez, -aient):",
          exampleVerb: "courir → nous courons → drop -ons → stem: cour-",
          rows: [
            { label: "je", value: "courais (-ais)" },
            { label: "tu", value: "courais (-ais)" },
            { label: "il / elle / on", value: "courait (-ait)" },
            { label: "nous", value: "courions (-ions)" },
            { label: "vous", value: "couriez (-iez)" },
            { label: "ils / elles", value: "couraient (-aient)" },
          ],
          irregularTables: [
            {
              verb: "être",
              rows: [
                { label: "j’", value: "étais" },
                { label: "tu", value: "étais" },
                { label: "il / elle / on", value: "était" },
                { label: "nous", value: "étions" },
                { label: "vous", value: "étiez" },
                { label: "ils / elles", value: "étaient" },
              ],
            },
          ],
        },
      },
      {
        pattern: "Décrire un lieu culturel et situer dans l’espace",
        summary: "Describe architecture, museums, and books while placing elements accurately (au centre, au premier plan, au fond, à gauche de, en face de).",
        examples: [
          { text: "Au centre de la place se trouve une médiathèque lumineuse en verre et en bois.", translation: "In the center of the square stands a bright glass-and-wood media library." },
        ],
      },
      {
        pattern: "Exprimer la durée (2) (dès, en, jusqu’à)",
        summary: "Add precision to time spans: dès (starting right from), en (total time needed to complete something), jusqu’à (up until a deadline).",
        examples: [
          { text: "J’ai lu ce roman en trois jours. La librairie est ouverte dès neuf heures jusqu’à vingt heures.", translation: "I read this novel in three days. The bookstore is open from 9 a.m. until 8 p.m." },
        ],
        relatedLessons: [{ label: "Durée (1) : depuis, pendant, il y a", unitId: "defi-2-5", unitCode: "Défi 2 U5" }],
      },
      {
        pattern: "La négation complexe (2) (ne... rien / personne / aucun) et la restriction (ne... que)",
        summary: "Express total absence (rien = nothing, personne = nobody, aucun(e) + singular noun = not a single) and focus on a single item with ne... que (“only”).",
        examples: [
          { text: "Je ne connais personne ici qui n’aime aucun roman. Moi, je ne lis que des livres de poche.", translation: "I know nobody here who likes no novels at all. Personally, I only read paperbacks." },
        ],
        relatedLessons: [{ label: "Négation complexe (1)", unitId: "defi-2-4", unitCode: "Défi 2 U4" }],
      },
    ],
  },

  "defi-2-8": {
    unitId: "defi-2-8",
    grammarPoints: [
      {
        pattern: "Les adverbes en -ment",
        summary: "Describe how you travel or experience a landscape (tranquillement, facilement, vraiment, prudemment).",
        examples: [
          { text: "Nous avons marché tranquillement le long de la côte.", translation: "We walked peacefully along the coast." },
        ],
        formation: {
          rule: "Take the feminine singular adjective + -ment (or masculine + -ment if it already ends in a vowel):",
          rows: [
            { label: "Standard (fem. + -ment)", value: "lent → lente → lentement, doux → douce → doucement" },
            { label: "Ends in vowel", value: "vrai → vraiment, facile → facilement" },
            { label: "-ant / -ent", value: "courant → couramment, prudent → prudemment" },
          ],
        },
      },
      {
        pattern: "L’alternance passé composé / imparfait (récit de voyage)",
        summary: "Combine imparfait (scenery, weather, ongoing mood) with passé composé (specific events that moved the trip forward).",
        examples: [
          { text: "Il faisait un soleil magnifique quand nous avons découvert ce petit village.", translation: "The sun was shining brightly when we discovered this little village." },
        ],
        relatedLessons: [
          { label: "Imparfait", unitId: "defi-2-7", unitCode: "Défi 2 U7" },
          { label: "Passé composé", unitId: "defi-2-1", unitCode: "Défi 2 U1" },
        ],
      },
      {
        pattern: "Les pronoms Y et EN et la place de l’adjectif",
        summary: "Use y for places/à + thing, en for de + noun/quantities, and remember that short common adjectives (beau, petit, grand, vieux, nouveau) precede the noun while descriptive ones follow it.",
        examples: [
          { text: "Kyoto ? J’y suis allée l’automne dernier et j’en garde un magnifique souvenir.", translation: "Kyoto? I went there last autumn and keep a wonderful memory of it." },
        ],
        relatedLessons: [{ label: "Pronom EN", unitId: "defi-2-3", unitCode: "Défi 2 U3" }],
      },
      {
        pattern: "Le gérondif (en + participe présent)",
        summary: "Show two simultaneous actions by the same subject (“while doing”) or the method (“by doing”).",
        examples: [
          { text: "On découvre vraiment un pays en parlant avec ses habitants.", translation: "You truly discover a country by talking with its locals." },
        ],
        formation: {
          rule: "Take the nous present form, drop -ons, add -ant, and place en in front:",
          exampleVerb: "lire → nous lisons → en lisant | courir → nous courons → en courant",
          rows: [
            { label: "Formula", value: "en + stem (nous présent minus -ons) + -ant" },
          ],
          irregulars: "Only 3 irregulars: être → en étant, avoir → en ayant, savoir → en sachant.",
        },
      },
    ],
  },

  // ==================== Défi 3 (B1) — 9 Units × 4 Construire Lessons ====================
  "defi-3-1": {
    unitId: "defi-3-1",
    grammarPoints: [
      {
        pattern: "L’alternance imparfait et passé composé",
        summary: "Weave childhood memories and family origins by contrasting ongoing atmosphere/habits (imparfait) with decisive past turning points (passé composé).",
        examples: [
          { text: "Il pleuvait doucement quand mes grands-parents ont quitté leur village.", translation: "It was raining softly when my grandparents left their village." },
        ],
        relatedLessons: [{ label: "Alternance PC / imparfait", unitId: "defi-2-8", unitCode: "Défi 2 U8" }],
      },
      {
        pattern: "L’accord du participe passé avec avoir",
        summary: "With avoir, the past participle agrees in gender and number ONLY when the direct object (COD) appears BEFORE the verb (e.g. via que, la/les, or combien de).",
        examples: [
          { text: "Les lettres que ma grand-mère a gardées racontent son parcours.", translation: "The letters that my grandmother kept tell her story." },
        ],
        relatedLessons: [{ label: "Passé composé (rappel)", unitId: "defi-2-1", unitCode: "Défi 2 U1" }],
      },
      {
        pattern: "Parler de ses projets (avoir l’intention de, envisager de) et le futur simple",
        summary: "Express future dreams and relocation plans using avoir l’intention de, envisager de, compter + infinitif alongside the futur simple.",
        examples: [
          { text: "J’envisage de partir un an au Québec et je compterai mes souvenirs en photos.", translation: "I'm considering leaving for Quebec for a year and will count my memories in photos." },
        ],
        relatedLessons: [{ label: "Futur simple", unitId: "defi-2-4", unitCode: "Défi 2 U4" }],
      },
      {
        pattern: "Les pronoms possessifs (le mien, la tienne) et l’opposition (alors que, tandis que)",
        summary: "Avoid repeating possessed nouns with le mien / la mienne / les leurs, and contrast two realities using alors que or tandis que.",
        examples: [
          { text: "Son parcours est très différent du mien : il vit en ville alors que je préfère la campagne.", translation: "His path is very different from mine: he lives in the city whereas I prefer the countryside." },
        ],
      },
    ],
  },

  "defi-3-2": {
    unitId: "defi-3-2",
    grammarPoints: [
      {
        pattern: "Il faut que / il ne faut pas que et le subjonctif présent",
        summary: "Required after que when expressing necessity (il faut que), advice, desire, or emotion about traditions and social codes.",
        examples: [
          { text: "Il faut que nous prenions le temps d’écouter les anciens.", translation: "We need to take the time to listen to the elders." },
        ],
        formation: {
          rule: "For je, tu, il/elle, ils/elles, take the ils present form, drop -ent, and add -e, -es, -e, -ent. For nous and vous, take the nous present form, drop -ons, and add -ions, -iez:",
          exampleVerb: "prendre → ils prennent (prenn-) | nous prenons (pren-)",
          rows: [
            { label: "que je", value: "prenne (-e)" },
            { label: "que tu", value: "prennes (-es)" },
            { label: "qu’il / qu’elle / qu’on", value: "prenne (-e)" },
            { label: "que nous", value: "prenions (-ions)" },
            { label: "que vous", value: "preniez (-iez)" },
            { label: "qu’ils / qu’elles", value: "prennent (-ent)" },
          ],
          irregularTables: [
            {
              verb: "être",
              rows: [
                { label: "que je", value: "sois" },
                { label: "que tu", value: "sois" },
                { label: "qu’il / qu’elle / qu’on", value: "soit" },
                { label: "que nous", value: "soyons" },
                { label: "que vous", value: "soyez" },
                { label: "qu’ils / qu’elles", value: "soient" },
              ],
            },
            {
              verb: "avoir",
              rows: [
                { label: "que j’", value: "aie" },
                { label: "que tu", value: "aies" },
                { label: "qu’il / qu’elle / qu’on", value: "ait" },
                { label: "que nous", value: "ayons" },
                { label: "que vous", value: "ayez" },
                { label: "qu’ils / qu’elles", value: "aient" },
              ],
            },
            {
              verb: "aller",
              rows: [
                { label: "que j’", value: "aille" },
                { label: "que tu", value: "ailles" },
                { label: "qu’il / qu’elle / qu’on", value: "aille" },
                { label: "que nous", value: "allions" },
                { label: "que vous", value: "alliez" },
                { label: "qu’ils / qu’elles", value: "aillent" },
              ],
            },
            {
              verb: "faire",
              rows: [
                { label: "que je", value: "fasse" },
                { label: "que tu", value: "fasses" },
                { label: "qu’il / qu’elle / qu’on", value: "fasse" },
                { label: "que nous", value: "fassions" },
                { label: "que vous", value: "fassiez" },
                { label: "qu’ils / qu’elles", value: "fassent" },
              ],
            },
            {
              verb: "pouvoir",
              rows: [
                { label: "que je", value: "puisse" },
                { label: "que tu", value: "puisses" },
                { label: "qu’il / qu’elle / qu’on", value: "puisse" },
                { label: "que nous", value: "puissions" },
                { label: "que vous", value: "puissiez" },
                { label: "qu’ils / qu’elles", value: "puissent" },
              ],
            },
            {
              verb: "savoir",
              rows: [
                { label: "que je", value: "sache" },
                { label: "que tu", value: "saches" },
                { label: "qu’il / qu’elle / qu’on", value: "sache" },
                { label: "que nous", value: "sachions" },
                { label: "que vous", value: "sachiez" },
                { label: "qu’ils / qu’elles", value: "sachent" },
              ],
            },
            {
              verb: "vouloir",
              rows: [
                { label: "que je", value: "veuille" },
                { label: "que tu", value: "veuilles" },
                { label: "qu’il / qu’elle / qu’on", value: "veuille" },
                { label: "que nous", value: "voulions" },
                { label: "que vous", value: "vouliez" },
                { label: "qu’ils / qu’elles", value: "veuillent" },
              ],
            },
          ],
        },
      },
      {
        pattern: "La mise en relief avec c’est / ce sont ... qui / que (1)",
        summary: "Spotlight a specific person, tradition, or detail in a sentence using c’est / ce sont + element + qui (subject) or que (object).",
        examples: [
          { text: "C’est cette fête de famille qui rassemble tout le village chaque hiver.", translation: "It is this family celebration that brings the whole village together every winter." },
        ],
        relatedLessons: [{ label: "Mise en relief (2) : ce qui / ce que", unitId: "defi-3-8", unitCode: "Défi 3 U8" }],
      },
      {
        pattern: "Les pronoms COD, COI, EN et Y (rappel et ordre)",
        summary: "Keep stories fluid without repeating characters or places: COD (le/la/les), COI (lui/leur), y (places/à), and en (de/quantities).",
        examples: [
          { text: "Le griot connaît ces contes par cœur : il les raconte aux enfants et leur en explique le sens.", translation: "The griot knows these tales by heart: he tells them to the children and explains their meaning to them." },
        ],
        relatedLessons: [
          { label: "Pronoms COI", unitId: "defi-2-2", unitCode: "Défi 2 U2" },
          { label: "Pronoms Y et EN", unitId: "defi-2-8", unitCode: "Défi 2 U8" },
        ],
      },
      {
        pattern: "Les pronoms toniques (moi, toi, lui, elle, nous, vous, eux, elles)",
        summary: "Use stressed pronouns after prepositions (avec eux, chez moi, sans elle), for emphasis (moi, j’adore les contes), or after c’est.",
        examples: [
          { text: "Lui, il aime les légendes anciennes. Sans elles, on oublierait notre histoire.", translation: "As for him, he loves ancient legends. Without them, we would forget our history." },
        ],
      },
    ],
  },

  "defi-3-3": {
    unitId: "defi-3-3",
    grammarPoints: [
      {
        pattern: "Les pronoms relatifs composés (lequel, duquel, auquel)",
        summary: "Used after prepositions (avec, pour, dans, à, de) when referring to things (for people, qui is usually preferred).",
        examples: [
          { text: "Voici la langue à laquelle je m’intéresse depuis trois ans.", translation: "Here is the language I've been interested in for three years." },
        ],
        formation: {
          rule: "Match gender and number. Contract à + lequel → auquel / auxquels / auxquelles, and de + lequel → duquel / desquels / desquelles:",
          rows: [
            { label: "Base", value: "lequel (m.s.), laquelle (f.s.), lesquels (m.p.), lesquelles (f.p.)" },
            { label: "With à", value: "auquel, à laquelle, auxquels, auxquelles" },
            { label: "With de", value: "duquel, de laquelle, desquels, desquelles" },
          ],
        },
      },
      {
        pattern: "Les verbes d’opinion (penser, croire, trouver) : indicatif vs subjonctif",
        summary: "Affirmative opinion takes the indicatif (je pense que c’est utile). Negative or inverted-question opinion expresses doubt and triggers the subjonctif (je ne pense pas que ce soit vrai).",
        examples: [
          { text: "Je crois que le latin aide à comprendre le français, mais je ne pense pas qu’il soit obligatoire.", translation: "I believe Latin helps understand French, though I don't think it's mandatory." },
        ],
        relatedLessons: [{ label: "Subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" }],
      },
      {
        pattern: "Les indéfinis (certain(e)s, plusieurs, quelques, chacun)",
        summary: "Quantify languages, speakers, or borrowed words accurately without giving an exact number.",
        examples: [
          { text: "Plusieurs langues régionales survivent encore, et certains mots viennent directement de l’arabe.", translation: "Several regional languages still survive, and certain words come directly from Arabic." },
        ],
      },
      {
        pattern: "L’hypothèse imaginaire (si + imparfait → conditionnel présent)",
        summary: "Imagine a hypothetical situation right now (“If everyone spoke the same language, we would lose diversity”). Never put conditionnel right after si!",
        examples: [
          { text: "Si nous parlions tous la même langue, nous perdrions une grande richesse culturelle.", translation: "If we all spoke the same language, we would lose tremendous cultural richness." },
        ],
        relatedLessons: [
          { label: "Imparfait", unitId: "defi-2-7", unitCode: "Défi 2 U7" },
          { label: "Conditionnel présent", unitId: "defi-2-4", unitCode: "Défi 2 U4" },
        ],
      },
    ],
  },

  "defi-3-4": {
    unitId: "defi-3-4",
    grammarPoints: [
      {
        pattern: "Le pronom relatif DONT",
        summary: "Replaces anything introduced by de (parler de, avoir besoin de, être fier de, or possession “whose”).",
        examples: [
          { text: "C’est la pièce de théâtre dont tout le monde parle cette saison.", translation: "That's the play everyone is talking about this season." },
        ],
      },
      {
        pattern: "Le participe présent (1) (caractériser une personne ou une action)",
        summary: "Invariable -ant form (without en) used in formal reviews and programs to replace qui + verb (“a festival bringing together...”).",
        examples: [
          { text: "C’est un cirque mêlant acrobaties, musique vivante et théâtre.", translation: "It's a circus blending acrobatics, live music, and theater." },
        ],
        relatedLessons: [
          { label: "Gérondif (en + -ant)", unitId: "defi-2-8", unitCode: "Défi 2 U8" },
          { label: "Participe présent composé", unitId: "defi-3-8", unitCode: "Défi 3 U8" },
        ],
      },
      {
        pattern: "Le plus-que-parfait (antériorité dans le passé)",
        summary: "Express a past action that happened even earlier than another past event (“had done”) when summarizing a plot or career.",
        examples: [
          { text: "Quand nous sommes arrivés, le spectacle avait déjà commencé.", translation: "When we arrived, the show had already started." },
        ],
        formation: {
          rule: "Auxiliary (avoir or être in the imparfait) + participe passé:",
          exampleVerb: "commencer → avait commencé | partir → était partie (agrees with être)",
          rows: [
            { label: "je", value: "j’avais commencé / j’étais parti(e)" },
            { label: "tu", value: "tu avais commencé / tu étais parti(e)" },
            { label: "il / elle / on", value: "il avait commencé / elle était partie" },
            { label: "nous", value: "nous avions commencé / nous étions parti(e)s" },
            { label: "vous", value: "vous aviez commencé / vous étiez parti(e)(s)" },
            { label: "ils / elles", value: "ils avaient commencé / elles étaient parties" },
          ],
        },
        relatedLessons: [
          { label: "Imparfait", unitId: "defi-2-7", unitCode: "Défi 2 U7" },
          { label: "Passé composé", unitId: "defi-2-1", unitCode: "Défi 2 U1" },
        ],
      },
      {
        pattern: "Postériorité, antériorité (après, avant de) et simultanéité (pendant que, au moment où)",
        summary: "Sequence scenes cleanly: avant de + infinitif (before), après + infinitif passé (after having done), pendant que / alors que / au moment où (at the same time).",
        examples: [
          { text: "Après avoir salué le public, les comédiens ont quitté la scène pendant que la salle applaudissait.", translation: "After bowing to the audience, the actors left the stage while the hall applauded." },
        ],
      },
    ],
  },

  "defi-3-5": {
    unitId: "defi-3-5",
    grammarPoints: [
      {
        pattern: "Exprimer la concession (bien que / quoique + subjonctif / malgré + nom)",
        summary: "Acknowledge a contrast (“although / despite”). Bien que takes a clause with subjonctif. Malgré takes a noun directly (never malgré que).",
        examples: [
          { text: "Bien que les applis soient pratiques, je préfère lire sur papier.", translation: "Although apps are handy, I prefer reading on paper." },
          { text: "Malgré l’illectronisme, de nombreux ateliers aident les débutants.", translation: "Despite digital illiteracy, many workshops help beginners." },
        ],
        relatedLessons: [{ label: "Subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" }],
      },
      {
        pattern: "Les pronoms indéfinis (quelqu’un, personne, aucun, tous, chacun)",
        summary: "Refer to unspecified users or online behaviors cleanly while matching verb agreement (chacun / personne → singular, tous → plural).",
        examples: [
          { text: "Tout le monde utilise un smartphone, mais chacun a sa propre façon de rester connecté.", translation: "Everyone uses a smartphone, yet each person has their own way of staying connected." },
        ],
      },
      {
        pattern: "Exprimer le but (pour que / afin que + subjonctif / pour / afin de + infinitif)",
        summary: "Use pour / afin de + infinitif when both clauses share the same subject, and pour que / afin que + subjonctif when the subjects differ.",
        examples: [
          { text: "Ce prof publie des vidéos courtes pour que ses élèves comprennent mieux la leçon.", translation: "This teacher posts short videos so that his students understand the lesson better." },
        ],
      },
      {
        pattern: "Exprimer une opinion (2) et le subjonctif passé",
        summary: "Use subjonctif passé after an emotion, surprise, or opinion trigger (ça m’étonne que, je suis contente que) when the action happened BEFORE the main verb.",
        examples: [
          { text: "Ça m’étonne que cette campagne sur les réseaux ait eu autant d’impact.", translation: "It surprises me that this social media campaign had so much impact." },
        ],
        formation: {
          rule: "Auxiliary (avoir or être in the subjonctif présent) + participe passé:",
          exampleVerb: "finir → qu’il ait fini | partir → qu’elle soit partie (agrees with être)",
          rows: [
            { label: "je", value: "que j’aie fini / que je sois parti(e)" },
            { label: "tu", value: "que tu aies fini / que tu sois parti(e)" },
            { label: "il / elle / on", value: "qu’il ait fini / qu’elle soit partie" },
            { label: "nous", value: "que nous ayons fini / que nous soyons parti(e)s" },
            { label: "vous", value: "que vous ayez fini / que vous soyez parti(e)(s)" },
            { label: "ils / elles", value: "qu’ils aient fini / qu’elles soient parties" },
          ],
        },
        relatedLessons: [{ label: "Subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" }],
      },
    ],
  },

  "defi-3-6": {
    unitId: "defi-3-6",
    grammarPoints: [
      {
        pattern: "La forme passive (être + participe passé + par / de)",
        summary: "Place the focus on what receives the action in news articles and headlines. Conjugate être in whatever tense you need, and always match the past participle to the subject.",
        examples: [
          { text: "Cette fausse nouvelle a été partagée par des milliers d’internautes.", translation: "This fake news story was shared by thousands of internet users." },
          { text: "Cette émission est appréciée de tous.", translation: "This show is appreciated by everyone." },
        ],
        formation: {
          rule: "être (in the target tense) + participe passé (agrees with subject) + par (action) or de (state/feeling):",
          rows: [
            { label: "Présent", value: "Le produit est vendu, Les légumes sont cultivés" },
            { label: "Passé composé", value: "La loi a été votée" },
            { label: "Futur simple", value: "L’objet sera réparé" },
          ],
        },
        relatedLessons: [{ label: "Passé composé et accords", unitId: "defi-2-1", unitCode: "Défi 2 U1" }],
      },
      {
        pattern: "Exprimer la certitude et le doute (être sûr que + indicatif / douter que + subjonctif)",
        summary: "Evaluate media claims accurately: certainty (je suis sûr que, il est évident que) takes indicatif. Doubt (je doute que, il est peu probable que) triggers subjonctif.",
        examples: [
          { text: "Je suis certaine que cette source est fiable, mais je doute que cette pub dise toute la vérité.", translation: "I'm certain this source is reliable, yet I doubt this ad tells the whole truth." },
        ],
        relatedLessons: [{ label: "Subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" }],
      },
      {
        pattern: "Les verbes introducteurs (affirmer, préciser, déclarer, reprocher, promettre)",
        summary: "Replace generic dire with nuanced reporting verbs that signal tone or intent in journalism and presentations.",
        examples: [
          { text: "L’association reproche aux marques de cibler les enfants et affirme qu’une loi est nécessaire.", translation: "The association blames brands for targeting children and states that a law is necessary." },
        ],
      },
      {
        pattern: "Le discours rapporté au passé (concordance des temps)",
        summary: "When the reporting verb is in the past (elle a dit que...), shift the original tense one step backward.",
        examples: [
          { text: "Elle a expliqué qu’elle vérifiait toujours ses sources avant de partager un article.", translation: "She explained that she always verified her sources before sharing an article." },
          { text: "Il a promis qu’il réduirait le nombre de publicités.", translation: "He promised he would reduce the number of ads." },
        ],
        formation: {
          rule: "Tense backshift table after a past reporting verb (a dit / expliquait / a affirmé):",
          rows: [
            { label: "Présent → Imparfait", value: "« Je viens » → Il a dit qu’il venait." },
            { label: "Passé composé → Plus-que-parfait", value: "« J’ai fini » → Elle a dit qu’elle avait fini." },
            { label: "Futur simple → Conditionnel présent", value: "« Je viendrai » → Il a dit qu’il viendrait." },
          ],
        },
        relatedLessons: [
          { label: "Discours rapporté au présent", unitId: "defi-2-6", unitCode: "Défi 2 U6" },
          { label: "Plus-que-parfait", unitId: "defi-3-4", unitCode: "Défi 3 U4" },
        ],
      },
    ],
  },

  "defi-3-7": {
    unitId: "defi-3-7",
    grammarPoints: [
      {
        pattern: "Exprimer la condition (à condition que / à moins que + subjonctif, en cas de, au cas où)",
        summary: "Go beyond plain si to specify strict environmental conditions or precautions (à condition que / à moins que + subjonctif, au cas où + conditionnel).",
        examples: [
          { text: "Nous réduirons nos déchets à condition que chacun change ses habitudes.", translation: "We'll reduce our waste provided everyone changes their habits." },
          { text: "Prends une gourde au cas où il ferait chaud.", translation: "Bring a water bottle in case it gets hot." },
        ],
        relatedLessons: [
          { label: "Subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" },
          { label: "Conditionnel présent", unitId: "defi-2-4", unitCode: "Défi 2 U4" },
        ],
      },
      {
        pattern: "Exprimer l’exclusion (sauf, excepté) et l’inclusion (y compris, inclus)",
        summary: "Give precise recycling rules or exceptions: sauf / excepté / à l’exception de (excluding) vs y compris / inclus (including).",
        examples: [
          { text: "Tous les emballages vont dans le bac jaune, y compris les boîtes en carton, sauf le verre.", translation: "All packaging goes in the yellow bin, including cardboard boxes, except glass." },
        ],
      },
      {
        pattern: "Exprimer la cause et la conséquence (grâce à, à cause de, faute de, si bien que)",
        summary: "Explain climate phenomena clearly: grâce à (positive cause), à cause de / faute de (negative/missing cause), si bien que / par conséquent (result).",
        examples: [
          { text: "La température monte rapidement, si bien que certaines espèces migrent vers le nord.", translation: "Temperatures are rising rapidly, so much so that some species are migrating north." },
        ],
        relatedLessons: [{ label: "Cause, conséquence et but", unitId: "defi-2-4", unitCode: "Défi 2 U4" }],
      },
      {
        pattern: "Exprimer l’inquiétude, l’angoisse et la peur (craindre que, avoir peur que + subjonctif)",
        summary: "Express ecological worry using avoir peur de / craindre de + infinitif (same subject) or avoir peur que / craindre que + subjonctif (different subjects).",
        examples: [
          { text: "Les habitants craignent que la montée des eaux ne menace le littoral.", translation: "Residents fear that rising sea levels will threaten the coastline." },
        ],
        relatedLessons: [{ label: "Subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" }],
      },
    ],
  },

  "defi-3-8": {
    unitId: "defi-3-8",
    grammarPoints: [
      {
        pattern: "La mise en relief avec ce qui, ce que, ce dont (2)",
        summary: "Spotlight what triggers indignation, hope, or debate in social issues (les inégalités, la contestation, les incivilités). Match the pronoun to the verb’s construction, then conclude with c’est / ce sont.",
        examples: [
          { text: "Ce qui est nouveau, c’est la variété des revendications.", translation: "What is new is the variety of demands." },
          { text: "Ce dont je suis fière, c’est d’avoir compris les idées principales.", translation: "What I’m proud of is having understood the main ideas." },
        ],
        formation: {
          rule: "Choose ce qui / ce que / ce dont based on its grammatical role before c’est / ce sont:",
          rows: [
            { label: "ce qui (+ verb)", value: "Subject: Ce qui me fâche, ce sont les incivilités." },
            { label: "ce que (+ subject + verb)", value: "Direct object: Ce que nous réclamons, c’est le partage équitable." },
            { label: "ce dont (+ verb taking de)", value: "Replaces de: Ce dont j’ai besoin, c’est de calme." },
          ],
        },
        relatedLessons: [
          { label: "Mise en relief (1)", unitId: "defi-3-2", unitCode: "Défi 3 U2" },
          { label: "Pronom dont", unitId: "defi-3-4", unitCode: "Défi 3 U4" },
        ],
      },
      {
        pattern: "Exprimer une volonté et revendiquer (souhaiter que, exiger que, vouloir que + subjonctif)",
        summary: "Rank demands from polite (j’aimerais, je souhaite) to firm (je réclame, j’exige, j’ordonne). Use infinitive when the subject is the same, and que + subjonctif when the subjects differ.",
        examples: [
          { text: "Nous exigeons que les entreprises atteignent la parité.", translation: "We demand that companies achieve parity." },
          { text: "Les riverains réclament que la mairie agisse contre le bruit.", translation: "Local residents demand that city hall act against the noise." },
        ],
        formation: {
          rule: "Same subject → infinitive, Different subjects → que + subjonctif:",
          rows: [
            { label: "Same subject", value: "Je souhaite participer, J’exige d’être écoutée" },
            { label: "Different subjects", value: "Je veux / souhaite / réclame / exige / ordonne que + subjonctif" },
          ],
          irregulars: "Key U8 lexique: une revendication (demand), le mécontentement, la grogne, le ras-le-bol, ne rien lâcher (never give up).",
        },
        relatedLessons: [{ label: "Subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" }],
      },
      {
        pattern: "Le participe présent à la forme composée (ayant + PP / étant + PP)",
        summary: "Formal/written way to state a prior cause (“having noticed...”, “having argued...”) when both clauses share the exact same subject.",
        examples: [
          { text: "N’ayant constaté aucune diminution des nuisances, je renouvelle ma demande.", translation: "Having observed no decrease in the noise disturbances, I renew my request." },
          { text: "S’étant disputée avec tous ses voisins, elle a décidé de déménager.", translation: "Having argued with all her neighbors, she decided to move." },
        ],
        formation: {
          rule: "Build with ayant or étant (with agreement!) + participe passé. Negation wraps around ayant/étant:",
          rows: [
            { label: "With avoir", value: "ayant + PP (ayant constaté, n’ayant pas reçu)" },
            { label: "With être / pronominal", value: "étant + PP (étant partis, s’étant disputée)" },
          ],
        },
        relatedLessons: [
          { label: "Participe présent (1)", unitId: "defi-3-4", unitCode: "Défi 3 U4" },
          { label: "Accords du participe passé", unitId: "defi-2-1", unitCode: "Défi 2 U1" },
        ],
      },
      {
        pattern: "Le conditionnel présent (rappel : information incertaine et expressions de colère)",
        summary: "Press and debate use the conditionnel présent to report unverified facts or studies (“7.7 million people are reportedly in precarious work”). Pair with U8 idioms: broyer du noir, avoir le sang chaud, râler.",
        examples: [
          { text: "Selon ce rapport, 7,7 millions de personnes seraient en situation de mal-emploi.", translation: "According to this report, 7.7 million people are reportedly in precarious employment." },
          { text: "Râler rendrait plus lucide, mais il faut éviter de broyer du noir.", translation: "Grumbling reportedly makes one more clear-headed, yet one should avoid feeling gloomy." },
        ],
        relatedLessons: [{ label: "Conditionnel présent", unitId: "defi-2-4", unitCode: "Défi 2 U4" }],
      },
    ],
  },

  "defi-3-9": {
    unitId: "defi-3-9",
    grammarPoints: [
      {
        pattern: "Le conditionnel passé (regret, reproche, information non confirmée)",
        summary: "Express past regrets (j’aurais adoré), reproaches (tu aurais dû), or unconfirmed past news in journalism (le patron l’aurait embauchée).",
        examples: [
          { text: "J’aurais tellement adoré réaliser ce reportage !", translation: "I would have loved so much to shoot that report!" },
          { text: "Tu aurais dû tirer le signal d’alarme plus tôt.", translation: "You should have sounded the alarm earlier." },
        ],
        formation: {
          rule: "Auxiliary (avoir or être in the conditionnel présent) + participe passé:",
          exampleVerb: "aimer → aurait aimé | partir → serait parti(e) (agrees with être)",
          rows: [
            { label: "je", value: "j’aurais aimé / je serais parti(e)" },
            { label: "tu", value: "tu aurais aimé / tu serais parti(e)" },
            { label: "il / elle / on", value: "il aurait aimé / elle serait partie" },
            { label: "nous", value: "nous aurions aimé / nous serions parti(e)s" },
            { label: "vous", value: "vous auriez aimé / vous seriez parti(e)(s)" },
            { label: "ils / elles", value: "ils auraient aimé / elles seraient parties" },
          ],
          irregulars: "Most frequent regret/reproach pairs: j’aurais voulu, j’aurais aimé, tu aurais dû, vous auriez pu.",
        },
        relatedLessons: [
          { label: "Conditionnel présent", unitId: "defi-2-4", unitCode: "Défi 2 U4" },
          { label: "Accords du participe passé", unitId: "defi-2-1", unitCode: "Défi 2 U1" },
        ],
      },
      {
        pattern: "L’hypothèse imaginaire au passé (si + plus-que-parfait → conditionnel passé)",
        summary: "Reimagine a past outcome that never happened (“If I had..., I would have...”). Never place conditionnel directly after si.",
        examples: [
          { text: "Si elle avait obtenu son master, l’entreprise l’aurait embauchée.", translation: "If she had earned her master’s degree, the company would have hired her." },
          { text: "Si j’avais fait du théâtre au lycée, je serais peut-être entrée au conservatoire.", translation: "If I had done theater in high school, I might have entered the conservatory." },
        ],
        formation: {
          rule: "Fixed tense pairing for unrealized past hypotheses:",
          rows: [
            { label: "Condition clause", value: "Si + plus-que-parfait (avais / étais + PP)" },
            { label: "Result clause", value: "Conditionnel passé (aurais / serais + PP)" },
          ],
          irregulars: "Contrast with present hypothesis (Défi 3 U3): Si + imparfait → conditionnel présent.",
        },
        relatedLessons: [
          { label: "Hypothèse au présent", unitId: "defi-3-3", unitCode: "Défi 3 U3" },
          { label: "Plus-que-parfait", unitId: "defi-3-4", unitCode: "Défi 3 U4" },
        ],
      },
      {
        pattern: "Exprimer la nécessité (il est important / essentiel / indispensable que + subjonctif)",
        summary: "Defend human rights, parity, and solidarity by pairing impersonal adjectives (utile, nécessaire, important, essentiel, indispensable, impératif) with de + infinitif (general) or que + subjonctif (specific subject).",
        examples: [
          { text: "Il est indispensable d’être autonome et solidaire.", translation: "It is essential to be independent and supportive." },
          { text: "Il est primordial que les députés tiennent leurs promesses sur la parité.", translation: "It is vital that lawmakers keep their promises on gender parity." },
        ],
        formation: {
          rule: "Pick de + infinitif for a general truth, or que + subjonctif when naming who must act:",
          rows: [
            { label: "General necessity", value: "Il est essentiel / indispensable / impératif + de + infinitif" },
            { label: "Specific subject", value: "Il est important / nécessaire / primordial + que + subjonctif" },
          ],
        },
        relatedLessons: [{ label: "Subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" }],
      },
      {
        pattern: "Antériorité et postériorité (2) (avant que + subjonctif / après que + indicatif) et n’importe qui/quoi",
        summary: "Watch the mood split: avant que takes the subjonctif, whereas après que and une fois que take the indicatif! Use n’importe qui / quoi / où / quand / comment for “anyone / anything / anywhere...”.",
        examples: [
          { text: "Avant que l’assemblée vote cette loi, le débat a duré des mois.", translation: "Before the assembly voted on this law, the debate lasted months." },
          { text: "Après que la guerre a éclaté, des bénévoles l’ont accueilli. N’importe qui peut aider.", translation: "After the war broke out, volunteers welcomed him. Anyone can help." },
        ],
        formation: {
          rule: "Mood after time connectors and indefinite n’importe + interrogative word:",
          rows: [
            { label: "avant que", value: "+ subjonctif (avant qu’il parte, avant que nous votions)" },
            { label: "après que / une fois que", value: "+ indicatif (après qu’il est arrivé, une fois que tu auras fini)" },
            { label: "n’importe + ?", value: "qui (anyone), quoi (anything / nonsense!), où (anywhere), quand (anytime), comment (any way)" },
          ],
          irregulars: "Informal exclamation: « Tu dis n’importe quoi ! » = You’re talking total nonsense!",
        },
        relatedLessons: [{ label: "Subjonctif présent", unitId: "defi-3-2", unitCode: "Défi 3 U2" }],
      },
    ],
  },
};
