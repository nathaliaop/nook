import type { ExerciseVariantsRegistry } from "@/lib/exercise-variants";

/**
 * Curated rotating grammar variants for active units:
 * mnn-33, mnn-34, defi-3-5, defi-3-6.
 *
 * Each entry supplies 2 additional variants (3 total prompts per card including
 * the original primary payload). Rotation advances strictly on Right answers.
 */
export const ACTIVE_UNIT_EXERCISE_VARIANTS: ExerciseVariantsRegistry = {
  // ── MNN Lesson 33 ──────────────────────────────────────────────────────────
  "mnn33-nuance-request": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You need to ask a colleague from another team to pass a memo to the manager. Which request sounds more considerate?",
        options: [
          {
            text: "部長にこのメモを渡してください。",
            correct: false,
            explanation:
              "〜てください sounds like a direct instruction or standard duty rather than a polite favor.",
          },
          {
            text: "部長にこのメモを渡していただけませんか。",
            correct: true,
            explanation:
              "〜ていただけませんか softens the request and shows appreciation when asking someone for an extra favor.",
          },
        ],
      },
      {
        prompt:
          "You want to ask a senior coworker to tell Sato that the meeting moved to 3 PM. Which phrasing is more polite?",
        options: [
          {
            text: "佐藤さんに会議は3時からだと伝えていただけませんか。",
            correct: true,
            explanation:
              "〜ていただけませんか is the respectful way to ask a senior or coworker to relay a message for you.",
          },
          {
            text: "佐藤さんに会議は3時からだと伝えてください。",
            correct: false,
            explanation:
              "〜てください can feel slightly blunt when speaking upward to a senior colleague.",
          },
        ],
      },
    ],
  },

  "mnn33-cloze-prohibitive": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Write the direct prohibitive form using 〜な (“Don’t enter”)",
        before: "危ないから、ここに",
        baseVerb: "入る",
        after: "。",
        acceptedAnswers: ["入るな", "はいるな"],
        answerDisplay: "入るな (はいるな)",
        explanation:
          "Prohibitive attaches な directly to the dictionary form of any verb (入る → 入るな).",
      },
      {
        cue: "Write the direct prohibitive form using 〜な (“Don’t touch”)",
        before: "熱いから、これに",
        baseVerb: "触る",
        after: "。",
        acceptedAnswers: ["触るな", "さわるな"],
        answerDisplay: "触るな (さわるな)",
        explanation:
          "Dictionary form + な works for all verb groups: 触る → 触るな.",
      },
    ],
  },

  "mnn33-transform-reported": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Report what Yamada said earlier: “I cannot attend today’s meeting.”",
        sourceSentence: "山田さん：「今日の会議に出席できません。」",
        placeholder: "山田さんは今日の会議に...",
        sampleAnswer: "山田さんは今日の会議に出席できないと言っていました。",
        requiredKeywords: ["と言っていました", "といっていました", "と言いました", "といいました"],
        explanation:
          "Convert the quoted verb to plain form (出席できません → 出席できない) before と言っていました.",
      },
      {
        cue: "Report what Suzuki said earlier: “I will finish the report by Friday.”",
        sourceSentence: "鈴木さん：「金曜日までにレポートを出します。」",
        placeholder: "鈴木さんは金曜日までに...",
        sampleAnswer: "鈴木さんは金曜日までにレポートを出すと言っていました。",
        requiredKeywords: ["と言っていました", "といっていました", "と言いました", "といいました"],
        explanation:
          "Use the plain form (出します → 出す) + と言っていました to relay what someone said.",
      },
    ],
  },

  "mnn33-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "“No parking” is written on that sign.",
        patternHint: "Pattern: あそこに「〜」と書いてあります / 〜という意味です",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "あの看板に「駐車禁止」と書いてあります。",
        requiredKeywords: ["と書いて", "とかいて", "という意味", "といういみ"],
        explanation:
          "Use 「〜」と書いてあります to quote what is written on a sign, notice, or label.",
      },
      {
        cue: "Could you please tell Mr. Sato that I will call him back later?",
        patternHint: "Pattern: [Plain form] + と伝えていただけませんか",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "佐藤さんに後で電話すると伝えていただけませんか。",
        requiredKeywords: ["と伝えて", "とつたえて"],
        explanation:
          "Put the message in plain form (電話する) right before と伝えていただけませんか.",
      },
    ],
  },

  // ── MNN Lesson 34 ──────────────────────────────────────────────────────────
  "mnn34-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "You want to say “I drink coffee without putting sugar in it.” Which sentence is natural?",
        options: [
          {
            text: "砂糖を入れないでコーヒーを飲みます。",
            correct: true,
            explanation:
              "V-ないで expresses doing action B without doing action A (drinking coffee without adding sugar).",
          },
          {
            text: "砂糖を入れなくてコーヒーを飲みます。",
            correct: false,
            explanation:
              "〜なくて implies cause or reason (“because I didn’t add sugar”), not an accompanying manner.",
          },
          {
            text: "砂糖を入れないあとでコーヒーを飲みます。",
            correct: false,
            explanation:
              "あとで only attaches to V-た or N の, never to V-ない.",
          },
        ],
      },
      {
        prompt:
          "You want to say “I went to bed without brushing my teeth last night.” Which sentence uses the right form?",
        options: [
          {
            text: "きのうの夜、歯を磨かなくて寝ました。",
            correct: false,
            explanation:
              "〜なくて expresses a reason rather than doing something without another action.",
          },
          {
            text: "きのうの夜、歯を磨かないで寝ました。",
            correct: true,
            explanation:
              "V-ないで (磨かないで) naturally expresses doing the main action without doing the first one.",
          },
          {
            text: "きのうの夜、歯を磨かないあとで寝ました。",
            correct: false,
            explanation:
              "あとで requires V-た (磨いたあとで) and means “after”, not “without”.",
          },
        ],
      },
    ],
  },

  "mnn34-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Use あとで to mark sequential order (“after taking a shower, I study”)",
        before: "シャワーを",
        baseVerb: "浴びる",
        after: "あとで、日本語を勉強します。",
        acceptedAnswers: ["浴びた", "あびた"],
        answerDisplay: "浴びた (あびた)",
        explanation:
          "Always use the た-form before あとで (浴びたあとで), even for habitual or future actions.",
      },
      {
        cue: "Use あとで to mark sequential order (“after checking the email, I will reply”)",
        before: "メールを",
        baseVerb: "確認する",
        after: "あとで、すぐ返事します。",
        acceptedAnswers: ["確認した", "かくにんした"],
        answerDisplay: "確認した (かくにんした)",
        explanation:
          "Before あとで, the verb is always in た-form (確認したあとで).",
      },
    ],
  },

  "mnn34-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine into one sentence using V-ないで (“listen to the audio without looking at the script”)",
        sourceSentence: "スクリプトを見ません。音声を聞きます。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "スクリプトを見ないで、音声を聞きます。",
        requiredKeywords: ["見ないで", "みないで"],
        explanation:
          "Change 見ません to 見ないで to express listening without looking at the script.",
      },
      {
        cue: "Combine into one sentence using V-ないで (“go to the station without taking a taxi”)",
        sourceSentence: "タクシーに乗りません。駅まで歩きました。",
        placeholder: "Type the rewritten Japanese sentence...",
        sampleAnswer: "タクシーに乗らないで、駅まで歩きました。",
        requiredKeywords: ["乗らないで", "のらないで"],
        explanation:
          "Use the ない-form + で (乗らないで) to say you walked instead of taking a taxi.",
      },
    ],
  },

  "mnn34-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "Please assemble the chair just as shown in the instructions.",
        patternHint: "Pattern: [V-た / N の] とおりに ...",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "説明書のとおりに、いすを組み立ててください。",
        requiredKeywords: ["とおりに", "通りに"],
        explanation:
          "Use N のとおりに or V-た とおりに to say “in the exact way / according to”.",
      },
      {
        cue: "After finishing dinner, I always go for a short walk.",
        patternHint: "Pattern: [V-た / N の] あとで ...",
        placeholder: "Write your own Japanese sentence...",
        sampleAnswer: "晩ごはんを食べたあとで、いつも少し散歩します。",
        requiredKeywords: ["あとで", "後で"],
        explanation:
          "Attach あとで to V-た (食べたあとで) or N の (晩ごはんのあとで).",
      },
    ],
  },

  // ── Défi 3 Unit 5 ──────────────────────────────────────────────────────────
  "defi35-transform-bienque": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Combine with a concession using “bien que”",
        sourceSentence: "Cet outil est gratuit, mais peu d’étudiants l’utilisent.",
        placeholder: "Bien que cet outil...",
        sampleAnswer: "Bien que cet outil soit gratuit, peu d’étudiants l’utilisent.",
        requiredKeywords: ["bien que", "soit"],
        explanation:
          "bien que introduces a concession clause and requires the subjonctif présent (être → soit).",
      },
      {
        cue: "Combine with a concession using “bien que”",
        sourceSentence: "Ce film dure trois heures, mais il reste captivant du début à la fin.",
        placeholder: "Bien que ce film...",
        sampleAnswer: "Bien que ce film dure trois heures, il reste captivant du début à la fin.",
        requiredKeywords: ["bien que", "dure"],
        explanation:
          "Use bien que + subjonctif (durer → qu’il dure) and drop “mais” when joining the two clauses.",
      },
    ],
  },

  "defi35-produce-subjpasse": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I am sorry that you missed the train this morning.",
        patternHint: "Pattern: Je suis désolé(e) / Je regrette que + avoir/être (subj.) + participe passé",
        placeholder: "Je suis désolé(e) que tu...",
        sampleAnswer: "Je suis désolé que tu aies raté le train ce matin.",
        requiredKeywords: ["que", "qu'", "qu’", "aies", "sois", "ait", "soit"],
        explanation:
          "Use the subjonctif passé (aies raté) because missing the train happened before your feeling of regret.",
      },
      {
        cue: "I am glad that they arrived safely before the storm.",
        patternHint: "Pattern: Je suis content(e) / ravi(e) que + avoir/être (subj.) + participe passé",
        placeholder: "Je suis content(e) qu’ils...",
        sampleAnswer: "Je suis contente qu’ils soient bien arrivés avant l’orage.",
        requiredKeywords: ["que", "qu'", "qu’", "soient", "aient"],
        explanation:
          "Verbs of movement like arriver take être in the subjonctif passé (qu’ils soient arrivés) with agreement. Put bien before the past participle (bien arrivés) to mean “arrived safely” (arrivés bien avant means “well before”).",
      },
    ],
  },

  "defi35-cloze-prendre": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate in the subjonctif présent after “pour que”",
        before: "Nous avons préparé un résumé pour qu’elle",
        baseVerb: "prendre",
        after: "sa décision plus vite.",
        acceptedAnswers: ["prenne"],
        answerDisplay: "prenne",
        explanation:
          "From ils prennent → stem prenn- + -e → qu’elle prenne.",
      },
      {
        cue: "Conjugate in the subjonctif présent after “pour que” (nous)",
        before: "Il nous laisse du temps pour que nous",
        baseVerb: "prendre",
        after: "du recul sur ce projet.",
        acceptedAnswers: ["prenions"],
        answerDisplay: "prenions",
        explanation:
          "For nous and vous, prendre uses the nous-stem (pren-) + -ions → que nous prenions (one n).",
      },
    ],
  },

  "defi35-cloze-bienque-etre": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate être in the subjonctif présent after bien que (nous)",
        before: "Bien que nous",
        baseVerb: "être",
        after: "en vacances, il consulte encore ses e-mails.",
        acceptedAnswers: ["soyons"],
        answerDisplay: "soyons",
        explanation:
          "bien que triggers the subjonctif présent: être (nous) → que nous soyons.",
      },
      {
        cue: "Conjugate être in the subjonctif présent after bien que (ils)",
        before: "Bien que ces livres",
        baseVerb: "être",
        after: "anciens, ils se lisent très facilement.",
        acceptedAnswers: ["soient"],
        answerDisplay: "soient",
        explanation:
          "bien que triggers the subjonctif présent: être (ils/elles) → qu’ils soient.",
      },
    ],
  },

  "defi35-conj-voir-subjpasse": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate voir in the negative subjonctif passé (il, anteriority after ça m’étonne que)",
        before: "Ça m’étonne qu’il",
        baseVerb: "ne pas encore voir",
        after: "ce message.",
        acceptedAnswers: ["n'ait pas encore vu", "n’ait pas encore vu"],
        answerDisplay: "n’ait pas encore vu",
        explanation:
          "In negative compound tenses, ne...pas encore wraps the auxiliary before the past participle: qu’il n’ait pas encore vu.",
      },
      {
        cue: "Conjugate voir in the subjonctif passé (vous, anteriority after je suis ravi que)",
        before: "Je suis ravi que vous",
        baseVerb: "voir",
        after: "cette exposition avant sa fermeture.",
        acceptedAnswers: ["ayez vu"],
        answerDisplay: "ayez vu",
        explanation:
          "Subjonctif passé for vous = que vous ayez + past participle vu.",
      },
    ],
  },

  "defi35-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate comprendre in the subjonctif présent after pour que (tu)",
        before: "Je te donne un exemple concret pour que tu",
        baseVerb: "comprendre",
        after: "la nuance tout de suite.",
        acceptedAnswers: ["comprennes"],
        answerDisplay: "comprennes",
        explanation:
          "Different subjects (je / tu) require pour que + subjonctif présent: que tu comprennes.",
      },
      {
        cue: "Conjugate comprendre in the subjonctif présent after afin que (nous)",
        before: "Elle parle lentement afin que nous",
        baseVerb: "comprendre",
        after: "chaque étape du processus.",
        acceptedAnswers: ["comprenions"],
        answerDisplay: "comprenions",
        explanation:
          "For nous, comprendre uses the single-n stem (compren-) + -ions → que nous comprenions.",
      },
    ],
  },

  "defi35-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate avoir in the subjonctif passé to express regret about a past event (tu)",
        before: "Je suis désolé que tu",
        baseVerb: "avoir",
        after: "tant de problèmes avec ta connexion hier.",
        acceptedAnswers: ["aies eu"],
        answerDisplay: "aies eu",
        explanation:
          "Subjonctif passé of avoir for tu = que tu aies + eu.",
      },
      {
        cue: "Conjugate avoir in the subjonctif passé to express surprise (ils)",
        before: "C’est incroyable qu’ils",
        baseVerb: "avoir",
        after: "le temps de tout finir en un week-end.",
        acceptedAnswers: ["aient eu"],
        answerDisplay: "aient eu",
        explanation:
          "Subjonctif passé of avoir for ils = qu’ils aient + eu.",
      },
    ],
  },

  "defi35-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence correctly expresses concession (“Although it is raining, we are going out for a walk”)?",
        options: [
          {
            text: "Bien qu’il pleuve, nous sortons faire une promenade.",
            correct: true,
            explanation:
              "Correct! Bien que always takes the subjonctif (pleuvoir → qu’il pleuve).",
          },
          {
            text: "Bien qu’il pleut, nous sortons faire une promenade.",
            correct: false,
            explanation:
              "Bien que requires the subjonctif (pleuve), not the indicative (pleut).",
          },
          {
            text: "Malgré qu’il pleut, nous sortons faire une promenade.",
            correct: false,
            explanation:
              "Avoid malgré que: use malgré la pluie (noun) or bien qu’il pleuve (subjonctif).",
          },
        ],
      },
      {
        prompt:
          "Which sentence correctly expresses concession (“Although she is tired, she keeps studying”)?",
        options: [
          {
            text: "Malgré qu’elle soit fatiguée, elle continue à étudier.",
            correct: false,
            explanation:
              "Avoid malgré que in standard French. Use bien que + subjonctif or malgré + noun.",
          },
          {
            text: "Bien qu’elle est fatiguée, elle continue à étudier.",
            correct: false,
            explanation:
              "Bien que triggers the subjonctif (soit), not the indicative (est).",
          },
          {
            text: "Bien qu’elle soit fatiguée, elle continue à étudier.",
            correct: true,
            explanation:
              "Correct! Bien que + subjonctif (soit) is the standard concession structure before a clause.",
          },
        ],
      },
    ],
  },

  "defi35-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Rewrite this concession using bien que + subjonctif instead of malgré + noun",
        sourceSentence: "Malgré le bruit dans le café, j’ai pu me concentrer.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Bien qu’il y ait du bruit dans le café, j’ai pu me concentrer.",
        requiredKeywords: ["bien qu", "ait"],
        explanation:
          "Convert Malgré le bruit into a full clause with bien que + subjonctif (qu’il y ait du bruit).",
      },
      {
        cue: "Rewrite this concession using bien que + subjonctif instead of malgré + noun",
        sourceSentence: "Malgré le froid, beaucoup de gens font du vélo le matin.",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Bien qu’il fasse froid, beaucoup de gens font du vélo le matin.",
        requiredKeywords: ["bien qu", "fasse"],
        explanation:
          "Turn Malgré le froid into Bien qu’il fasse froid (faire in the subjonctif présent).",
      },
    ],
  },

  "defi35-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "I write down new words in a notebook so that I don’t forget them.",
        patternHint: "Pattern: ... pour / afin de + infinitif (same subject) OR pour que + subjonctif (different subjects)",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Je note les nouveaux mots dans un carnet pour ne pas les oublier.",
        requiredKeywords: ["pour", "afin"],
        explanation:
          "Notice both clauses share the same subject (je), so use pour / afin de + infinitif rather than pour que.",
      },
      {
        cue: "She sent the slides early so that everyone could prepare questions.",
        patternHint: "Pattern: ... pour que / afin que + [sujet différent] + [subjonctif présent]",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Elle a envoyé les diapositives tôt pour que tout le monde puisse préparer des questions.",
        requiredKeywords: ["pour qu", "afin qu"],
        explanation:
          "Two different subjects (elle / tout le monde) trigger pour que or afin que + subjonctif présent (puisse).",
      },
    ],
  },

  "notes-fr-nuance-passer": {
    exerciseType: "nuance",
    variants: [
      {
        prompt: "Which sentence naturally translates “We spent the whole weekend reading”?",
        options: [
          {
            text: "Nous avons passé tout le week-end à lire.",
            correct: true,
            explanation:
              "French uses passer + [time] + à + infinitif for spending time doing an activity.",
          },
          {
            text: "Nous avons dépensé tout le week-end à lire.",
            correct: false,
            explanation:
              "dépenser is used for money or energy, not time.",
          },
        ],
      },
      {
        prompt: "Which sentence naturally contrasts spending money and spending time?",
        options: [
          {
            text: "J’ai passé beaucoup d’argent, mais j’ai dépensé peu de temps là-bas.",
            correct: false,
            explanation:
              "Both verbs are swapped: you spend money with dépenser and spend time with passer.",
          },
          {
            text: "J’ai dépensé beaucoup d’argent, mais j’ai passé peu de temps là-bas.",
            correct: true,
            explanation:
              "Correct! dépenser de l’argent (spend money) and passer du temps (spend time).",
          },
        ],
      },
    ],
  },

  "notes-fr-nuance-concession": {
    exerciseType: "nuance",
    variants: [
      {
        prompt: "Which concession structure is grammatically correct with a noun phrase?",
        options: [
          {
            text: "Malgré son manque de temps, elle lit vingt pages chaque soir.",
            correct: true,
            explanation:
              "malgré goes directly before a noun phrase (son manque de temps).",
          },
          {
            text: "Bien que son manque de temps, elle lit vingt pages chaque soir.",
            correct: false,
            explanation:
              "bien que must introduce a full clause with a conjugated verb in the subjonctif.",
          },
        ],
      },
      {
        prompt: "Pick the sentence that pairs the concession connector with the right complement:",
        options: [
          {
            text: "Malgré que la pluie tombe fort, le marché reste ouvert.",
            correct: false,
            explanation:
              "Avoid malgré que: use malgré la pluie (noun) or même si la pluie tombe fort.",
          },
          {
            text: "Malgré la pluie, le marché reste ouvert.",
            correct: true,
            explanation:
              "Clean and natural: malgré + noun (la pluie).",
          },
        ],
      },
    ],
  },

  // ── Défi 3 Unit 6 ──────────────────────────────────────────────────────────
  "defi36-nuance-tv": {
    exerciseType: "nuance",
    variants: [
      {
        prompt: "Pick the natural French phrasing for “I heard this interview on the radio”:",
        options: [
          {
            text: "J’ai entendu cette interview à la radio.",
            correct: true,
            explanation:
              "French uses à la radio / à la télé (not dans la radio) for broadcast media.",
          },
          {
            text: "J’ai entendu cette interview dans la radio.",
            correct: false,
            explanation:
              "dans la radio sounds like physically inside the device. Use à la radio.",
          },
        ],
      },
      {
        prompt: "Pick the natural French phrasing for “She never watches debates on TV”:",
        options: [
          {
            text: "Elle jamais regarde les débats à la télé.",
            correct: false,
            explanation:
              "ne ... jamais must wrap the conjugated verb (ne regarde jamais).",
          },
          {
            text: "Elle ne regarde jamais les débats à la télé.",
            correct: true,
            explanation:
              "Correct ne ... jamais placement around regarde, plus à la télé.",
          },
        ],
      },
    ],
  },

  "defi36-transform-passive": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Put the spotlight on the campaign using the passive voice",
        sourceSentence: "Une association locale a lancé cette campagne.",
        placeholder: "Cette campagne...",
        sampleAnswer: "Cette campagne a été lancée par une association locale.",
        requiredKeywords: ["a été lancée", "lancée par"],
        explanation:
          "Passive passé composé = a été + past participle agreeing with the feminine subject (cette campagne → lancée).",
      },
      {
        cue: "Put the spotlight on the articles using the passive voice",
        sourceSentence: "Des journalistes spécialisés ont rédigé ces articles.",
        placeholder: "Ces articles...",
        sampleAnswer: "Ces articles ont été rédigés par des journalistes spécialisés.",
        requiredKeywords: ["ont été rédigés", "rédigés par"],
        explanation:
          "Plural subject (ces articles) takes ont été + masculine plural agreement (rédigés).",
      },
    ],
  },

  "defi36-cloze-passif": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Complete the passive voice (past participle agreement)",
        before: "Cette émission a été",
        baseVerb: "diffuser",
        after: "en direct hier soir.",
        acceptedAnswers: ["diffusée"],
        answerDisplay: "diffusée",
        explanation:
          "With être in the passive voice, the past participle agrees with cette émission (f.sg. → diffusée).",
      },
      {
        cue: "Complete the passive voice (past participle agreement)",
        before: "Tous les témoignages ont été",
        baseVerb: "recueillir",
        after: "avant la publication.",
        acceptedAnswers: ["recueillis"],
        answerDisplay: "recueillis",
        explanation:
          "Tous les témoignages is masculine plural, so recueillir agrees as recueillis.",
      },
    ],
  },

  "defi36-conj-pouvoir-discours": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Report this in past reported speech.",
        sourceSentence: "La responsable confirme : « Vous pouvez échanger l’article sous trente jours. »",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "La responsable a confirmé que nous pouvions échanger l’article sous trente jours.",
        requiredKeywords: ["confirmé qu", "pouvions"],
        explanation:
          "After a past reporting verb (a confirmé que), présent shifts to imparfait: vous pouvez → que nous pouvions.",
      },
      {
        cue: "Report this in past reported speech.",
        sourceSentence: "Les livreurs assurent : « Nous pouvons livrer le colis avant vendredi. »",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Les livreurs ont assuré qu’ils pouvaient livrer le colis avant vendredi.",
        requiredKeywords: ["assuré qu", "pouvaient"],
        explanation:
          "After ont assuré que, présent shifts to imparfait: nous pouvons → qu’ils pouvaient.",
      },
    ],
  },

  "defi36-produce-1": {
    exerciseType: "produce",
    variants: [
      {
        cue: "The journalist said that the investigation would continue next week.",
        patternHint: "Pattern: Le/La journaliste a dit que + [conditionnel présent]",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "La journaliste a dit que l’enquête continuerait la semaine suivante.",
        requiredKeywords: ["dit qu", "expliqué qu", "annoncé qu", "affirmé qu"],
        explanation:
          "After a past reporting verb (a dit), futur simple shifts to conditionnel présent (continuera → continuerait).",
      },
      {
        cue: "He told me that he had already read the article.",
        patternHint: "Pattern: Il m’a dit que + [plus-que-parfait]",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Il m’a dit qu’il avait déjà lu l’article.",
        requiredKeywords: ["dit qu", "expliqué qu", "raconté qu", "avait"],
        explanation:
          "After a past reporting verb (a dit), passé composé shifts back to plus-que-parfait (a lu → avait lu).",
      },
      {
        cue: "She told me that she was going to repair her old bike.",
        patternHint: "Pattern: Elle m’a dit que + [imparfait de aller + infinitif]",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Elle m’a dit qu’elle allait réparer son vieux vélo.",
        requiredKeywords: ["dit qu", "expliqué qu", "raconté qu", "allait"],
        explanation:
          "After a past reporting verb (a dit), futur proche (va réparer) shifts to aller in the imparfait + infinitif (allait réparer), matching English 'was going to'.",
      },
    ],
  },

  "defi36-cloze-1": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Put publier into the passive voice at the passé composé",
        before: "Ces photos",
        baseVerb: "publier",
        after: "sans l’autorisation de l’auteur.",
        acceptedAnswers: ["ont été publiées"],
        answerDisplay: "ont été publiées",
        explanation:
          "Passive passé composé = ont été + feminine plural agreement with ces photos (publiées).",
      },
      {
        cue: "Put traduire into the passive voice at the passé composé",
        before: "Ce roman",
        baseVerb: "traduire",
        after: "en quinze langues.",
        acceptedAnswers: ["a été traduit"],
        answerDisplay: "a été traduit",
        explanation:
          "Passive passé composé = a été + past participle agreeing with ce roman (m.sg. → traduit).",
      },
    ],
  },

  "defi36-cloze-2": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Conjugate dire in the subjonctif présent after douter que (ils)",
        before: "Je doute qu’ils",
        baseVerb: "dire",
        after: "toute la vérité pendant la conférence.",
        acceptedAnswers: ["disent"],
        answerDisplay: "disent",
        explanation:
          "douter que triggers the subjonctif présent: ils disent → qu’ils disent.",
      },
      {
        cue: "Conjugate dire in the subjonctif présent after je ne pense pas que (tu)",
        before: "Je ne pense pas que tu",
        baseVerb: "dire",
        after: "cela par méchanceté.",
        acceptedAnswers: ["dises"],
        answerDisplay: "dises",
        explanation:
          "Negated opinion (je ne pense pas que) expresses doubt and triggers the subjonctif: que tu dises.",
      },
    ],
  },

  "defi36-cloze-3": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Connect the reporting verb to the action (past reported speech)",
        before: "La caissière a demandé aux clients",
        baseVerb: "apporter",
        after: "leurs propres sacs réutilisables.",
        acceptedAnswers: ["d’apporter", "d'apporter"],
        answerDisplay: "d’apporter",
        explanation:
          "demander à quelqu’un takes de + infinitif. Before a vowel, de elides to d’ (d’apporter).",
      },
      {
        cue: "Connect the reporting verb to the action (past reported speech)",
        before: "Le maire a demandé aux habitants",
        baseVerb: "trier",
        after: "leurs emballages en plastique.",
        acceptedAnswers: ["de trier"],
        answerDisplay: "de trier",
        explanation:
          "In past reported speech, demander à quelqu’un connects to the requested action with de + infinitif (de trier).",
      },
    ],
  },

  "defi36-cloze-4": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Connect the reporting verb to the action (past reported speech)",
        before: "Le technicien a conseillé aux utilisateurs",
        baseVerb: "éteindre",
        after: "leurs appareils la nuit.",
        acceptedAnswers: ["d’éteindre", "d'éteindre"],
        answerDisplay: "d’éteindre",
        explanation:
          "conseiller à quelqu’un takes de + infinitif. Before a vowel, de elides to d’ (d’éteindre).",
      },
      {
        cue: "Connect the reporting verb to the action (past reported speech)",
        before: "Le médecin a conseillé à sa patiente",
        baseVerb: "réduire",
        after: "sa consommation de sucre.",
        acceptedAnswers: ["de réduire"],
        answerDisplay: "de réduire",
        explanation:
          "In past reported speech, conseiller à quelqu’un connects to the advised action with de + infinitif (de réduire).",
      },
    ],
  },

  "defi36-cloze-5": {
    exerciseType: "cloze",
    variants: [
      {
        cue: "Connect the reporting verb to the action (past reported speech)",
        before: "Le professeur a dit aux élèves",
        baseVerb: "écouter",
        after: "attentivement le reportage.",
        acceptedAnswers: ["d’écouter", "d'écouter"],
        answerDisplay: "d’écouter",
        explanation:
          "When reporting an order or instruction, dire à quelqu’un takes de + infinitif. Before a vowel, de elides to d’ (d’écouter).",
      },
      {
        cue: "Connect the reporting verb to the action (past reported speech)",
        before: "La directrice a dit à son équipe",
        baseVerb: "publier",
        after: "le rectificatif dès ce soir.",
        acceptedAnswers: ["de publier"],
        answerDisplay: "de publier",
        explanation:
          "When reporting an order or instruction, dire à quelqu’un takes de + infinitif (de publier) rather than que.",
      },
    ],
  },

  "defi36-nuance-1": {
    exerciseType: "nuance",
    variants: [
      {
        prompt:
          "Which sentence correctly contrasts certainty (indicatif) and doubt (subjonctif)?",
        options: [
          {
            text: "Je suis sûr qu’elle a raison, mais je doute qu’il accepte notre proposition.",
            correct: true,
            explanation:
              "Correct! je suis sûr que takes the indicatif (a), while je doute que takes the subjonctif (accepte).",
          },
          {
            text: "Je suis sûr qu’elle ait raison, mais je doute qu’il acceptera notre proposition.",
            correct: false,
            explanation:
              "Both moods are reversed: certainty (je suis sûr que) uses indicatif, doubt (je doute que) uses subjonctif.",
          },
          {
            text: "Je suis sûr qu’elle a raison, mais je doute qu’il acceptera notre proposition.",
            correct: false,
            explanation:
              "je doute que requires the subjonctif (accepte), not the future indicative.",
          },
        ],
      },
      {
        prompt:
          "Which sentence correctly pairs each opinion expression with its mood?",
        options: [
          {
            text: "Il est certain que ce projet réussisse, même si je ne crois pas qu’il est simple.",
            correct: false,
            explanation:
              "il est certain que takes the indicatif (réussira / réussit), while je ne crois pas que takes the subjonctif (soit).",
          },
          {
            text: "Il est certain que ce projet réussira, même si je ne crois pas qu’il soit simple.",
            correct: true,
            explanation:
              "Correct! Certainty (il est certain que) → indicatif (réussira), negated belief (je ne crois pas que) → subjonctif (soit).",
          },
          {
            text: "Il est certain que ce projet réussira, même si je ne crois pas qu’il est simple.",
            correct: false,
            explanation:
              "je ne crois pas que expresses doubt and requires the subjonctif (soit).",
          },
        ],
      },
    ],
  },

  "defi36-transform-1": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Report this in past reported speech.",
        sourceSentence: "Le maire annonce : « Nous ouvrirons une nouvelle médiathèque en septembre. »",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Le maire a annoncé qu’ils ouvriraient une nouvelle médiathèque en septembre.",
        requiredKeywords: ["annoncé qu", "ouvriraient"],
        explanation:
          "After a past reporting verb (a annoncé), futur simple (ouvrirons) shifts to conditionnel présent (ouvriraient).",
      },
      {
        cue: "Report this in past reported speech.",
        sourceSentence: "Mon amie me promet : « Je t’enverrai le lien ce soir. »",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Mon amie m’a promis qu’elle m’enverrait le lien ce soir-là.",
        requiredKeywords: ["promis qu", "enverrait"],
        explanation:
          "Futur simple (enverrai) shifts to conditionnel présent (enverrait), and pronouns adjust (je → elle, te → me).",
      },
    ],
  },

  "defi36-transform-2": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Report this in past reported speech.",
        sourceSentence: "Le boulanger explique : « J’ai réduit mes prix pour éviter les invendus. »",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Le boulanger a expliqué qu’il avait réduit ses prix pour éviter les invendus.",
        requiredKeywords: ["expliqué qu", "avait réduit"],
        explanation:
          "After a past reporting verb (a expliqué que), passé composé (ai réduit) shifts back to plus-que-parfait (avait réduit), and mes becomes ses.",
      },
      {
        cue: "Report this in past reported speech.",
        sourceSentence: "Mes voisins racontent : « Nous avons acheté tous nos meubles d’occasion. »",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Mes voisins ont raconté qu’ils avaient acheté tous leurs meubles d’occasion.",
        requiredKeywords: ["raconté qu", "avaient acheté"],
        explanation:
          "Passé composé (avons acheté) shifts back to plus-que-parfait (avaient acheté), and nous / nos shift to ils / leurs.",
      },
    ],
  },

  "defi36-transform-3": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Report this in past reported speech.",
        sourceSentence: "La caissière demande aux clients : « Apportez vos propres sacs réutilisables ! »",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "La caissière a demandé aux clients d’apporter leurs propres sacs réutilisables.",
        requiredKeywords: ["demandé", "d’apporter", "d'apporter"],
        explanation:
          "In reported speech, an imperative (Apportez !) becomes de + infinitif (d’apporter), and vos shifts to leurs.",
      },
      {
        cue: "Report this in past reported speech.",
        sourceSentence: "Clara propose à ses amis : « Empruntons les livres à la bibliothèque ! »",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Clara a proposé à ses amis d’emprunter les livres à la bibliothèque.",
        requiredKeywords: ["proposé", "d’emprunter", "d'emprunter"],
        explanation:
          "An imperative suggestion (Empruntons !) becomes proposer à quelqu’un de + infinitif (d’emprunter).",
      },
    ],
  },

  "defi36-transform-4": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Report this question in past reported speech.",
        sourceSentence: "Le client demande à la vendeuse : « Est-ce que cet appareil est encore sous garantie ? »",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Le client a demandé à la vendeuse si cet appareil était encore sous garantie.",
        requiredKeywords: ["demandé", "si", "était"],
        explanation:
          "A yes/no question (est-ce que) becomes demander si, and présent (est) shifts to imparfait (était).",
      },
      {
        cue: "Report this question in past reported speech.",
        sourceSentence: "La journaliste demande au responsable : « Avez-vous déjà testé ce système de recyclage ? »",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "La journaliste a demandé au responsable s’il avait déjà testé ce système de recyclage.",
        requiredKeywords: ["demandé", "avait"],
        explanation:
          "A closed question uses si (s’il before il), and passé composé (avez testé) shifts back to plus-que-parfait (avait testé).",
      },
    ],
  },

  "defi36-transform-5": {
    exerciseType: "transform",
    variants: [
      {
        cue: "Report this in past reported speech.",
        sourceSentence: "La mairie explique : « Nous allons installer des bacs de compost dans le quartier. »",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "La mairie a expliqué qu’elle allait installer des bacs de compost dans le quartier.",
        requiredKeywords: ["expliqué qu", "allait installer"],
        explanation:
          "After a past reporting verb (a expliqué que), futur proche (allons installer) shifts to aller in the imparfait + infinitif (allait installer), and nous becomes elle (la mairie).",
      },
      {
        cue: "Report this in past reported speech.",
        sourceSentence: "Mes amis me disent : « Nous allons réduire nos achats en ligne cette année. »",
        placeholder: "Type the rewritten French sentence...",
        sampleAnswer: "Mes amis m’ont dit qu’ils allaient réduire leurs achats en ligne cette année-là.",
        requiredKeywords: ["dit qu", "allaient réduire"],
        explanation:
          "After ont dit que, futur proche (allons réduire) shifts to aller in the imparfait + infinitif (allaient réduire), and nous / nos become ils / leurs.",
      },
    ],
  },

  "defi36-produce-2": {
    exerciseType: "produce",
    variants: [
      {
        cue: "This independent newspaper is read by thousands of students and respected by journalists.",
        patternHint: "Pattern: [Sujet] + [être conjugué] + [participe passé accordé] + par / de ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "Ce journal indépendant est lu par des milliers d’étudiants et respecté des journalistes.",
        requiredKeywords: ["est ", "sont ", "a été", "ont été", "par "],
        explanation:
          "Use être + agreed past participle with par for an action’s agent (lu par) and de/par for an attitude (respecté de).",
      },
      {
        cue: "The old library was renovated by the city and is loved by the whole neighborhood.",
        patternHint: "Pattern: [Sujet] + [être conjugué] + [participe passé accordé] + par / de ...",
        placeholder: "Write your own French sentence...",
        sampleAnswer: "L’ancienne bibliothèque a été rénovée par la ville et elle est aimée de tout le quartier.",
        requiredKeywords: ["a été", "est ", "par ", "de "],
        explanation:
          "Match feminine agreement on both participles (rénovée, aimée) for l’ancienne bibliothèque.",
      },
    ],
  },

  "notes-fr-nuance-atteindre": {
    exerciseType: "nuance",
    variants: [
      {
        prompt: "Pick the verb that means “to reach your goal”:",
        options: [
          {
            text: "Elle a travaillé dur pour atteindre son objectif.",
            correct: true,
            explanation:
              "atteindre = to reach or achieve a goal (atteindre un objectif).",
          },
          {
            text: "Elle a travaillé dur pour attendre son objectif.",
            correct: false,
            explanation:
              "attendre means “to wait for”, not “to reach”.",
          },
        ],
      },
      {
        prompt: "Pick the sentence that correctly uses attendre (“to wait for”):",
        options: [
          {
            text: "J’atteins le bus depuis dix minutes.",
            correct: false,
            explanation:
              "atteindre means “to reach”. For waiting for a bus, use attendre.",
          },
          {
            text: "J’attends le bus depuis dix minutes.",
            correct: true,
            explanation:
              "Correct! attendre takes a direct object with no preposition (attendre le bus).",
          },
        ],
      },
    ],
  },
};
