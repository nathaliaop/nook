import type { ExerciseVariantsRegistry } from "@/lib/exercise-variants";

/**
 * Curated rotating grammar variants for French batch 1 (63 cards, Défi 1 to 3).
 *
 * Each entry supplies 2 additional variants (3 total prompts per card including
 * the original primary payload). Rotation advances strictly on Right answers.
 */
export const FR_VARIANTS_1: ExerciseVariantsRegistry = {
  "defi34-cloze-dont": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose the relative pronoun (que / dont)",
        before: "Voici le roman",
        baseVerb: "",
        after: "tout le monde parle en ce moment.",
        acceptedAnswers: ["dont"],
        answerDisplay: "dont",
        explanation:
          "parler DE quelque chose → replaced by dont (le roman dont tout le monde parle).",
      },
      {
        cue: "Choose the relative pronoun (que / dont)",
        before: "C’est un outil",
        baseVerb: "",
        after: "j’ai absolument besoin pour ce projet.",
        acceptedAnswers: ["dont"],
        answerDisplay: "dont",
        explanation:
          "avoir besoin DE quelque chose → replaced by dont (un outil dont j’ai besoin).",
      },
    ],
  },

  "defi39-cloze-cond-passe": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Express a past reproach using devoir in the conditionnel passé (vous)",
        before: "Vous",
        baseVerb: "devoir",
        after: "prévenir les habitants avant de couper l’eau !",
        acceptedAnswers: ["auriez dû"],
        answerDisplay: "auriez dû",
        explanation:
          "Conditionnel passé of devoir (vous auriez dû) expresses a polite or firm reproach about an unfulfilled past action.",
      },
      {
        cue: "Express a past regret using devoir in the conditionnel passé (je)",
        before: "J’",
        baseVerb: "devoir",
        after: "écouter tes conseils avant de signer ce contrat.",
        acceptedAnswers: ["aurais dû"],
        answerDisplay: "aurais dû",
        explanation:
          "J’aurais dû + infinitive expresses regret about something you failed to do in the past.",
      },
    ],
  },

  "defi39-transform-hypothese-passe": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Turn these past facts into an imaginary past hypothesis (si + plus-que-parfait → conditionnel passé)",
        sourceSentence:
          "Nous n’avons pas réservé à l’avance, donc nous n’avons pas trouvé de place.",
        placeholder: "Si nous avions réservé...",
        sampleAnswer:
          "Si nous avions réservé à l’avance, nous aurions trouvé de la place.",
        requiredKeywords: ["avions réservé", "aurions trouvé"],
        explanation:
          "Past unreal hypotheses pair si + plus-que-parfait (si nous avions réservé) with conditionnel passé (nous aurions trouvé).",
      },
      {
        cue: "Turn these past facts into an imaginary past hypothesis (si + plus-que-parfait → conditionnel passé)",
        sourceSentence:
          "Il est parti trop tard, donc il a raté son train.",
        placeholder: "S’il était parti...",
        sampleAnswer:
          "S’il était parti plus tôt, il n’aurait pas raté son train.",
        requiredKeywords: ["était parti", "aurait"],
        explanation:
          "With partir (être verb), use plus-que-parfait (était parti) after si, and conditionnel passé (n’aurait pas raté) in the main clause.",
      },
    ],
  },

  "defi39-nuance-avant-apres": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence uses the standard mood after “avant que” and “après que”?",
        options: [
          {
            text: "Avant que la réunion commence, prépare tes notes. Après qu’elle soit terminée, on déjeune.",
            correct: false,
            explanation:
              "après que introduces a completed fact and takes the indicatif (après qu’elle est terminée), not the subjonctif.",
          },
          {
            text: "Avant que la réunion commence, prépare tes notes. Après qu’elle est terminée, on déjeune.",
            correct: true,
            explanation:
              "Correct! avant que triggers the subjonctif (commence), while après que takes the indicatif (est terminée).",
          },
        ],
      },
      {
        prompt:
          "Pick the sentence that correctly pairs “avant que” (subjonctif) and “après que” (indicatif):",
        options: [
          {
            text: "Ils ont signé la pétition avant que le maire prenne sa décision, et après que le journal a publié l’enquête.",
            correct: true,
            explanation:
              "Correct! avant que + subjonctif (prenne) and après que + indicatif (a publié).",
          },
          {
            text: "Ils ont signé la pétition avant que le maire prend sa décision, et après que le journal ait publié l’enquête.",
            correct: false,
            explanation:
              "Both moods are inverted: avant que requires the subjonctif (prenne) and après que takes the indicatif (a publié).",
          },
        ],
      },
    ],
  },

  "defi39-nuance-nimporte": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the natural French expression for “You can call me anytime, from anywhere”:",
        options: [
          {
            text: "Tu peux m’appeler n’importe où, de n’importe quand.",
            correct: false,
            explanation:
              "The two pronouns are swapped: n’importe quand means anytime, and n’importe où means anywhere.",
          },
          {
            text: "Tu peux m’appeler n’importe quand, de n’importe où.",
            correct: true,
            explanation:
              "Correct! n’importe quand = anytime, and n’importe où = anywhere.",
          },
        ],
      },
      {
        prompt:
          "Choose the natural French sentence for “He does not dress carelessly, and he does not trust just anyone”:",
        options: [
          {
            text: "Il ne s’habille pas n’importe comment, et il ne fait pas confiance à n’importe qui.",
            correct: true,
            explanation:
              "Correct! n’importe comment = any old way / carelessly, and n’importe qui = just anyone.",
          },
          {
            text: "Il ne s’habille pas n’importe qui, et il ne fait pas confiance à n’importe comment.",
            correct: false,
            explanation:
              "n’importe comment expresses manner (how), while n’importe qui refers to a person (who).",
          },
        ],
      },
    ],
  },

  "defi39-produce-necessite": {
    exerciseType: "produce",
    variants: [
      {
        cue: "It is indispensable that citizens participate in local decisions.",
        patternHint:
          "Pattern: Il est essentiel / indispensable / primordial que + [sujet] + [subjonctif]",
        placeholder: "Il est indispensable que les citoyens...",
        sampleAnswer:
          "Il est indispensable que les citoyens participent aux décisions locales.",
        requiredKeywords: ["il est", "que"],
        explanation:
          "Il est indispensable que introduces a required action with a specific subject and always triggers the subjonctif (participent).",
      },
      {
        cue: "It is essential that the government invest more in public hospitals.",
        patternHint:
          "Pattern: Il est essentiel / indispensable / primordial que + [sujet] + [subjonctif]",
        placeholder: "Il est essentiel que le gouvernement...",
        sampleAnswer:
          "Il est essentiel que le gouvernement investisse davantage dans les hôpitaux publics.",
        requiredKeywords: ["il est", "que"],
        explanation:
          "After Il est essentiel que, regular -ir verbs like investir take the subjonctif stem investiss- (qu’il investisse).",
      },
    ],
  },

  "defi38-cloze-mise-en-relief": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose the mise en relief opener (ce qui / ce que / ce dont)",
        before: "",
        baseVerb: "",
        after: "m’inquiète le plus dans cette réforme, c’est le manque de transparence.",
        acceptedAnswers: ["Ce qui", "ce qui"],
        answerDisplay: "Ce qui",
        explanation:
          "Because the highlighted element is the subject of inquiète (something worries me), the cleft opener is Ce qui.",
      },
      {
        cue: "Choose the mise en relief opener (ce qui / ce que / ce dont)",
        before: "",
        baseVerb: "",
        after: "les étudiants réclament avant tout, c’est une meilleure bourse.",
        acceptedAnswers: ["Ce que", "ce que"],
        answerDisplay: "Ce que",
        explanation:
          "Réclamer takes a direct object (réclamer quelque chose), so the cleft opener is Ce que.",
      },
    ],
  },

  "defi38-cloze-volonte-subj": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate prendre in the subjonctif présent after “réclamer que”",
        before: "Les syndicats réclament que la direction",
        baseVerb: "prendre",
        after: "des mesures concrètes dès cette semaine.",
        acceptedAnswers: ["prenne"],
        answerDisplay: "prenne",
        explanation:
          "réclamer que expresses a demand and triggers the subjonctif: ils prennent → qu’elle prenne.",
      },
      {
        cue: "Conjugate être in the subjonctif présent after “souhaiter que”",
        before: "Nous souhaitons que tous les quartiers",
        baseVerb: "être",
        after: "mieux desservis par les transports.",
        acceptedAnswers: ["soient"],
        answerDisplay: "soient",
        explanation:
          "souhaiter que triggers the subjonctif présent: être → qu’ils soient.",
      },
    ],
  },

  "defi38-transform-participe-compose": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite formally using the participe présent composé (ayant / étant + PP) for a prior cause",
        sourceSentence:
          "Comme j’ai reçu votre courrier hier, je vous transmets les pièces demandées.",
        placeholder: "Ayant reçu...",
        sampleAnswer:
          "Ayant reçu votre courrier hier, je vous transmets les pièces demandées.",
        requiredKeywords: ["ayant reçu"],
        explanation:
          "Replace comme + passé composé with ayant + past participle (Ayant reçu) when both clauses share the same subject.",
      },
      {
        cue: "Rewrite formally using the participe présent composé (ayant / étant + PP) for a prior cause",
        sourceSentence:
          "Comme elle est arrivée en retard à la séance, elle n’a pas pu voter.",
        placeholder: "Étant arrivée...",
        sampleAnswer:
          "Étant arrivée en retard à la séance, elle n’a pas pu voter.",
        requiredKeywords: ["étant arrivée"],
        explanation:
          "For être verbs like arriver, form the compound present participle with étant + agreed past participle (Étant arrivée).",
      },
    ],
  },

  "defi38-nuance-idiomes-colere": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which Défi 3 U8 idiom fits someone who gets angry very quickly?",
        options: [
          {
            text: "Avoir le sang chaud.",
            correct: true,
            explanation:
              "Correct! avoir le sang chaud means to be hot-tempered or quick to flare up.",
          },
          {
            text: "Broyer du noir.",
            correct: false,
            explanation:
              "broyer du noir means to feel gloomy or depressed, not quick-tempered.",
          },
          {
            text: "Ne rien lâcher.",
            correct: false,
            explanation:
              "ne rien lâcher means to stay determined and refuse to give up.",
          },
        ],
      },
      {
        prompt:
          "What does it mean to tell a friend « Ne te laisse pas marcher dessus ! »?",
        options: [
          {
            text: "N’abandonne pas ton optimisme face à la météo.",
            correct: false,
            explanation:
              "This idiom is about standing up for yourself against unfair treatment, not about mood or weather.",
          },
          {
            text: "Ne laisse personne profiter de toi ou t’écraser sans réagir.",
            correct: true,
            explanation:
              "Correct! se laisser marcher dessus means letting people walk all over you.",
          },
          {
            text: "Ne te mets pas en colère trop vite.",
            correct: false,
            explanation:
              "Getting angry quickly is avoir le sang chaud, whereas se laisser marcher dessus is being too passive.",
          },
        ],
      },
    ],
  },

  "defi38-produce-revendication": {
    exerciseType: "produce",
    variants: [
      {
        cue: "We demand that the city create more safe bike lanes.",
        patternHint:
          "Pattern: Nous réclamons / exigeons que + [sujet] + [subjonctif]",
        placeholder: "Nous exigeons que la mairie...",
        sampleAnswer:
          "Nous exigeons que la mairie crée davantage de pistes cyclables sécurisées.",
        requiredKeywords: ["que"],
        explanation:
          "Exiger que / réclamer que + different subject always triggers the subjonctif (crée / construise).",
      },
      {
        cue: "Residents want the neighborhood to stay lively and accessible to everyone.",
        patternHint:
          "Pattern: Les habitants souhaitent / demandent que + [sujet] + [subjonctif]",
        placeholder: "Les habitants souhaitent que...",
        sampleAnswer:
          "Les habitants souhaitent que le quartier reste vivant et accessible à tous.",
        requiredKeywords: ["que"],
        explanation:
          "Souhaiter que expresses a collective wish and takes the subjonctif (reste / soit).",
      },
    ],
  },

  "defi37-cloze-condition": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use à moins que + subjonctif (“unless it rains”)",
        before: "Nous irons planter des arbres demain, à moins qu’il ne",
        baseVerb: "pleuvoir",
        after: "toute la journée.",
        acceptedAnswers: ["pleuve"],
        answerDisplay: "pleuve",
        explanation:
          "à moins que always triggers the subjonctif (pleuvoir → qu’il pleuve), often accompanied by the formal expletive ne.",
      },
      {
        cue: "Use pourvu que + subjonctif (“provided that we have enough time”)",
        before: "Ce projet écologique réussira, pourvu que nous",
        baseVerb: "avoir",
        after: "le soutien de la commune.",
        acceptedAnswers: ["ayons"],
        answerDisplay: "ayons",
        explanation:
          "pourvu que introduces a hoped-for condition and requires the subjonctif (avoir → que nous ayons).",
      },
    ],
  },

  "defi37-nuance-hypothese": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the grammatically correct “if” hypothesis (“If everyone recycled more, we would reduce waste”):",
        options: [
          {
            text: "Si tout le monde recyclerait davantage, nous réduirions les déchets.",
            correct: false,
            explanation:
              "Never put the conditionnel directly after si. Use the imparfait (recyclait).",
          },
          {
            text: "Si tout le monde recyclait davantage, nous réduirions les déchets.",
            correct: true,
            explanation:
              "Correct! Si + imparfait (recyclait) pairs with conditionnel présent (réduirions).",
          },
          {
            text: "Si tout le monde recycle davantage, nous réduirions les déchets.",
            correct: false,
            explanation:
              "Si + présent pairs with présent or futur simple (réduirons), not conditionnel présent.",
          },
        ],
      },
      {
        prompt:
          "Choose the grammatically correct “if” hypothesis (“If I had a garden, I would grow vegetables”):",
        options: [
          {
            text: "Si j’aurais un jardin, je cultiverais des légumes.",
            correct: false,
            explanation:
              "Avoid *si j’aurais: after si, use the imparfait (si j’avais).",
          },
          {
            text: "Si j’ai un jardin, je cultiverais des légumes.",
            correct: false,
            explanation:
              "Do not mix si + présent with conditionnel présent. Match si + imparfait with conditionnel.",
          },
          {
            text: "Si j’avais un jardin, je cultiverais des légumes.",
            correct: true,
            explanation:
              "Correct! Si + imparfait (j’avais) → conditionnel présent (je cultiverais).",
          },
        ],
      },
    ],
  },

  "defi26-cloze-conditionnel": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Give gentle advice using devoir in the conditionnel présent (tu)",
        before: "Tu as l’air fatigué, tu",
        baseVerb: "devoir",
        after: "te reposer un peu cet après-midi.",
        acceptedAnswers: ["devrais"],
        answerDisplay: "devrais",
        explanation:
          "devoir in the conditionnel présent (tu devrais) softens advice so it sounds caring rather than bossy.",
      },
      {
        cue: "Give gentle advice using devoir in the conditionnel présent (nous)",
        before: "Pour garder la forme, nous",
        baseVerb: "devoir",
        after: "marcher au moins trente minutes par jour.",
        acceptedAnswers: ["devrions"],
        answerDisplay: "devrions",
        explanation:
          "Futur stem devr- + imparfait ending -ions → nous devrions.",
      },
    ],
  },

  "defi24-cloze-plusqueparfait": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use the plus-que-parfait (an action completed before another past event)",
        before: "Elle a retrouvé les clés qu’elle",
        baseVerb: "perdre",
        after: "la veille.",
        acceptedAnswers: ["avait perdues"],
        answerDisplay: "avait perdues",
        explanation:
          "Plus-que-parfait = imparfait of avoir (avait) + past participle (perdues, agreeing with preceding direct object les clés).",
      },
      {
        cue: "Use the plus-que-parfait (an action completed before another past event)",
        before: "Nous n’avions plus faim parce que nous",
        baseVerb: "déjeuner",
        after: "tard.",
        acceptedAnswers: ["avions déjeuné"],
        answerDisplay: "avions déjeuné",
        explanation:
          "Déjeuner takes avoir: imparfait of avoir (avions) + déjeuné marks the earlier past action.",
      },
    ],
  },

  "defi23-nuance-comparatif": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Pick the natural French comparison (“She cooks better than her brother”):",
        options: [
          {
            text: "Elle cuisine meilleur que son frère.",
            correct: false,
            explanation:
              "meilleur is an adjective (comparative of bon). To modify a verb (cuisine), use the adverb mieux.",
          },
          {
            text: "Elle cuisine mieux que son frère.",
            correct: true,
            explanation:
              "Correct! bien → mieux (adverb modifying the verb cuisiner).",
          },
          {
            text: "Elle cuisine plus bien que son frère.",
            correct: false,
            explanation:
              "plus bien is ungrammatical in French. Always use mieux.",
          },
        ],
      },
      {
        prompt:
          "Pick the natural French comparison (“This bakery’s bread is better than the supermarket’s”):",
        options: [
          {
            text: "Le pain de cette boulangerie est mieux que celui du supermarché.",
            correct: false,
            explanation:
              "Use the adjective meilleur (not the adverb mieux) to qualify a noun like le pain.",
          },
          {
            text: "Le pain de cette boulangerie est plus bon que celui du supermarché.",
            correct: false,
            explanation:
              "Never say plus bon: the comparative of bon is always meilleur.",
          },
          {
            text: "Le pain de cette boulangerie est meilleur que celui du supermarché.",
            correct: true,
            explanation:
              "Correct! bon → meilleur to compare the quality of a noun (le pain).",
          },
        ],
      },
    ],
  },

  "defi21-cloze-futur-simple": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate irregular verb faire in the futur simple (je)",
        before: "Demain matin, je",
        baseVerb: "faire",
        after: "les courses au marché bio.",
        acceptedAnswers: ["ferai"],
        answerDisplay: "ferai",
        explanation:
          "Faire uses the irregular futur stem fer- + -ai → je ferai.",
      },
      {
        cue: "Conjugate irregular verb faire in the futur simple (ils)",
        before: "Cet été, mes amis",
        baseVerb: "faire",
        after: "un voyage à vélo le long de la Loire.",
        acceptedAnswers: ["feront"],
        answerDisplay: "feront",
        explanation:
          "Futur stem fer- + -ont → ils feront.",
      },
    ],
  },

  "defi21-conj-savoir": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate savoir in the présent (nous)",
        before: "Nous",
        baseVerb: "savoir",
        after: "déjà où trouver des produits locaux.",
        acceptedAnswers: ["savons"],
        answerDisplay: "savons",
        explanation:
          "Plural stem of savoir is sav-: nous savons, vous savez, ils savent.",
      },
      {
        cue: "Conjugate savoir in the présent (tu)",
        before: "Est-ce que tu",
        baseVerb: "savoir",
        after: "à quelle heure ferme la librairie ?",
        acceptedAnswers: ["sais"],
        answerDisplay: "sais",
        explanation:
          "Singular present of savoir uses stem sai-: je sais, tu sais, il/elle sait.",
      },
    ],
  },

  "defi22-conj-mettre": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate mettre in the passé composé (j’)",
        before: "J’",
        baseVerb: "mettre",
        after: "mon manteau chaud parce qu’il neigeait.",
        acceptedAnswers: ["ai mis"],
        answerDisplay: "ai mis",
        explanation:
          "Mettre uses avoir + irregular past participle mis → j’ai mis.",
      },
      {
        cue: "Conjugate mettre in the passé composé (nous)",
        before: "Nous",
        baseVerb: "mettre",
        after: "moins d’une heure pour arriver à la gare.",
        acceptedAnswers: ["avons mis"],
        answerDisplay: "avons mis",
        explanation:
          "Passé composé of mettre: avoir (avons) + irregular past participle mis.",
      },
    ],
  },

  "defi23-conj-voir": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate voir in the futur simple (tu)",
        before: "Tu",
        baseVerb: "voir",
        after: "que ce quartier est très agréable à vivre.",
        acceptedAnswers: ["verras"],
        answerDisplay: "verras",
        explanation:
          "Voir uses the irregular double-r future stem verr- + -as → tu verras.",
      },
      {
        cue: "Conjugate voir in the futur simple (ils)",
        before: "Depuis la terrasse, ils",
        baseVerb: "voir",
        after: "le coucher de soleil sur la mer.",
        acceptedAnswers: ["verront"],
        answerDisplay: "verront",
        explanation:
          "Irregular future stem verr- + -ont → ils verront.",
      },
    ],
  },

  "defi24-conj-naitre-pc": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate naître in the passé composé (mon frère)",
        before: "Mon frère",
        baseVerb: "naître",
        after: "en automne, juste avant les vacances.",
        acceptedAnswers: ["est né"],
        answerDisplay: "est né",
        explanation:
          "Naître takes être in compound tenses with past participle né: mon frère est né (m.sg.).",
      },
      {
        cue: "Conjugate naître in the passé composé (mes cousines)",
        before: "Mes deux cousines",
        baseVerb: "naître",
        after: "à Montréal.",
        acceptedAnswers: ["sont nées"],
        answerDisplay: "sont nées",
        explanation:
          "With être, the past participle agrees with the feminine plural subject mes cousines: sont nées.",
      },
    ],
  },

  "defi25-conj-pouvoir-futur": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate pouvoir in the futur simple (nous)",
        before: "Dès l’an prochain, nous",
        baseVerb: "pouvoir",
        after: "suivre ces cours en ligne.",
        acceptedAnswers: ["pourrons"],
        answerDisplay: "pourrons",
        explanation:
          "Pouvoir takes the double-r future stem pourr- + -ons → nous pourrons.",
      },
      {
        cue: "Conjugate pouvoir in the futur simple (vous)",
        before: "Vous",
        baseVerb: "pouvoir",
        after: "télécharger votre attestation dès demain.",
        acceptedAnswers: ["pourrez"],
        answerDisplay: "pourrez",
        explanation:
          "Irregular future stem pourr- + -ez → vous pourrez.",
      },
    ],
  },

  "defi26-conj-venir-cond": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate venir in the conditionnel présent (ils)",
        before: "S’ils habitaient plus près, ils",
        baseVerb: "venir",
        after: "dîner chez nous plus souvent.",
        acceptedAnswers: ["viendraient"],
        answerDisplay: "viendraient",
        explanation:
          "Venir uses the conditional stem viendr- + imparfait ending -aient → ils viendraient.",
      },
      {
        cue: "Conjugate venir in the conditionnel présent (vous)",
        before: "Est-ce que vous",
        baseVerb: "venir",
        after: "avec nous au concert samedi soir ?",
        acceptedAnswers: ["viendriez"],
        answerDisplay: "viendriez",
        explanation:
          "Conditional stem viendr- + -iez → vous viendriez (polite invitation).",
      },
    ],
  },

  "defi27-conj-etre-imp": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate être in the imparfait (vous)",
        before: "À cette époque, vous",
        baseVerb: "être",
        after: "toujours prêts à découvrir une nouvelle exposition.",
        acceptedAnswers: ["étiez"],
        answerDisplay: "étiez",
        explanation:
          "Être is the only irregular imparfait stem (ét-): vous étiez.",
      },
      {
        cue: "Conjugate être in the imparfait (j’)",
        before: "Quand j’",
        baseVerb: "être",
        after: "étudiant, je passais mes soirées au cinéma.",
        acceptedAnswers: ["étais"],
        answerDisplay: "étais",
        explanation:
          "Imparfait of être for je uses stem ét- + -ais → j’étais.",
      },
    ],
  },

  "defi28-conj-savoir-gerondif": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Form the gérondif of savoir (irregular!)",
        before: "Il a réservé ses billets très tôt",
        baseVerb: "savoir",
        after: "que les prix allaient augmenter.",
        acceptedAnswers: ["en sachant"],
        answerDisplay: "en sachant",
        explanation:
          "Savoir has an irregular gérondif formed on the stem sach-: en sachant.",
      },
      {
        cue: "Form the gérondif of savoir (irregular!)",
        before: "Tu gagneras du temps",
        baseVerb: "savoir",
        after: "utiliser les raccourcis clavier.",
        acceptedAnswers: ["en sachant"],
        answerDisplay: "en sachant",
        explanation:
          "Never *en savant: the gérondif of savoir is always en sachant.",
      },
    ],
  },

  "defi31-conj-devoir-imp": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate devoir in the imparfait (nous, past habit)",
        before: "Autrefois, nous",
        baseVerb: "devoir",
        after: "envoyer tous nos dossiers par la poste.",
        acceptedAnswers: ["devions"],
        answerDisplay: "devions",
        explanation:
          "Devoir in the imparfait uses stem dev- + -ions → nous devions (repeated past obligation).",
      },
      {
        cue: "Conjugate devoir in the imparfait (elle, past habit)",
        before: "Chaque vendredi, elle",
        baseVerb: "devoir",
        after: "présenter un bilan à toute l’équipe.",
        acceptedAnswers: ["devait"],
        answerDisplay: "devait",
        explanation:
          "Stem dev- + -ait → elle devait expresses a recurring obligation in the past.",
      },
    ],
  },

  "defi32-conj-faire-subj": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate faire in the subjonctif présent (vous)",
        before: "Il faut absolument que vous",
        baseVerb: "faire",
        after: "attention à l’intonation de ce dialogue.",
        acceptedAnswers: ["fassiez"],
        answerDisplay: "fassiez",
        explanation:
          "Faire uses the single irregular subjunctive stem fass- for all persons: que vous fassiez.",
      },
      {
        cue: "Conjugate faire in the subjonctif présent (il)",
        before: "Je doute qu’il",
        baseVerb: "faire",
        after: "beau toute la semaine en Bretagne.",
        acceptedAnswers: ["fasse"],
        answerDisplay: "fasse",
        explanation:
          "Subjunctive stem fass- + -e → qu’il fasse.",
      },
    ],
  },

  "defi33-conj-pouvoir-cond": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate pouvoir in the conditionnel présent (je, si + imparfait)",
        before: "Si j’avais plus de temps libre, je",
        baseVerb: "pouvoir",
        after: "apprendre une troisième langue.",
        acceptedAnswers: ["pourrais"],
        answerDisplay: "pourrais",
        explanation:
          "Si + imparfait pairs with conditionnel présent: pouvoir → stem pourr- + -ais = je pourrais.",
      },
      {
        cue: "Conjugate pouvoir in the conditionnel présent (vous, si + imparfait)",
        before: "Si vous acceptiez ce poste, vous",
        baseVerb: "pouvoir",
        after: "travailler depuis la maison deux jours par semaine.",
        acceptedAnswers: ["pourriez"],
        answerDisplay: "pourriez",
        explanation:
          "Futur stem pourr- + imparfait ending -iez → vous pourriez.",
      },
    ],
  },

  "defi34-conj-partir-pqp": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate partir in the plus-que-parfait (les spectateurs, before the rain started)",
        before: "Quand l’orage a éclaté, les spectateurs",
        baseVerb: "partir",
        after: "du festival.",
        acceptedAnswers: ["étaient partis", "étaient déjà partis"],
        answerDisplay: "étaient partis",
        explanation:
          "Partir takes être: imparfait étaient + masculine plural agreement partis.",
      },
      {
        cue: "Conjugate partir in the plus-que-parfait (nous, before the snow fell)",
        before: "Heureusement, nous",
        baseVerb: "partir",
        after: "avant la fermeture des routes.",
        acceptedAnswers: ["étions partis", "étions parties"],
        answerDisplay: "étions partis (ou parties)",
        explanation:
          "Plus-que-parfait of partir uses être in the imparfait (étions) + plural agreement (partis / parties).",
      },
    ],
  },

  "defi37-conj-aller-subj": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate aller in the subjonctif présent (tu)",
        before: "Il vaut mieux que tu",
        baseVerb: "aller",
        after: "au travail à vélo quand il fait doux.",
        acceptedAnswers: ["ailles"],
        answerDisplay: "ailles",
        explanation:
          "Aller uses the irregular stem aill- for je/tu/il/ils in the subjonctif: que tu ailles.",
      },
      {
        cue: "Conjugate aller in the subjonctif présent (vous)",
        before: "Je suis ravi que vous",
        baseVerb: "aller",
        after: "visiter cette réserve naturelle.",
        acceptedAnswers: ["alliez"],
        answerDisplay: "alliez",
        explanation:
          "For nous and vous, aller switches back to the stem all- in the subjonctif: que vous alliez.",
      },
    ],
  },

  "defi38-conj-vouloir-subj": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate vouloir in the subjonctif présent (elle)",
        before: "Je crains qu’elle ne",
        baseVerb: "vouloir",
        after: "pas participer au débat public.",
        acceptedAnswers: ["veuille"],
        answerDisplay: "veuille",
        explanation:
          "Vouloir uses the stem veuill- for je/tu/il/elle/ils in the subjonctif: qu’elle veuille.",
      },
      {
        cue: "Conjugate vouloir in the subjonctif présent (nous)",
        before: "Bien que nous",
        baseVerb: "vouloir",
        after: "avancer vite, il faut consulter tout le monde.",
        acceptedAnswers: ["voulions"],
        answerDisplay: "voulions",
        explanation:
          "For nous and vous, vouloir uses the stem voul- in the subjonctif: que nous voulions.",
      },
    ],
  },

  "defi39-conj-savoir-condpasse": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate savoir in the conditionnel passé (nous, unreal past hypothesis)",
        before: "Si on nous avait prévenus, nous",
        baseVerb: "savoir",
        after: "comment réagir plus rapidement.",
        acceptedAnswers: ["aurions su"],
        answerDisplay: "aurions su",
        explanation:
          "Conditionnel passé of savoir = avoir in conditionnel présent (aurions) + past participle su.",
      },
      {
        cue: "Conjugate savoir in the conditionnel passé (elle, unreal past hypothesis)",
        before: "Avec ce manuel, elle",
        baseVerb: "savoir",
        after: "réparer l’appareil toute seule.",
        acceptedAnswers: ["aurait su"],
        answerDisplay: "aurait su",
        explanation:
          "Avoir in conditionnel présent (aurait) + su → elle aurait su (she would have known how to).",
      },
    ],
  },

  "defi1u1-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the correct French sentence to give your age and profession (“I am twenty-five years old and I am an architect”):",
        options: [
          {
            text: "J’ai vingt-cinq ans et je suis architecte.",
            correct: true,
            explanation:
              "Correct! French uses avoir for age (j’ai vingt-cinq ans) and no article before a standalone profession (je suis architecte).",
          },
          {
            text: "Je suis vingt-cinq ans et je suis un architecte.",
            correct: false,
            explanation:
              "Never use être for age (use avoir), and drop un/une directly after je suis + profession.",
          },
          {
            text: "J’ai vingt-cinq ans et je suis un architecte.",
            correct: false,
            explanation:
              "Age is right, but standalone professions after être do not take un/une.",
          },
        ],
      },
      {
        prompt:
          "Choose the polite way to ask someone’s profession and age (“What is your job? How old are you?”):",
        options: [
          {
            text: "Quelle est votre profession ? Quel âge êtes-vous ?",
            correct: false,
            explanation:
              "Age always uses avoir, not être (Quel âge avez-vous ?).",
          },
          {
            text: "Tu fais quoi ? Quel âge avez-vous ?",
            correct: false,
            explanation:
              "Mixing informal tu and formal vous in the same conversation is unnatural.",
          },
          {
            text: "Quelle est votre profession ? Quel âge avez-vous ?",
            correct: true,
            explanation:
              "Correct! Consistent formal vous and avoir for age (Quel âge avez-vous ?).",
          },
        ],
      },
    ],
  },

  "defi1u1-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate avoir in the present tense for “ils”",
        before: "Mes parents",
        baseVerb: "avoir",
        after: "cinquante-cinq ans et ils habitent à Bordeaux.",
        acceptedAnswers: ["ont"],
        answerDisplay: "ont",
        explanation:
          "Present tense of avoir for ils/elles is ont: mes parents ont cinquante-cinq ans.",
      },
      {
        cue: "Conjugate avoir in the present tense for “vous”",
        before: "Est-ce que vous",
        baseVerb: "avoir",
        after: "une carte d’étudiant ?",
        acceptedAnswers: ["avez"],
        answerDisplay: "avez",
        explanation:
          "Present tense of avoir for vous is avez (vous avez).",
      },
    ],
  },

  "defi1u1-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Write the feminine form of the profession “pharmacien”",
        before: "Léo est pharmacien et sa sœur est",
        baseVerb: "pharmacien (féminin)",
        after: "en centre-ville.",
        acceptedAnswers: ["pharmacienne"],
        answerDisplay: "pharmacienne",
        explanation:
          "Professions ending in -ien double the n and add -e in the feminine: pharmacien → pharmacienne.",
      },
      {
        cue: "Write the feminine form of the profession “boulanger”",
        before: "Hugo est boulanger et Léa est",
        baseVerb: "boulanger (féminin)",
        after: "dans le même quartier.",
        acceptedAnswers: ["boulangère"],
        answerDisplay: "boulangère",
        explanation:
          "Professions ending in -er change to -ère in the feminine: boulanger → boulangère.",
      },
    ],
  },

  "defi1u1-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite these informal “tu” questions politely using “vous”",
        sourceSentence: "Tu habites où et tu parles quelles langues ?",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Vous habitez où et vous parlez quelles langues ?",
        requiredKeywords: ["vous", "habitez", "parlez"],
        explanation:
          "Switch tu habites → vous habitez (or où habitez-vous) and tu parles → vous parlez (or quelles langues parlez-vous).",
      },
      {
        cue: "Rewrite these informal “tu” questions politely using “vous”",
        sourceSentence: "Tu es français et tu travailles à Lyon ?",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Vous êtes français et vous travaillez à Lyon ?",
        requiredKeywords: ["vous", "êtes", "travaillez"],
        explanation:
          "Replace tu es with vous êtes (or êtes-vous) and tu travailles with vous travaillez (or travaillez-vous).",
      },
    ],
  },

  "defi1u1-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Hello, my name is Thomas. I am twenty-eight years old and I am an engineer.",
        patternHint:
          "Pattern: Bonjour, je m’appelle [prénom]. J’ai [nombre] ans et je suis [métier].",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Bonjour, je m’appelle Thomas. J’ai vingt-huit ans et je suis ingénieur.",
        requiredKeywords: ["appelle", "ai", "suis"],
        explanation:
          "Use je m’appelle, j’ai + age + ans, and je suis + profession without un/une.",
      },
      {
        cue: "Hi, my name is Sofia. I am twenty-two years old and I am a student.",
        patternHint:
          "Pattern: Salut, je m’appelle [prénom]. J’ai [nombre] ans et je suis [métier].",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Salut, je m’appelle Sofia. J’ai vingt-deux ans et je suis étudiante.",
        requiredKeywords: ["appelle", "ai", "suis"],
        explanation:
          "Agree the profession with the speaker (étudiante) and omit the indefinite article after je suis.",
      },
    ],
  },

  "defi1u2-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence with the right city and country prepositions (“She lives in Tokyo, in Japan, and she travels to the United States”):",
        options: [
          {
            text: "Elle habite en Tokyo, en Japon, et elle voyage au États-Unis.",
            correct: false,
            explanation:
              "Cities take à (à Tokyo), masculine Japon takes au (au Japon), and plural États-Unis takes aux.",
          },
          {
            text: "Elle habite à Tokyo, au Japon, et elle voyage aux États-Unis.",
            correct: true,
            explanation:
              "Correct! à + city (à Tokyo), au + masculine country (au Japon), aux + plural country (aux États-Unis).",
          },
          {
            text: "Elle habite à Tokyo, en Japon, et elle voyage en États-Unis.",
            correct: false,
            explanation:
              "Japon is masculine (au Japon) and États-Unis is plural (aux États-Unis).",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence with the right city and country prepositions (“We live in Montreal, in Canada, and we go to Italy”):",
        options: [
          {
            text: "Nous habitons à Montréal, en Canada, et nous allons au Italie.",
            correct: false,
            explanation:
              "Canada is masculine (au Canada) and Italie starts with a vowel (en Italie).",
          },
          {
            text: "Nous habitons en Montréal, au Canada, et nous allons à Italie.",
            correct: false,
            explanation:
              "Cities take à (à Montréal) and feminine/vowel countries take en (en Italie).",
          },
          {
            text: "Nous habitons à Montréal, au Canada, et nous allons en Italie.",
            correct: true,
            explanation:
              "Correct! à Montréal (city), au Canada (masculine country), en Italie (feminine vowel-initial country).",
          },
        ],
      },
    ],
  },

  "defi1u2-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate venir in the present tense for “nous”",
        before: "Nous",
        baseVerb: "venir",
        after: "de Bruxelles pour le week-end.",
        acceptedAnswers: ["venons"],
        answerDisplay: "venons",
        explanation:
          "Venir drops the i in nous/vous: nous venons, vous venez.",
      },
      {
        cue: "Conjugate venir in the present tense for “tu”",
        before: "Tu",
        baseVerb: "venir",
        after: "de quelle ville exactement ?",
        acceptedAnswers: ["viens"],
        answerDisplay: "viens",
        explanation:
          "Singular present of venir: je viens, tu viens, il/elle vient.",
      },
    ],
  },

  "defi1u2-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose the agreed interrogative adjective (quel / quelle / quels / quelles)",
        before: "",
        baseVerb: "quel (féminin singulier)",
        after: "est ta ville préférée en France ?",
        acceptedAnswers: ["Quelle", "quelle"],
        answerDisplay: "Quelle",
        explanation:
          "Ville is feminine singular (une ville), so use quelle: Quelle est ta ville préférée ?",
      },
      {
        cue: "Choose the agreed interrogative adjective (quel / quelle / quels / quelles)",
        before: "",
        baseVerb: "quel (masculin pluriel)",
        after: "pays veux-tu visiter cette année ?",
        acceptedAnswers: ["Quels", "quels"],
        answerDisplay: "Quels",
        explanation:
          "Pays is masculine (un pays), so in the plural use quels: Quels pays veux-tu visiter ?",
      },
    ],
  },

  "defi1u2-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite both clauses in the negative using ne ... pas",
        sourceSentence: "J’habite à Paris et je parle espagnol.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Je n’habite pas à Paris et je ne parle pas espagnol.",
        requiredKeywords: ["habite pas", "parle pas"],
        explanation:
          "Wrap each conjugated verb with ne/n’ ... pas: before silent h in habite, ne becomes n’ (je n’habite pas).",
      },
      {
        cue: "Rewrite both clauses in the negative using ne ... pas",
        sourceSentence: "Nous aimons la pluie et nous visitons ce musée.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Nous n’aimons pas la pluie et nous ne visitons pas ce musée.",
        requiredKeywords: ["aimons pas", "visitons pas"],
        explanation:
          "Before vowel-initial aimons, ne elides to n’ (nous n’aimons pas), while visitons keeps ne (nous ne visitons pas).",
      },
    ],
  },

  "defi1u2-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I live in Lisbon, in Portugal. I like the ocean and cinema, but I don’t like the rain.",
        patternHint:
          "Pattern: J’habite à [ville], au/en [pays]. J’aime [chose], mais je n’aime pas [chose].",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "J’habite à Lisbonne, au Portugal. J’aime l’océan et le cinéma, mais je n’aime pas la pluie.",
        requiredKeywords: ["habite", "aime", "pas"],
        explanation:
          "Use à + city, au/en + country, and aimer + definite article (le, la, l’, les) for general preferences.",
      },
      {
        cue: "I come from Tokyo, in Japan. I like photography and travel, but I don’t like noise.",
        patternHint:
          "Pattern: Je viens de [ville], au/en [pays]. J’aime [chose], mais je n’aime pas [chose].",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Je viens de Tokyo, au Japon. J’aime la photographie et les voyages, mais je n’aime pas le bruit.",
        requiredKeywords: ["viens", "aime", "pas"],
        explanation:
          "Use venir de + city for origin, and definite articles after aimer / ne pas aimer.",
      },
    ],
  },

  "defi1u3-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence that correctly contrasts “c’est” and “elle est” (“She is my sister, and she is very funny”):",
        options: [
          {
            text: "C’est ma sœur, et elle est très drôle.",
            correct: true,
            explanation:
              "Correct! Use c’est before a determiner + noun (ma sœur) and elle est before a standalone adjective (très drôle).",
          },
          {
            text: "Elle est ma sœur, et c’est très drôle.",
            correct: false,
            explanation:
              "Before ma sœur (determiner + noun), French requires c’est. To describe a person with an adjective, use elle est.",
          },
          {
            text: "Elle est ma sœur, et elle est très drôle.",
            correct: false,
            explanation:
              "Before a noun with a possessive (ma sœur), use c’est (C’est ma sœur), not elle est.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence that correctly contrasts “c’est” and “il est” (“He is a colleague, and he is Canadian”):",
        options: [
          {
            text: "Il est un collègue, et il est canadien.",
            correct: false,
            explanation:
              "Before un collègue (article + noun), French requires c’est (C’est un collègue).",
          },
          {
            text: "C’est un collègue, et il est canadien.",
            correct: true,
            explanation:
              "Correct! C’est + article + noun (un collègue), and il est + standalone nationality (canadien).",
          },
          {
            text: "C’est un collègue, et c’est canadien.",
            correct: false,
            explanation:
              "For a person’s nationality without a noun, use il est canadien rather than c’est canadien.",
          },
        ],
      },
    ],
  },

  "defi1u3-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose the right possessive determiner before a feminine noun starting with a vowel",
        before: "Je vais visiter",
        baseVerb: "ton / ta",
        after: "école demain matin.",
        acceptedAnswers: ["ton"],
        answerDisplay: "ton",
        explanation:
          "École is feminine, but starts with a vowel, so ta changes to ton for smooth pronunciation (ton école).",
      },
      {
        cue: "Choose the right possessive determiner before a feminine noun starting with a silent h",
        before: "Elle raconte",
        baseVerb: "son / sa",
        after: "histoire à toute la classe.",
        acceptedAnswers: ["son"],
        answerDisplay: "son",
        explanation:
          "Histoire is feminine and begins with a silent h, so sa becomes son (son histoire).",
      },
    ],
  },

  "defi1u3-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Write the feminine form of the adjective “créatif”",
        before: "Mon frère est créatif et ma cousine est très",
        baseVerb: "créatif (féminin)",
        after: "aussi.",
        acceptedAnswers: ["créative"],
        answerDisplay: "créative",
        explanation:
          "Adjectives ending in -f change to -ve in the feminine: créatif → créative.",
      },
      {
        cue: "Write the feminine form of the adjective “généreux”",
        before: "Paul est généreux et sa mère est très",
        baseVerb: "généreux (féminin)",
        after: "avec ses voisins.",
        acceptedAnswers: ["généreuse"],
        answerDisplay: "généreuse",
        explanation:
          "Adjectives ending in -eux change to -euse in the feminine: généreux → généreuse.",
      },
    ],
  },

  "defi1u3-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite the entire sentence in the feminine (voisin → voisine)",
        sourceSentence: "Mon voisin est brésilien, sportif et très curieux.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Ma voisine est brésilienne, sportive et très curieuse.",
        requiredKeywords: ["ma voisine", "brésilienne", "sportive", "curieuse"],
        explanation:
          "Update mon → ma, voisin → voisine, and agree all three adjectives: brésilienne (-ienne), sportive (-ve), curieuse (-euse).",
      },
      {
        cue: "Rewrite the entire sentence in the feminine (ami → amie)",
        sourceSentence: "Son ami est mexicain, grand et sérieux.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Son amie est mexicaine, grande et sérieuse.",
        requiredKeywords: ["son amie", "mexicaine", "grande", "sérieuse"],
        explanation:
          "Keep son before vowel-initial feminine amie (son amie), and agree mexicaine, grande, and sérieuse.",
      },
    ],
  },

  "defi1u3-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "This is my sister Emma. She is French and very kind, but she is sometimes shy.",
        patternHint:
          "Pattern: C’est ma [personne]. Elle est [nationalité] et [adjectif], mais ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "C’est ma sœur Emma. Elle est française et très gentille, mais elle est parfois timide.",
        requiredKeywords: ["ma", "et", "mais"],
        explanation:
          "Use C’est ma sœur + elle est + feminine adjectives (française, gentille, timide) linked by et and mais.",
      },
      {
        cue: "This is my friend Marc. He is Canadian and sporty, and he is very generous.",
        patternHint:
          "Pattern: C’est mon [personne]. Il est [nationalité] et [adjectif], et ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "C’est mon ami Marc. Il est canadien et sportif, et il est très généreux.",
        requiredKeywords: ["mon", "et"],
        explanation:
          "Pair C’est mon ami with il est + masculine adjectives (canadien, sportif, généreux).",
      },
    ],
  },

  "defi1u4-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the grammatically correct sentence (“In this building, there is a garden, but there is no elevator”):",
        options: [
          {
            text: "Dans cet immeuble, il y a un jardin, mais il n’y a pas d’ascenseur.",
            correct: true,
            explanation:
              "Correct! After negative il n’y a pas, un becomes d’ before vowel-initial ascenseur.",
          },
          {
            text: "Dans cet immeuble, il y a un jardin, mais il n’y a pas un ascenseur.",
            correct: false,
            explanation:
              "After il n’y a pas, un/une/des must change to de (or d’ before a vowel).",
          },
          {
            text: "Dans cet immeuble, il y a un jardin, mais il n’y a pas de l’ascenseur.",
            correct: false,
            explanation:
              "Do not keep l’ after il n’y a pas: use plain d’ (il n’y a pas d’ascenseur).",
          },
        ],
      },
      {
        prompt:
          "Choose the grammatically correct sentence (“In my room, there is a desk, but there is no TV”):",
        options: [
          {
            text: "Dans ma chambre, il y a un bureau, mais il n’y a pas une télé.",
            correct: false,
            explanation:
              "Replace une with de in a negative il n’y a pas sentence.",
          },
          {
            text: "Dans ma chambre, il y a un bureau, mais il n’y a pas de la télé.",
            correct: false,
            explanation:
              "After il n’y a pas, use plain de without la (il n’y a pas de télé).",
          },
          {
            text: "Dans ma chambre, il y a un bureau, mais il n’y a pas de télé.",
            correct: true,
            explanation:
              "Correct! Affirmative il y a une télé becomes negative il n’y a pas de télé.",
          },
        ],
      },
    ],
  },

  "defi1u4-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate pouvoir in the present tense for “ils”",
        before: "Nos colocataires",
        baseVerb: "pouvoir",
        after: "utiliser la terrasse quand ils veulent.",
        acceptedAnswers: ["peuvent"],
        answerDisplay: "peuvent",
        explanation:
          "Present tense of pouvoir for ils/elles shifts to eu: ils peuvent.",
      },
      {
        cue: "Conjugate pouvoir in the present tense for “je”",
        before: "Je",
        baseVerb: "pouvoir",
        after: "te prêter les clés de l’appartement ce week-end.",
        acceptedAnswers: ["peux"],
        answerDisplay: "peux",
        explanation:
          "Present tense of pouvoir for je is peux (with -x, not -s).",
      },
    ],
  },

  "defi1u4-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate devoir in the present tense for “vous”",
        before: "Vous",
        baseVerb: "devoir",
        after: "signer le bail avant vendredi.",
        acceptedAnswers: ["devez"],
        answerDisplay: "devez",
        explanation:
          "Present tense of devoir for nous/vous uses stem dev-: nous devons, vous devez.",
      },
      {
        cue: "Conjugate devoir in the present tense for “ils”",
        before: "Les locataires",
        baseVerb: "devoir",
        after: "respecter le calme après vingt-deux heures.",
        acceptedAnswers: ["doivent"],
        answerDisplay: "doivent",
        explanation:
          "Present tense of devoir for ils/elles shifts to oi: ils doivent.",
      },
    ],
  },

  "defi1u4-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Make the first clause negative (il n’y a pas de) and replace “vous devez” with “il faut”",
        sourceSentence:
          "Il y a un parking et vous devez trier les déchets.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Il n’y a pas de parking et il faut trier les déchets.",
        requiredKeywords: ["pas de parking", "il faut trier"],
        explanation:
          "Change il y a un → il n’y a pas de, and replace vous devez + infinitive with impersonal il faut + infinitive.",
      },
      {
        cue: "Make the first clause negative (il n’y a pas d’) and replace “nous devons” with “il faut”",
        sourceSentence:
          "Il y a un ascenseur et nous devons nettoyer le couloir.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Il n’y a pas d’ascenseur et il faut nettoyer le couloir.",
        requiredKeywords: ["pas d", "ascenseur", "il faut nettoyer"],
        explanation:
          "Before vowel-initial ascenseur, de elides to d’ (il n’y a pas d’ascenseur), and nous devons becomes il faut.",
      },
    ],
  },

  "defi1u4-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "In my bedroom, there is a big bed next to the window and a green lamp on the desk. It’s bright.",
        patternHint:
          "Pattern: Dans mon/ma [pièce], il y a [objet + couleur] à côté de / sur [meuble]. C’est [adjectif].",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Dans ma chambre, il y a un grand lit à côté de la fenêtre et une lampe verte sur le bureau. C’est lumineux.",
        requiredKeywords: ["il y a", "côté", "sur"],
        explanation:
          "Place color adjectives after the noun with gender agreement (une lampe verte) and use C’est + masculine adjective (C’est lumineux).",
      },
      {
        cue: "In my kitchen, there is a small round table and a grey fridge under the shelf. It’s practical.",
        patternHint:
          "Pattern: Dans ma [pièce], il y a [objet + couleur] sous / devant [meuble]. C’est [adjectif].",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Dans ma cuisine, il y a une petite table ronde et un frigo gris sous l’étagère. C’est pratique.",
        requiredKeywords: ["il y a", "sous"],
        explanation:
          "Size adjectives like petite go before the noun, while shape and color adjectives (ronde, gris) follow it.",
      },
    ],
  },

  "defi1u5-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence with the correct reflexive pronoun and frequency adverb placement (“I often go to bed late and I take the metro”):",
        options: [
          {
            text: "Je souvent me couche tard et je prends le métro.",
            correct: false,
            explanation:
              "Frequency adverbs like souvent go directly after the conjugated verb (je me couche souvent).",
          },
          {
            text: "Je me couche souvent tard et je prends le métro.",
            correct: true,
            explanation:
              "Correct! Reflexive me before couche, frequency adverb souvent after the verb, and je prends.",
          },
          {
            text: "Je se couche souvent tard et je prends le métro.",
            correct: false,
            explanation:
              "With je, the reflexive pronoun is me (je me couche), not se.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence with the correct reflexive pronoun and frequency adverb placement (“You (vous) sometimes wake up early and you take the bus”):",
        options: [
          {
            text: "Vous vous parfois réveillez tôt et vous prenez le bus.",
            correct: false,
            explanation:
              "Place parfois after the conjugated verb (vous vous réveillez parfois).",
          },
          {
            text: "Vous se réveillez parfois tôt et vous prendez le bus.",
            correct: false,
            explanation:
              "Vous takes the reflexive pronoun vous (vous vous réveillez), and prendre conjugates as vous prenez (no d).",
          },
          {
            text: "Vous vous réveillez parfois tôt et vous prenez le bus.",
            correct: true,
            explanation:
              "Correct! Vous vous réveillez + parfois after the verb + vous prenez.",
          },
        ],
      },
    ],
  },

  "defi1u5-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate the reflexive verb se coucher in the negative for “je”",
        before: "En semaine, je ne",
        baseVerb: "se coucher",
        after: "pas après minuit.",
        acceptedAnswers: ["me couche"],
        answerDisplay: "me couche",
        explanation:
          "In a negative reflexive sentence, ne precedes the reflexive pronoun and pas follows the verb: je ne me couche pas.",
      },
      {
        cue: "Conjugate the reflexive verb se dépêcher in the negative for “nous”",
        before: "Le samedi matin, nous ne",
        baseVerb: "se dépêcher",
        after: "pas pour prendre le petit-déjeuner.",
        acceptedAnswers: ["nous dépêchons"],
        answerDisplay: "nous dépêchons",
        explanation:
          "Word order for negative reflexives: nous + ne + nous + dépêchons + pas.",
      },
    ],
  },

  "defi1u5-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate prendre in the present tense for “nous”",
        before: "Le matin, nous",
        baseVerb: "prendre",
        after: "toujours un café ensemble avant de partir.",
        acceptedAnswers: ["prenons"],
        answerDisplay: "prenons",
        explanation:
          "Prendre drops the d in the plural: nous prenons, vous prenez, ils prennent.",
      },
      {
        cue: "Conjugate prendre in the present tense for “vous”",
        before: "À quelle heure est-ce que vous",
        baseVerb: "prendre",
        after: "le train pour Lyon ?",
        acceptedAnswers: ["prenez"],
        answerDisplay: "prenez",
        explanation:
          "Present tense of prendre for vous is prenez (single n, no d).",
      },
    ],
  },

  "defi1u5-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite this routine from “je” to “vous”",
        sourceSentence:
          "Je me lève tôt, je sors du bureau à six heures et je dors bien.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Vous vous levez tôt, vous sortez du bureau à six heures et vous dormez bien.",
        requiredKeywords: ["vous vous levez", "vous sortez", "vous dormez"],
        explanation:
          "In the vous form, se lever drops the grave accent (vous vous levez), and sortir/dormir keep their stem consonants (sortez, dormez).",
      },
      {
        cue: "Rewrite this routine from “je” to “ils”",
        sourceSentence:
          "Je me réveille à huit heures, je sors avec mes amis et je dors tard.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "Ils se réveillent à huit heures, ils sortent avec leurs amis et ils dorment tard.",
        requiredKeywords: ["se réveillent", "sortent", "dorment"],
        explanation:
          "For ils, switch me → se (ils se réveillent) and restore the t and m in sortent and dorment.",
      },
    ],
  },

  "defi1u5-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I often wake up at six thirty, then I take a shower. In the evening, I never go to bed late.",
        patternHint:
          "Pattern: Je me réveille souvent à [heure], puis ... Le soir, je ne me couche jamais ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Je me réveille souvent à six heures et demie, puis je prends une douche. Le soir, je ne me couche jamais tard.",
        requiredKeywords: ["me réveille", "souvent", "me couche"],
        explanation:
          "Combine reflexive verbs, à + heure, and adverbs (souvent, ne ... jamais) placed around the conjugated verb.",
      },
      {
        cue: "On Sundays, I always get up at nine, then I have breakfast. I sometimes read in the afternoon.",
        patternHint:
          "Pattern: Le dimanche, je me lève toujours à [heure], puis ... Je lis parfois ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Le dimanche, je me lève toujours à neuf heures, puis je prends mon petit-déjeuner. Je lis parfois l’après-midi.",
        requiredKeywords: ["me lève", "toujours", "parfois"],
        explanation:
          "Use le dimanche for a recurring Sunday habit and put toujours / parfois right after the conjugated verb.",
      },
    ],
  },

  "defi1u6-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence that pairs faire and jouer with the right contracted articles (“She plays tennis on Saturdays and plays the piano on Sundays”):",
        options: [
          {
            text: "Elle joue au tennis le samedi et elle joue du piano le dimanche.",
            correct: true,
            explanation:
              "Correct! jouer + au/à la/aux for sports and games (au tennis), and jouer + du/de la for musical instruments (du piano).",
          },
          {
            text: "Elle joue du tennis le samedi et elle joue au piano le dimanche.",
            correct: false,
            explanation:
              "The prepositions are swapped: sports take jouer à (au tennis) and instruments take jouer de (du piano).",
          },
          {
            text: "Elle fait au tennis le samedi et elle fait au piano le dimanche.",
            correct: false,
            explanation:
              "Faire always takes de (du tennis), never à, and musical instruments use jouer de (du piano).",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence that pairs faire and jouer with the right contracted articles (“We go swimming and we play cards”):",
        options: [
          {
            text: "Nous faisons à la natation et nous jouons des cartes.",
            correct: false,
            explanation:
              "Faire takes de (de la natation), and jouer with games takes à (aux cartes).",
          },
          {
            text: "Nous faisons de la natation et nous jouons aux cartes.",
            correct: true,
            explanation:
              "Correct! faire de la natation (activity) and jouer aux cartes (game).",
          },
          {
            text: "Nous jouons à la natation et nous faisons aux cartes.",
            correct: false,
            explanation:
              "Use faire de for individual sports like swimming (faire de la natation) and jouer à for games (jouer aux cartes).",
          },
        ],
      },
    ],
  },

  "defi1u6-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Fill in the contracted article (au / à la / aux) for a masculine sport",
        before: "Chaque samedi, mes cousins jouent",
        baseVerb: "à + le",
        after: "basket au gymnase.",
        acceptedAnswers: ["au"],
        answerDisplay: "au",
        explanation:
          "à + le always contracts to au: jouer au basket, aller au cinéma.",
      },
      {
        cue: "Fill in the contracted article (du / de la / des) for a masculine leisure activity",
        before: "Le week-end, nous faisons souvent",
        baseVerb: "de + le",
        after: "vélo le long du canal.",
        acceptedAnswers: ["du"],
        answerDisplay: "du",
        explanation:
          "de + le always contracts to du: faire du vélo, faire du sport.",
      },
    ],
  },

  "defi1u6-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Choose pour (goal + infinitive) or parce que (cause + clause)",
        before: "Je reste à la maison ce soir",
        baseVerb: "pour / parce que",
        after: "je suis vraiment fatigué.",
        acceptedAnswers: ["parce que"],
        answerDisplay: "parce que",
        explanation:
          "Before a full clause with a subject and conjugated verb (je suis), use parce que to explain the cause.",
      },
      {
        cue: "Choose pour (goal + infinitive) or parce que (cause + clause)",
        before: "Elle va à la piscine deux fois par semaine",
        baseVerb: "pour / parce que",
        after: "garder la forme.",
        acceptedAnswers: ["pour"],
        answerDisplay: "pour",
        explanation:
          "Before an infinitive expressing a goal (garder la forme), always use pour.",
      },
    ],
  },

  "defi1u6-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite this sentence in everyday conversational French by replacing “nous” with “on”",
        sourceSentence:
          "Nous prenons le train samedi et nous visitons le château.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "On prend le train samedi et on visite le château.",
        requiredKeywords: ["on prend", "on visite"],
        explanation:
          "On conjugates like il/elle: nous prenons → on prend, nous visitons → on visite.",
      },
      {
        cue: "Rewrite this sentence in everyday conversational French by replacing “nous” with “on”",
        sourceSentence:
          "Nous jouons au tennis et nous mangeons au restaurant.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer:
          "On joue au tennis et on mange au restaurant.",
        requiredKeywords: ["on joue", "on mange"],
        explanation:
          "Switch nous to on and use third-person singular endings: on joue, on mange.",
      },
    ],
  },

  "defi1u6-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Do you want to come to the beach on Saturday? We’re going swimming because it’s hot.",
        patternHint:
          "Pattern: Tu veux venir [lieu] samedi ? On fait du/de la [loisir] parce que / pour ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Tu veux venir à la plage samedi ? On fait de la natation parce qu’il fait chaud.",
        requiredKeywords: ["on", "parce qu"],
        explanation:
          "Combine a friendly invitation (Tu veux venir... ?) with on + activity and parce que + clause.",
      },
      {
        cue: "Feel like coming to my place on Friday? We’re playing board games to have fun.",
        patternHint:
          "Pattern: Ça te dit de venir [lieu] vendredi ? On joue aux [loisir] pour ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer:
          "Ça te dit de venir chez moi vendredi ? On joue aux jeux de société pour s’amuser.",
        requiredKeywords: ["on", "pour"],
        explanation:
          "Use Ça te dit de + infinitive to invite a friend, then pair on joue aux with pour + infinitive.",
      },
    ],
  },

  "defi1u7-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Choose the sentence with the correct demonstrative determiners (“This hotel is modern, this square is lively, and these cafés are nice”):",
        options: [
          {
            text: "Cet hôtel est moderne, cette place est animée et ces cafés sont sympas.",
            correct: true,
            explanation:
              "Correct! Hôtel is masculine with silent h (cet hôtel), place is feminine (cette place), and cafés is plural (ces cafés).",
          },
          {
            text: "Ce hôtel est moderne, cette place est animée et ces cafés sont sympas.",
            correct: false,
            explanation:
              "Hôtel starts with a silent h, so masculine ce must change to cet (cet hôtel).",
          },
          {
            text: "Cet hôtel est moderne, cet place est animée et ces cafés sont sympas.",
            correct: false,
            explanation:
              "Place is feminine and takes cette (never cet): cette place.",
          },
        ],
      },
      {
        prompt:
          "Choose the sentence with the correct demonstrative determiners (“This museum is free, this avenue is wide, and these gardens are peaceful”):",
        options: [
          {
            text: "Cet musée est gratuit, cette avenue est large et ces jardins sont calmes.",
            correct: false,
            explanation:
              "Musée starts with a consonant, so it takes ce (ce musée), not cet.",
          },
          {
            text: "Ce musée est gratuit, cette avenue est large et ces jardins sont calmes.",
            correct: true,
            explanation:
              "Correct! ce musée (m. consonant), cette avenue (f. singular), ces jardins (plural).",
          },
          {
            text: "Ce musée est gratuit, cet avenue est large et ces jardins sont calmes.",
            correct: false,
            explanation:
              "Even though avenue starts with a vowel, it is feminine so it always takes cette (cette avenue).",
          },
        ],
      },
    ],
  },
};
