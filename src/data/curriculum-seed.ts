import type { GardenBloomEvent, StudyItem } from "@/types/nook";
import { CURRICULUM_UNITS, INITIAL_UNIT_STATES } from "./curriculum-units";
import { BKB_KANJI_STUDY_ITEMS } from "./seed-bkb-kanji";
import { CLASS_NOTES_STUDY_ITEMS } from "./seed-class-notes";
import { DEFI_EXTRA_AND_SPEAK_ITEMS, DEFI_FULL_VOCAB_ITEMS } from "./seed-defi-full";
import { EARLIER_LESSONS_STUDY_ITEMS } from "./seed-earlier-lessons";
import { MNN_FULL_VOCAB_ITEMS, MNN_SPEAK_ITEMS } from "./seed-mnn-full";

export { CURRICULUM_UNITS, INITIAL_UNIT_STATES };

/**
 * Verified active-frontier study items drawn from:
 * - Minna no Nihongo II (1st Ed. Translation & Grammatical Notes) L29–L33
 * - Basic Kanji Book Vol. 1 L14–L16
 * - Défi 3 Units 3–6
 */
const FRONTIER_STUDY_ITEMS: StudyItem[] = [
  // ==================== MNN L33 (Sprint) ====================
  {
    id: "mnn33-vocab-tsutaeru",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "MNN II Trans. p.46",
    payload: {
      word: "伝える",
      reading: "つたえる",
      meaning: "to convey, to pass on a message",
      contextSentence: "部長に会議の時間を伝えていただけませんか。",
      exampleSentence: "ミラーさんに明日十時に来ると伝えていただけませんか。",
      exampleEnglish: "Could you please tell Mr. Miller to come at 10 tomorrow?",
      askHint: "Group II verb (伝えます). Frequently paired with 「〜と伝えていただけませんか」 for polite message relaying.",
    },
  },
  {
    id: "mnn33-vocab-mamoru",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "MNN II Trans. p.46",
    payload: {
      word: "守る",
      reading: "まもる",
      meaning: "to keep, to follow, to obey (a rule or promise)",
      contextSentence: "この部屋の規則を守ってください。",
      exampleSentence: "約束の時間を守ることは大切です。",
      exampleEnglish: "Keeping an appointed time is important.",
      askHint: "Group I verb (守ります). Used for rules (規則を守る), promises (約束を守る), and protecting people.",
    },
  },
  {
    id: "mnn33-vocab-shiyoukinshi",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "MNN II Trans. p.46",
    payload: {
      word: "使用禁止",
      reading: "しようきんし",
      meaning: "Do not use / Out of order",
      contextSentence: "あの洗濯機は「使用禁止」と書いてあります。",
      exampleSentence: "壊れているので、この機械は使用禁止です。",
      exampleEnglish: "Because it is broken, this machine is not to be used.",
      askHint: "Notice the compound pattern: 使用 (use) + 禁止 (prohibition). Compare with 立入禁止 (Keep out).",
    },
  },
  {
    id: "mnn33-vocab-eigyouchuu",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "MNN II Trans. p.46",
    payload: {
      word: "営業中",
      reading: "えいぎょうちゅう",
      meaning: "open for business",
      contextSentence: "入口に「営業中」と書いてあります。",
      exampleSentence: "その店は夜十時まで営業中です。",
      exampleEnglish: "That shop is open for business until 10 PM.",
      askHint: "The suffix 〜中 (ちゅう) marks an ongoing state: 使用中 (in use), 会議中 (in a meeting), 営業中 (open).",
    },
  },
  {
    id: "mnn33-vocab-chuui",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "MNN II Trans. p.46",
    payload: {
      word: "注意する",
      reading: "ちゅういする",
      meaning: "to be careful of, to pay attention to",
      contextSentence: "車に注意して渡ってください。",
      exampleSentence: "夜道では自転車に注意したほうがいいです。",
      exampleEnglish: "You should watch out for bicycles on dark streets.",
      askHint: "Takes the particle に for the thing you watch out for: 車に注意します.",
    },
  },
  {
    id: "mnn33-nuance-request",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "MNN II L33 Grammar",
    payload: {
      prompt: "You want to ask a coworker to pass a message to a client—which is outside their usual duties. Which sounds more respectful?",
      options: [
        {
          text: "田中さんに明日行くと伝えてください。",
          correct: false,
          explanation: "〜てください assumes the request falls inside the listener’s normal role or obligation.",
        },
        {
          text: "田中さんに明日行くと伝えていただけませんか。",
          correct: true,
          explanation: "〜ていただけませんか acknowledges you are asking a favor beyond their strict obligation.",
        },
      ],
      askHint: "Rule of thumb: 〜てください for standard role duties; 〜ていただけませんか when asking an extra favor or speaking upward.",
    },
  },
  {
    id: "mnn33-cloze-prohibitive",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "MNN II L33 Grammar",
    payload: {
      cue: "Write the prohibitive form (“Don’t throw away”)",
      before: "ここにゴミを",
      baseVerb: "捨てる",
      after: "。",
      acceptedAnswers: ["すてるな", "捨てるな"],
      answerDisplay: "捨てるな (すてるな)",
      explanation: "Prohibitive (きんし) simply attaches な to the dictionary form—for all verb groups.",
      askHint: "Unlike imperative (めいれい, where Group I changes u→e and Group II changes る→ろ), prohibitive is always Dictionary Form + な.",
    },
  },
  {
    id: "mnn33-transform-reported",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "MNN II L33 Grammar",
    payload: {
      cue: "Report what Tanaka said earlier: “I will be a little late tomorrow.”",
      sourceSentence: "田中さん：「あした少し遅れます。」",
      placeholder: "田中さんはあした...",
      sampleAnswer: "田中さんはあした少し遅れると言っていました。",
      requiredKeywords: ["と言っていました", "といっていました", "と言いました", "といいました"],
      explanation: "Use plain form + と言っていました to relay what someone said (especially when passing it on).",
      askHint: "と言いました = said directly to me; と言っていました = relayed or mentioned indirectly.",
    },
  },
  {
    id: "mnn33-kanji-tsutaeru",
    unitId: "mnn-33",
    language: "JP",
    exerciseType: "kanji",
    isQuickEligible: true,
    sourceRef: "MNN II L33",
    payload: {
      promptKana: "[つた]える",
      promptMeaning: "to convey (a message)",
      targetKanji: "伝",
      fullWord: "伝える",
      strokeCount: 6,
      askHint: "6 strokes: person radical (亻) on the left, then two horizontals + angled stroke + dot on the right.",
    },
  },

  // ==================== MNN L32 (Maintenance / Backlog Trickle) ====================
  {
    id: "mnn32-vocab-goukaku",
    unitId: "mnn-32",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "MNN II Trans. p.40",
    payload: {
      word: "合格する",
      reading: "ごうかくする",
      meaning: "to pass (an examination)",
      contextSentence: "毎日勉強すれば、きっと試験に合格します。",
      exampleSentence: "日本語の試験に合格しました。",
      exampleEnglish: "I passed the Japanese exam.",
      askHint: "Takes the particle に: 試験に合格する (opposite: 試験に失敗する).",
    },
  },
  {
    id: "mnn32-vocab-suidou",
    unitId: "mnn-32",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "MNN II Trans. p.41",
    payload: {
      word: "水道",
      reading: "すいどう",
      meaning: "faucet, tap, water supply",
      contextSentence: "日本の水道の水は飲むことができます。",
      exampleSentence: "水道の水が止まりました。",
      exampleEnglish: "The tap water stopped running.",
      askHint: "Read すいどう (water + way/channel). Watch out for misreading it as しゅどう.",
    },
  },
  {
    id: "mnn32-reading-package",
    unitId: "mnn-32",
    language: "JP",
    exerciseType: "reading",
    isQuickEligible: true,
    sourceRef: "Unlocked <= MNN L33 & BKB L16",
    payload: {
      instruction: "Read for comprehension — tap any underlined word to peek its reading.",
      segments: [
        { text: "昨日の" },
        { kanji: "夕方", furigana: "ゆうがた" },
        { text: "、" },
        { kanji: "宅配便", furigana: "たくはいびん" },
        { text: "が" },
        { kanji: "届", furigana: "とど" },
        { text: "く" },
        { kanji: "予定", furigana: "よてい" },
        { text: "でしたが、" },
        { kanji: "道", furigana: "みち" },
        { text: "が込んでいて" },
        { kanji: "遅", furigana: "おく" },
        { text: "れてしまいました。" },
        { kanji: "約束", furigana: "やくそく" },
        { text: "の時間に" },
        { kanji: "間", furigana: "ま" },
        { text: "に" },
        { kanji: "合", furigana: "あ" },
        { text: "うか" },
        { kanji: "心配", furigana: "しんぱい" },
        { text: "でしたが、すぐ" },
        { kanji: "伝", furigana: "つた" },
        { text: "えてくれて安心しました。" },
      ],
      translation:
        "A delivery package was scheduled to arrive yesterday late afternoon, but traffic delayed it. I was worried whether it would make the promised time, so I was relieved when they let me know right away.",
      unlockedKanji: ["夕", "方", "届", "予", "定", "道", "遅", "約", "束", "間", "合", "心", "配", "伝"],
      askHint: "Combines L31 予定です, L29 〜てしまいました, L32 心配, and L33 伝える strictly within your unlocked kanji.",
    },
  },

  // ==================== BKB Compound Vocab ====================
  {
    id: "bkb16-vocab-souchou",
    unitId: "bkb-16",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "BKB Vol.1 L16",
    payload: {
      word: "早朝",
      reading: "そうちょう",
      meaning: "early morning",
      contextSentence: "早朝に公園を散歩するのが好きです。",
      exampleSentence: "明日は早朝の電車に乗る予定です。",
      exampleEnglish: "Tomorrow I plan to take an early-morning train.",
      askHint: "On’yomi compound of 早 (そう) + 朝 (ちょう). Compare with kun’yomi 朝早い (あさはやい).",
    },
  },
  {
    id: "bkb14-vocab-chikoku",
    unitId: "bkb-14",
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "BKB Vol.1 L14",
    payload: {
      word: "遅刻",
      reading: "ちこく",
      meaning: "lateness, arriving late",
      contextSentence: "電車が止まったので、遅刻してしまいました。",
      exampleSentence: "会議に遅刻しないように早めに出ます。",
      exampleEnglish: "I’ll leave early so I’m not late for the meeting.",
      askHint: "Compare all three readings of 遅: 遅い (おそい), 遅れる (おくれる), 遅刻 (ちこく).",
    },
  },

  // ==================== Défi 3 U6 (Sprint) ====================
  {
    id: "defi36-vocab-infobesite",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Défi 3 U6 p.87",
    payload: {
      word: "l’infobésité",
      reading: "n.f. · médias",
      meaning: "information overload",
      contextSentence: "Pour éviter l’infobésité, je consulte les actualités une seule fois par jour.",
      exampleSentence: "Le journalisme lent est une réponse directe à l’infobésité.",
      exampleEnglish: "Slow journalism is a direct response to information overload.",
      askHint: "Portmanteau of information + obésité, central to Défi 3 Unité 6 (La jungle de l’information).",
    },
  },
  {
    id: "defi36-nuance-tv",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Défi 3 U6 / Class notes",
    payload: {
      prompt: "Pick the natural French phrasing for “I never watch the news on TV”:",
      options: [
        {
          text: "Je jamais écoute les news dans la télé.",
          correct: false,
          explanation: "ne ... jamais must wrap the conjugated verb, and media uses à la télé / à la radio.",
        },
        {
          text: "Je n’écoute jamais les infos à la télé.",
          correct: true,
          explanation: "Correct ne ... jamais placement + preposition à la télé.",
        },
      ],
      askHint: "Always pair à la télé / à la radio (not dans la télé), and wrap the verb with ne ... jamais.",
    },
  },
  {
    id: "defi36-transform-passive",
    unitId: "defi-3-6",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U6 Grammaire",
    payload: {
      cue: "Put the spotlight on the article using the passive voice",
      sourceSentence: "Un journaliste indépendant a vérifié cette information.",
      placeholder: "Cette information...",
      sampleAnswer: "Cette information a été vérifiée par un journaliste indépendant.",
      requiredKeywords: ["a été vérifiée", "vérifiée par"],
      explanation: "Passive passé composé: être in passé composé (a été) + past participle agreeing with the feminine subject (vérifiée).",
      askHint: "Don’t forget feminine agreement on vérifiée because cette information is feminine.",
    },
  },

  // ==================== Défi 3 U5 (Sprint) ====================
  {
    id: "defi35-transform-bienque",
    unitId: "defi-3-5",
    language: "FR",
    exerciseType: "transform",
    isQuickEligible: false,
    sourceRef: "Défi 3 U5 Grammaire",
    payload: {
      cue: "Combine with a concession using “bien que”",
      sourceSentence: "L’anglais est la langue la plus utile, mais on trouve du contenu dans plusieurs langues.",
      placeholder: "Bien que l’anglais...",
      sampleAnswer: "Bien que l’anglais soit la langue la plus utile, on trouve du contenu dans plusieurs langues.",
      requiredKeywords: ["bien que", "soit"],
      explanation: "bien que always triggers the subjonctif (être → soit), unlike même si + indicatif.",
      askHint: "Remember: bien que / quoique + subjonctif; malgré + nom; même si + indicatif.",
    },
  },
  {
    id: "defi35-produce-subjpasse",
    unitId: "defi-3-5",
    language: "FR",
    exerciseType: "produce",
    isQuickEligible: false,
    sourceRef: "Défi 3 U5 Grammaire",
    payload: {
      cue: "Write 1 sentence expressing surprise about something that already happened (subjonctif passé).",
      patternHint: "Pattern: Ça me surprend / Je suis surpris(e) que + avoir/être (subj.) + participe passé",
      placeholder: "Ça me surprend qu’il ait...",
      sampleAnswer: "Ça me surprend qu’il ait déjà quitté son travail.",
      requiredKeywords: ["que", "qu'", "qu’", "ait", "soit", "aient", "soient", "ayons", "soyons"],
      explanation: "Use subjonctif présent of avoir/être + past participle when the action happened before the feeling of surprise.",
      askHint: "Examples: « Ça m’étonne qu’il soit venu », « C’est scandaleux qu’ils aient interdit ça ».",
    },
  },
  {
    id: "defi35-cloze-prendre",
    unitId: "defi-3-5",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U5 Grammaire",
    payload: {
      cue: "Conjugate in the subjonctif présent after “pour que”",
      before: "Je lui explique calmement pour qu’il",
      baseVerb: "prendre",
      after: "une bonne décision.",
      acceptedAnswers: ["prenne"],
      answerDisplay: "prenne",
      explanation: "Take the ils-stem (ils prennent → prenn-) + -e → qu’il prenne.",
      askHint: "Subjunctive of prendre: que je prenne, tu prennes, il prenne, nous prenions, vous preniez, ils prennent.",
    },
  },
  {
    id: "defi35-vocab-coupdefil",
    unitId: "defi-3-5",
    language: "FR",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Défi 3 U5",
    payload: {
      word: "passer un coup de fil",
      reading: "locution verbale",
      meaning: "to make a quick phone call (téléphoner)",
      contextSentence: "Avant Internet, on passait un coup de fil international très cher.",
      exampleSentence: "Je te passe un coup de fil dès que j’arrive à la gare.",
      exampleEnglish: "I’ll give you a call as soon as I get to the station.",
      askHint: "Everyday idiomatic equivalent of téléphoner à quelqu’un.",
    },
  },

  // ==================== Défi 3 U4 (Maintenance / Trickle) ====================
  {
    id: "defi34-cloze-dont",
    unitId: "defi-3-4",
    language: "FR",
    exerciseType: "cloze",
    isQuickEligible: false,
    sourceRef: "Défi 3 U4 & pronoms-relatifs.pdf",
    payload: {
      cue: "Choose the relative pronoun (que / dont)",
      before: "C’est une chose",
      baseVerb: "avoir peur de",
      after: "j’ai vraiment peur.",
      acceptedAnswers: ["dont"],
      answerDisplay: "dont",
      explanation: "avoir peur DE quelque chose → replaced by dont.",
      askHint: "Any verb or adjective followed by de (parler de, être fier de, avoir besoin de, avoir peur de) uses dont.",
    },
  },
];

export const SEED_STUDY_ITEMS: StudyItem[] = Array.from(
  new Map(
    [
      ...FRONTIER_STUDY_ITEMS,
      ...MNN_FULL_VOCAB_ITEMS,
      ...MNN_SPEAK_ITEMS,
      ...BKB_KANJI_STUDY_ITEMS,
      ...DEFI_FULL_VOCAB_ITEMS,
      ...DEFI_EXTRA_AND_SPEAK_ITEMS,
      ...CLASS_NOTES_STUDY_ITEMS,
      ...EARLIER_LESSONS_STUDY_ITEMS,
    ].map((item) => [item.id, item])
  ).values()
);

/**
 * Clean real starting state: zero demo trees or blooms until the learner earns them.
 */
export const INITIAL_GARDEN_BLOOMS: GardenBloomEvent[] = [];
