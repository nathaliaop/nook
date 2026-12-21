import { READER_VOCAB_UNIT_ID } from "@/lib/koreader-study";
import type { StudyItem } from "@/types/nook";

/**
 * Curated supplemental vocab cards classified under the Stories / Reader pool
 * (`unitId: "reader-vocab"` and `read-vocab-*` IDs) so they appear in Study
 * and count under Stories in Garden -> Roots stats across all devices.
 */
export const BUNDLED_READER_VOCAB_ITEMS: StudyItem[] = [
  {
    id: "read-vocab-jp-1796900001000-hanamizu",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      word: "鼻水",
      reading: "はなみず",
      meaning: "runny nose",
      contextCue: "鼻水が出る",
      contextSentence: "かぜをひいて、朝から鼻水が出ます。",
      exampleSentence: "かぜをひいて、朝から鼻水が出ます。",
      exampleEnglish: "I caught a cold and have had a runny nose since morning.",
    },
  },
  {
    id: "read-vocab-fr-1797681840000-recul",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "vocab",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      word: "le recul",
      reading: "",
      meaning: "perspective, hindsight, a step back (prendre du recul = to step back)",
      contextCue: "prendre du recul",
      contextSentence: "Il faut prendre du recul pour bien analyser la situation.",
      exampleSentence: "Il faut prendre du recul pour bien analyser la situation.",
      exampleEnglish: "You need to step back to analyze the situation properly.",
      askHint:
        "From reculer (to move back). Common in prendre du recul (to step back / gain perspective) and avec le recul (in hindsight).",
    },
  },
  {
    id: "read-vocab-jp-1797769440000-houkokusho-repoto",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You’re submitting a formal weekly status report to your manager at work. Which sentence sounds more natural in a Japanese office?",
      options: [
        {
          text: "今週のレポートを提出します。",
          correct: false,
          explanation:
            "レポート is mainly used for school papers, university essays, or general research write-ups, so using it for a routine workplace document can sound like a school assignment.",
        },
        {
          text: "今週の報告書を提出します。",
          correct: true,
          explanation:
            "報告書 (ほうこくしょ) is the standard business term for formal workplace documents such as status updates, weekly logs, business trip summaries, or incident reports.",
        },
      ],
      askHint:
        "Office document = 報告書 (ほうこくしょ, or 週報 しゅうほう for a weekly report). School or university essay or research write-up = レポート.",
      variants: [
        {
          prompt:
            "You’re telling a classmate that you have to finish a university essay by Friday. Which word fits naturally?",
          options: [
            {
              text: "金曜日までに大学の報告書を書かなければなりません。",
              correct: false,
              explanation:
                "報告書 is a formal workplace or business document, so it sounds overly corporate for a university assignment.",
            },
            {
              text: "金曜日までに大学のレポートを書かなければなりません。",
              correct: true,
              explanation:
                "レポート is the standard word for school papers, university essays, and academic write-ups.",
            },
          ],
          askHint:
            "Academic essay or research paper = レポート. Formal office or business report = 報告書 (ほうこくしょ).",
        },
      ],
    },
  },
  {
    id: "read-vocab-fr-1797856000000-libraire-librairie",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You want to say that the bookseller (the person) announced a book swap for Saturday. Which sentence is right?",
      options: [
        {
          text: "La librairie a annoncé qu'il allait organiser un échange de livres samedi.",
          correct: false,
          explanation:
            "La librairie is the bookshop (the place), not the person who runs it, and it is feminine so it also clashes with il.",
        },
        {
          text: "Le libraire a annoncé qu'il allait organiser un échange de livres samedi.",
          correct: true,
          explanation:
            "Le libraire (or la libraire) is the bookseller (the person). It pairs with the matching subject pronoun il (or elle for la libraire).",
        },
      ],
      askHint:
        "Person = le/la libraire (bookseller). Shop = la librairie (bookshop). Library = la bibliothèque.",
      variants: [
        {
          prompt:
            "You want to tell a friend that you bought a novel at the neighborhood bookshop. Which sentence is right?",
          options: [
            {
              text: "J'ai acheté ce roman dans le libraire du quartier.",
              correct: false,
              explanation:
                "Le libraire is the bookseller (a person), so you cannot buy a book inside le libraire. Use chez le libraire for the person or dans la librairie for the shop.",
            },
            {
              text: "J'ai acheté ce roman dans la librairie du quartier.",
              correct: true,
              explanation:
                "La librairie is the bookshop (the place where books are sold), so dans la librairie du quartier is natural.",
            },
          ],
          askHint:
            "Bookshop (place) = la librairie. Bookseller (person) = le/la libraire (use chez le libraire when referring to the person).",
        },
      ],
    },
  },
  {
    id: "read-vocab-fr-1797856060000-allaient-aillent",
    unitId: READER_VOCAB_UNIT_ID,
    language: "FR",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You are reporting a past statement: your friends told you they were going to cut back on online shopping. Which sentence uses the right form of aller?",
      options: [
        {
          text: "Mes amis m'ont dit qu'ils aillent réduire leurs achats en ligne cette année-là.",
          correct: false,
          explanation:
            "Aillent is the present subjunctive of aller. A factual statement after ont dit que takes the indicative, not the subjunctive.",
        },
        {
          text: "Mes amis m'ont dit qu'ils allaient réduire leurs achats en ligne cette année-là.",
          correct: true,
          explanation:
            "After a past reporting verb like ont dit que, futur proche (allons réduire) shifts to aller in the imparfait (allaient) + infinitive.",
        },
      ],
      askHint:
        "Reported statement (ont dit que) takes imparfait indicative: allaient. Wish, demand, or necessity (veulent que, il faut que) takes subjunctive: aillent.",
      variants: [
        {
          prompt:
            "You want to say that the teacher wants the students to go to the library before noon. Which sentence uses the right form of aller?",
          options: [
            {
              text: "Le professeur veut que les élèves allaient à la bibliothèque avant midi.",
              correct: false,
              explanation:
                "Allaient is the imparfait indicative. Verbs of wishing or demanding like vouloir que require the subjunctive.",
            },
            {
              text: "Le professeur veut que les élèves aillent à la bibliothèque avant midi.",
              correct: true,
              explanation:
                "Vouloir que triggers the subjunctive, so aller takes its third-person plural subjunctive form aillent.",
            },
          ],
          askHint:
            "Vouloir que / demander que / il faut que trigger the subjunctive: qu'ils aillent. Past reported speech (ont dit que) shifts futur proche to imparfait: qu'ils allaient.",
        },
      ],
    },
  },
  {
    id: "read-vocab-jp-1797866100000-kippu-chiketto",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "nuance",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      prompt:
        "You’re at a JR station and want to ask where to buy a regular train ticket. Which sentence sounds more natural?",
      options: [
        {
          text: "すみません、電車のチケットはどこで買えますか。",
          correct: false,
          explanation:
            "チケット is mainly used for entertainment, events (concerts, movies, museums), and plane flights. For Shinkansen it can refer to digital reservations or app QR codes, but 切符 remains the standard everyday word for train tickets.",
        },
        {
          text: "すみません、電車の切符はどこで買えますか。",
          correct: true,
          explanation:
            "切符 (きっぷ) is used for land transportation like trains, buses, and subways. That is why JR stations label their ticket machines and counters きっぷうりば.",
        },
      ],
      askHint:
        "Land transport (trains, buses, subways) = 切符 (きっぷ, as in JR's きっぷうりば). Concerts, movies, museums, flights (and digital/QR Shinkansen reservations) = チケット.",
      variants: [
        {
          prompt:
            "You’re telling a friend that you bought two concert tickets for Saturday. Which word fits naturally?",
          options: [
            {
              text: "土曜日のコンサートの切符を二枚買いました。",
              correct: false,
              explanation:
                "切符 is used for land transportation like trains, buses, and subways, so it sounds unnatural for a concert.",
            },
            {
              text: "土曜日のコンサートのチケットを二枚買いました。",
              correct: true,
              explanation:
                "チケット is the standard word for entertainment and events, such as concerts, movies, and museums, as well as plane flights.",
            },
          ],
          askHint:
            "Entertainment, events (concerts, movies, museums), and flights = チケット. Everyday trains, buses, and subways = 切符 (きっぷ).",
        },
      ],
    },
  },
  {
    id: "read-vocab-jp-1797866200000-spell-chiketto",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      cue: "Spell the katakana loanword for “ticket” (concert, movie, museum, flight)",
      before: "土曜日のコンサートの",
      baseVerb: "ticket (katakana)",
      after: "を二枚買いました。",
      acceptedAnswers: ["チケット"],
      answerDisplay: "チケット",
      explanation:
        "チケット uses チ + ケ + small ッ + ト (not ティケット or チケト).",
      askHint:
        "Katakana spelling trap: チ (chi) + ケ (ke) + small ッ + ト (to) = チケット.",
    },
  },
  {
    id: "read-vocab-jp-1797866260000-spell-ryokou",
    unitId: READER_VOCAB_UNIT_ID,
    language: "JP",
    exerciseType: "cloze",
    isQuickEligible: true,
    sourceRef: "Stories",
    payload: {
      cue: "Spell “trip / travel” in hiragana",
      before: "来月、北海道へ",
      baseVerb: "trip / travel (hiragana)",
      after: "に行きます。",
      acceptedAnswers: ["りょこう"],
      answerDisplay: "りょこう",
      explanation:
        "りょこう has small ょ (りょ) and a long vowel こう (not りょこ or りょうこう).",
      askHint:
        "Hiragana spelling trap: りょ (short) + こう (long vowel with う) = りょこう.",
    },
  },
];


