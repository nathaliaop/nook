import type { StudyItem } from "@/types/nook";

/**
 * Curated, public-safe study items distilled from JP/FR class notes & personal vocab notes
 * (English-glossed, zero personal identifiers or Doc IDs).
 */
export const CLASS_NOTES_STUDY_ITEMS: StudyItem[] = [
  // ==================== Personal JP Vocab Notes ====================
  {
    id: "notes-jp-mimau",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Personal JP Notes",
    payload: {
      word: "見舞う",
      reading: "みまう",
      meaning: "to visit someone who is ill / inquire after someone’s health",
      contextSentence: "入院している友達を見舞いに行きました。",
      exampleSentence: "週末に病気の祖母を見舞う予定です。",
      exampleEnglish: "I plan to visit my sick grandmother this weekend.",
      askHint: "Group I verb (見舞います). Often paired with お見舞い (a get-well visit or gift).",
    },
  },
  {
    id: "notes-jp-ukagau",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Personal JP Notes",
    payload: {
      word: "伺う",
      reading: "うかがう",
      meaning: "to visit / to ask (humble)",
      contextSentence: "明日の午後、先生のお宅へ伺います。",
      exampleSentence: "少し伺いたいことがあるのですが。",
      exampleEnglish: "There is something I would like to ask you.",
      askHint: "Humble equivalent of 行く (to visit someone’s place) and 聞く (to ask/hear).",
    },
  },
  {
    id: "notes-jp-wadai",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Personal JP Notes",
    payload: {
      word: "話題",
      reading: "わだい",
      meaning: "topic, subject of conversation",
      contextSentence: "その映画はいま大きな話題になっています。",
      exampleSentence: "そろそろ別の話題に変えましょう。",
      exampleEnglish: "Let’s change to another topic soon.",
      askHint: "話 (talk) + 題 (title/theme). 話題になる means “to become a hot topic”.",
    },
  },

  // ==================== JP Active Class Notes (MNN II Nuance & Grammar) ====================
  {
    id: "notes-jp-nuance-iru",
    unitId: "mnn-26",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "JP Class Notes · MNN L26",
    payload: {
      prompt: "You want to say “I don’t need a bag.” Which negative form uses the right verb group for 要る (to need)?",
      options: [
        {
          text: "袋はいません。",
          correct: false,
          explanation: "いません is the negative of いる (Group II, to exist for animate beings).",
        },
        {
          text: "袋はいりません。",
          correct: true,
          explanation: "要る (いる, to need) is a Group I verb, so it conjugates 要ります / 要りません.",
        },
      ],
      askHint: "Classic trap: いる (exist, Group II → います) vs 要る (need, Group I → いります).",
    },
  },
  {
    id: "notes-jp-nuance-invite",
    unitId: "mnn-26",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "JP Class Notes · MNN L26",
    payload: {
      prompt: "You notice your friend hasn’t packed for the party and want to confirm with mild surprise: “Aren’t you going to the party?”",
      options: [
        {
          text: "パーティーへ行きませんか。",
          correct: false,
          explanation: "〜ませんか is an invitation (“Won’t you go with me?”).",
        },
        {
          text: "パーティーへ行かないんですか。",
          correct: true,
          explanation: "Plain negative + んですか seeks confirmation or an explanation for what you noticed.",
        },
      ],
      askHint: "食べませんか = Would you like to eat? vs 食べないんですか = Oh, you aren’t going to eat?",
    },
  },
  {
    id: "notes-jp-nuance-kikoeru",
    unitId: "mnn-27",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "JP Class Notes · MNN L27",
    payload: {
      prompt: "Sitting by the window, the sound of ocean waves naturally reaches your ears. Which verb fits?",
      options: [
        {
          text: "窓から海の音が聞けます。",
          correct: false,
          explanation: "聞ける implies deliberate ability to listen via a medium/device (e.g., radio or headphones).",
        },
        {
          text: "窓から海の音が聞こえます。",
          correct: true,
          explanation: "聞こえる describes sound naturally reaching your ears without active effort.",
        },
      ],
      askHint: "Same distinction for 見る: 見られる (can watch via a tool/place) vs 見える (naturally visible).",
    },
  },
  {
    id: "notes-jp-nuance-shika",
    unitId: "mnn-27",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "JP Class Notes · MNN L27",
    payload: {
      prompt: "You want to emphasize that 10 minutes is NOT enough: “I only have 10 minutes left.”",
      options: [
        {
          text: "あと十分だけあります。",
          correct: false,
          explanation: "だけ is neutral (“just 10 minutes”) and pairs with an affirmative verb.",
        },
        {
          text: "あと十分しかありません。",
          correct: true,
          explanation: "しか + negative verb highlights scarcity (“nothing more than 10 minutes”).",
        },
      ],
      askHint: "だけ + affirmative (neutral). しか + negative (emphasizes insufficiency).",
    },
  },
  {
    id: "notes-jp-nuance-tomaru",
    unitId: "mnn-30",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "JP Class Notes · MNN L30",
    payload: {
      prompt: "Which kanji means “to stay overnight at a hotel”?",
      options: [
        {
          text: "ホテルに泊まります。",
          correct: true,
          explanation: "泊まる (water + white) means staying overnight and takes に.",
        },
        {
          text: "ホテルに止まります。",
          correct: false,
          explanation: "止まる means stopping/halting (like a car, bus, or watch).",
        },
      ],
      askHint: "Both read とまります: 泊まる = stay overnight · 止まる = come to a stop.",
    },
  },
  {
    id: "notes-jp-nuance-sumi-kado",
    unitId: "mnn-30",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "JP Class Notes · MNN L30",
    payload: {
      word: "隅 と 角",
      reading: "すみ / かど",
      meaning: "inner corner (隅) vs outer street corner (角)",
      contextSentence: "部屋の隅に机を置いておきました。",
      exampleSentence: "次の角を右に曲がってください。",
      exampleEnglish: "Please turn right at the next street corner.",
      askHint: "隅 (すみ) = inside corner of a room/page · 角 (かど) = outside corner of a street/table.",
    },
  },
  {
    id: "notes-jp-transform-teoku",
    unitId: "mnn-30",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "JP Class Notes · MNN L30",
    payload: {
      cue: "Say you will buy the train tickets in advance before the trip",
      sourceSentence: "旅行の前に切符を買います。",
      placeholder: "旅行の前に切符を...",
      sampleAnswer: "旅行の前に切符を買っておきます。",
      requiredKeywords: ["買っておきます", "かっておきます"],
      explanation: "〜ておきます expresses doing something ahead of time as preparation.",
      askHint: "Also used for leaving something in a state on purpose: 置いておきます (leave placed).",
    },
  },
  {
    id: "notes-jp-nuance-definitely",
    unitId: "mnn-25",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "JP Class Notes · MNN L25–L32",
    payload: {
      prompt: "Your friend asks if you’ll pass the exam you studied hard for. Which word means “surely / I bet (strong expectation)”?",
      options: [
        {
          text: "きっと合格しますよ。",
          correct: true,
          explanation: "きっと expresses strong conviction/prediction about an outcome.",
        },
        {
          text: "ぜひ合格しますよ。",
          correct: false,
          explanation: "ぜひ means “by all means / I’d love to” and pairs with requests, desires, or invitations.",
        },
      ],
      askHint: "ぜひ = strong desire/invitation · きっと = high probability/belief · もちろん = of course (obvious).",
    },
  },
  {
    id: "notes-jp-nuance-soudesu",
    unitId: "mnn-32",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "JP Class Notes · Appearance vs Hearsay",
    payload: {
      prompt: "You see heavy gray clouds and want to say “It looks like it’s about to rain” (visual impression).",
      options: [
        {
          text: "雨が降りそうです。",
          correct: true,
          explanation: "Verb ます-stem + そうです expresses direct visual impression (“looks like it will...”).",
        },
        {
          text: "雨が降るそうです。",
          correct: false,
          explanation: "Plain form + そうです reports hearsay (“I heard on the forecast that it will rain”).",
        },
      ],
      askHint: "Stem + そうです (おいしい→おいしそうです) = looks like · Plain form + そうです (おいしいそうです) = I heard that.",
    },
  },
  {
    id: "notes-jp-transform-ikuratem",
    unitId: "mnn-25",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "JP Class Notes · MNN L25",
    payload: {
      cue: "Express “No matter how much I think, I don’t understand” using いくら〜ても",
      sourceSentence: "考えます → 分かりません。",
      placeholder: "いくら...",
      sampleAnswer: "いくら考えても分かりません。",
      requiredKeywords: ["いくら", "考えても", "かんがえても"],
      explanation: "いくら + て-form + も means “no matter how much...”.",
      askHint: "Works with any verb or adjective: いくら高くても買います (No matter how expensive, I’ll buy it).",
    },
  },
  {
    id: "notes-jp-nuance-agemasu",
    unitId: "mnn-24",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "JP Class Notes · MNN L24",
    payload: {
      prompt: "You want to politely offer to carry your teacher’s heavy bag. Which phrasing avoids sounding patronizing?",
      options: [
        {
          text: "先生、荷物を持ってあげましょうか。",
          correct: false,
          explanation: "〜てあげます can sound condescending (“doing you a favor”) when speaking to superiors.",
        },
        {
          text: "先生、お持ちしましょうか。",
          correct: true,
          explanation: "Offering directly with 〜ましょうか (or humble お持ちしましょうか) is polite and warm.",
        },
      ],
      askHint: "Use 〜てあげます mainly with close peers, children, pets, or third-party descriptions.",
    },
  },

  // ==================== FR Class Notes (Défi 3 Real-World Traps) ====================
  {
    id: "notes-fr-nuance-passer",
    unitId: "defi-3-5",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "FR Class Notes · Défi 3 U5",
    payload: {
      prompt: "Which sentence naturally translates “I spend two hours a day on my phone”?",
      options: [
        {
          text: "Je dépense deux heures par jour sur mon portable.",
          correct: false,
          explanation: "dépenser is for money or energy (dépenser de l’argent / de l’énergie), not time.",
        },
        {
          text: "Je passe deux heures par jour sur mon portable.",
          correct: true,
          explanation: "French uses passer du temps (à + infinitif / sur + nom) for spending time.",
        },
      ],
      askHint: "Rule of thumb: dépenser de l’argent, passer du temps.",
    },
  },
  {
    id: "notes-fr-nuance-atteindre",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "FR Class Notes · Défi 3 U6",
    payload: {
      prompt: "Pick the verb that means “to reach the widest audience”:",
      options: [
        {
          text: "C’est le lieu où l’on peut atteindre le plus de monde.",
          correct: true,
          explanation: "atteindre = to reach / achieve a goal or audience.",
        },
        {
          text: "C’est le lieu où l’on peut attendre le plus de monde.",
          correct: false,
          explanation: "attendre means “to wait for” (no preposition needed).",
        },
      ],
      askHint: "atteindre (to reach, past participle atteint) vs attendre (to wait for, past participle attendu).",
    },
  },
  {
    id: "notes-fr-nuance-concession",
    unitId: "defi-3-5",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "FR Class Notes · Défi 3 U5",
    payload: {
      prompt: "Which concession structure is grammatically correct with a noun phrase?",
      options: [
        {
          text: "Malgré le prix élevé, cet abonnement reste utile.",
          correct: true,
          explanation: "malgré is always followed directly by a noun (never que + clause).",
        },
        {
          text: "Malgré que le prix est élevé, cet abonnement reste utile.",
          correct: false,
          explanation: "Avoid malgré que: use bien que + subjonctif or même si + indicatif before a clause.",
        },
      ],
      askHint: "Three clean concession paths: malgré + nom · bien que / quoique + subjonctif · même si + indicatif.",
    },
  },
  {
    id: "notes-fr-cloze-apres-avoir",
    unitId: "defi-3-4",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "FR Class Notes · Défi 3 U4",
    payload: {
      cue: "Use the infinitif passé after “Après” (“After finishing my studies”)",
      before: "Après",
      baseVerb: "finir",
      after: "mes études, j’ai trouvé mon premier emploi.",
      acceptedAnswers: ["avoir fini"],
      answerDisplay: "avoir fini",
      explanation: "Après + avoir/être + past participle expresses an action completed before the main verb.",
      askHint: "With reflexive verbs use s’être: « Après s’être reposés, ils sont repartis ».",
    },
  },
  {
    id: "notes-fr-cloze-laquelle",
    unitId: "defi-3-3",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "FR Class Notes · Défi 3 U3",
    payload: {
      cue: "Complete with the compound relative pronoun (à + lequel, feminine singular)",
      before: "Tu peux apprendre une langue",
      baseVerb: "s’intéresser à",
      after: "tu t’intéresses vraiment.",
      acceptedAnswers: ["à laquelle"],
      answerDisplay: "à laquelle",
      explanation: "une langue is feminine singular + s’intéresser à → à laquelle.",
      askHint: "Agreement: auquel (m.s.), à laquelle (f.s.), auxquels (m.p.), auxquelles (f.p.).",
    },
  },
  {
    id: "notes-fr-transform-si-passe",
    unitId: "defi-3-3",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "FR Class Notes · Défi 3 U3",
    payload: {
      cue: "Rewrite as a past unreal hypothesis (si + plus-que-parfait → conditionnel passé)",
      sourceSentence: "Je n’ai pas connu cet ami, donc je n’ai pas participé au concours.",
      placeholder: "Si j’avais connu...",
      sampleAnswer: "Si j’avais connu cet ami, j’aurais participé au concours.",
      requiredKeywords: ["avais connu", "aurais participé"],
      explanation: "Unreal past conditions always follow: Si + plus-que-parfait, conditionnel passé.",
      askHint: "Present unreal: Si + imparfait → conditionnel présent. Past unreal: Si + PQP → conditionnel passé.",
    },
  },
];
