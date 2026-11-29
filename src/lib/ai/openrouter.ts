import { LEARNED_KANJI_KANA_MAP } from "@/data/learned-kanji-dict";
import {
  filterKanaFlagsToStudiedKanji,
  getBkbKanjiUnitCodeMap,
} from "@/lib/furigana";
import { finalizeJapaneseRomaji } from "@/lib/romaji";
import type { EssayGradingResult, Language, StudyItem } from "@/types/nook";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

function getFastModel(): string {
  return (
    process.env.OPENROUTER_FAST_MODEL ??
    process.env.LLM_FAST_MODEL ??
    "google/gemini-2.5-flash"
  );
}

function getEssayModel(): string {
  return (
    process.env.OPENROUTER_ESSAY_MODEL ??
    process.env.LLM_ESSAY_MODEL ??
    "anthropic/claude-3.5-sonnet"
  );
}

export function isOpenRouterConfigured(): boolean {
  return Boolean(process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY.length > 10);
}

/**
 * Strip optional markdown code fences (```json ... ```) and extract the outermost JSON object
 * before parsing so occasional model formatting quirks never break AI grading.
 */
export function parseAiJson<T>(raw: string): T {
  const stripped = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(stripped) as T;
  } catch {
    const firstBrace = stripped.indexOf("{");
    const lastBrace = stripped.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(stripped.slice(firstBrace, lastBrace + 1)) as T;
    }
    throw new Error("Invalid JSON response from AI model.");
  }
}

async function callOpenRouter(params: {
  model: string;
  system: string;
  user: string;
  jsonMode?: boolean;
}): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  const res = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL ?? "https://nook-garden.vercel.app",
      "X-Title": "nook",
    },
    body: JSON.stringify({
      model: params.model,
      messages: [
        { role: "system", content: params.system },
        { role: "user", content: params.user },
      ],
      ...(params.jsonMode ? { response_format: { type: "json_object" } } : {}),
      temperature: 0.3,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`OpenRouter error (${res.status}): ${body.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim() ?? "";
}

export async function evaluateProductionAnswer(params: {
  language: Language;
  cue: string;
  userAnswer: string;
  sampleAnswer: string;
  requiredKeywords: string[];
  explanation: string;
}): Promise<{ passed: boolean; feedback: string; modelAnswer: string }> {
  const cleaned = params.userAnswer.trim();
  if (!cleaned) {
    return {
      passed: false,
      feedback: "Write a sentence first, then check.",
      modelAnswer: params.sampleAnswer,
    };
  }

  const normalizedJp =
    params.language === "JP" ? finalizeJapaneseRomaji(cleaned) : cleaned;

  if (isOpenRouterConfigured()) {
    try {
      const raw = await callOpenRouter({
        model: getFastModel(),
        jsonMode: true,
        system:
          "You are nook, a calm Japanese & French language tutor. Check that the learner accurately uses the requested target grammar pattern (do not pass paraphrases that avoid the target pattern). Keep `feedback` to 1-2 crisp, plain-English sentences without repeating the full modelAnswer. For Japanese, accept answers written in romaji, hiragana, katakana, or kanji — judge grammar and naturalness rather than script choice (treat romaji particle 'wa' or 'ha' as は and 'o' or 'wo' as を when natural in context). Return strict JSON: {\"passed\": boolean, \"feedback\": string, \"modelAnswer\": string}.",
        user: JSON.stringify({
          language: params.language,
          cue: params.cue,
          ...(params.explanation ? { targetGrammarRule: params.explanation } : {}),
          ...(params.requiredKeywords.length > 0
            ? { targetPatternHints: params.requiredKeywords }
            : {}),
          learnerAnswer: cleaned,
          ...(params.language === "JP" && normalizedJp !== cleaned
            ? { learnerAnswerKana: normalizedJp }
            : {}),
          referenceAnswer: params.sampleAnswer,
        }),
      });
      const parsed = parseAiJson<{
        passed?: boolean;
        feedback?: string;
        modelAnswer?: string;
      }>(raw);
      return {
        passed: Boolean(parsed.passed),
        feedback: parsed.feedback?.trim() || params.explanation,
        modelAnswer: parsed.modelAnswer?.trim() || params.sampleAnswer,
      };
    } catch {
      throw new Error(
        "AI grading couldn’t reach the server right now — tap Retry to check your answer."
      );
    }
  }

  const lower = cleaned.toLowerCase();
  const kanaLower = normalizedJp.toLowerCase();
  const matched =
    cleaned.length >= 4 &&
    params.requiredKeywords.some((kw) => {
      const kwLower = kw.toLowerCase();
      return lower.includes(kwLower) || kanaLower.includes(kwLower);
    });
  return {
    passed: matched,
    feedback: matched
      ? `Natural & accurate. ${params.explanation}`
      : `Review the target pattern below. ${params.explanation}`,
    modelAnswer: params.sampleAnswer,
  };
}

export async function askNookTutor(params: {
  language: Language;
  cardContext: string;
  question: string;
  weakSpots: string[];
  defaultHint?: string;
  unlockedBoundary?: string;
}): Promise<string> {
  const boundary =
    params.unlockedBoundary?.trim() ||
    (params.language === "JP"
      ? "the learner's unlocked Minna no Nihongo & Basic Kanji Book lessons"
      : "the learner's unlocked Défi lessons");

  if (isOpenRouterConfigured()) {
    try {
      return await callOpenRouter({
        model: getFastModel(),
        system: `You are nook, a calm, concise language tutor. Answer in clear, non-academic English (2-4 sentences). Respect the learner's actual unlocked curriculum (${boundary}) — avoid relying on grammar or kanji far beyond what they have unlocked unless explaining the card itself. Reference their Weak Spots only when directly relevant.`,
        user: `Language: ${params.language}\nUnlocked curriculum: ${boundary}\nCard: ${params.cardContext}\nWeak Spots: ${params.weakSpots.join(", ") || "none"}\nQuestion: ${params.question}`,
      });
    } catch {
      // Fallback below
    }
  }

  if (params.defaultHint && !params.question.trim()) {
    return params.defaultHint;
  }
  const weakNote =
    params.weakSpots.length > 0
      ? ` Also keep an eye on your current Weak Spot (${params.weakSpots[0]}).`
      : "";
  return `${params.defaultHint ?? "Focus on the core pattern shown on this card."}${
    params.question.trim()
      ? ` Regarding "${params.question.trim()}": keep the register aligned with your unlocked lessons.`
      : ""
  }${weakNote}`;
}

export function extractUniqueKanji(text: string): string[] {
  const matches = text.match(/[\u4E00-\u9FFF]/g) ?? [];
  return Array.from(new Set(matches));
}

/**
 * Check a Japanese essay against the full BKB Vol. 1 (L1–L16) & MNN (L1–L33)
 * learned-kanji dictionary so any studied kanji written in hiragana is explicitly flagged.
 */
export function detectKanaForLearnedKanji(
  text: string
): Array<{ kana: string; kanji: string; unitCode: string }> {
  const seen = new Set<string>();
  const matches: Array<{ kana: string; kanji: string; unitCode: string }> = [];
  for (const entry of LEARNED_KANJI_KANA_MAP) {
    if (seen.has(entry.kanji)) continue;
    if (text.includes(entry.kana) && !text.includes(entry.kanji)) {
      seen.add(entry.kanji);
      matches.push(entry);
    }
  }
  return matches;
}

export async function gradeWeeklyComposition(params: {
  language: Language;
  prompt: string;
  essayText: string;
  studiedKanji?: string[];
  studiedKanjiUnitCodes?: Record<string, string>;
  unlockedBoundary?: string;
}): Promise<EssayGradingResult> {
  const deterministicKanji = params.language === "JP" ? extractUniqueKanji(params.essayText) : [];
  const studiedKanjiSet = new Set(
    (params.studiedKanji ?? []).map((ch) => ch.trim()).filter(Boolean)
  );
  const studiedKanjiProvided = Array.isArray(params.studiedKanji);
  const mergedUnitCodeMap =
    params.studiedKanjiUnitCodes && Object.keys(params.studiedKanjiUnitCodes).length > 0
      ? new Map<string, string>([
          ...getBkbKanjiUnitCodeMap().entries(),
          ...Object.entries(params.studiedKanjiUnitCodes),
        ])
      : undefined;

  if (isOpenRouterConfigured()) {
    try {
      const jpKanjiInstruction =
        params.language === "JP"
          ? " For Japanese essays, ONLY include an entry in `kanaForLearnedKanji` when the learner wrote a standalone content word in hiragana that is normally written in kanji AND every kanji in that word appears in `studiedBkbKanji`. NEVER flag hiragana substrings inside unrelated words (e.g. かわ in かわいい, きた in できました, にし in にしました, きく in おおきく, かく in ちかく) and NEVER flag grammatical/auxiliary verbs naturally written in hiragana (e.g. 〜てみる, 〜ていく, 〜やすい, 〜てしまう, 〜てくる, 〜こと, 〜とき). If `studiedBkbKanji` is empty, return an empty array []."
          : "";
      const raw = await callOpenRouter({
        model: getEssayModel(),
        jsonMode: true,
        system:
          `You are nook's Weekly Composition grader. Grade in plain, supportive English. Return JSON matching: {"accuracyScore": number (0-100), "naturalnessSummary": string, "corrections": [{"original": string, "suggestion": string, "note": string}], "patternsUsed": string[] (explicit grammar patterns used with lesson tags), "kanjiUsed": string[], "kanaForLearnedKanji": [{"kana": string, "kanji": string, "unitCode": string}]}.${jpKanjiInstruction}`,
        user: JSON.stringify({
          language: params.language,
          prompt: params.prompt,
          essayText: params.essayText,
          unlockedBoundary:
            params.unlockedBoundary ||
            (params.language === "JP"
              ? "Minna no Nihongo, Basic Kanji Book"
              : "Défi 1–3"),
          ...(params.language === "JP"
            ? { studiedBkbKanji: Array.from(studiedKanjiSet).join("") }
            : {}),
        }),
      });
      const parsed = parseAiJson<Partial<EssayGradingResult>>(raw);

      const filteredKanaFlags =
        params.language === "JP"
          ? studiedKanjiProvided
            ? filterKanaFlagsToStudiedKanji({
                flags: parsed.kanaForLearnedKanji ?? [],
                essayText: params.essayText,
                studiedKanji: studiedKanjiSet,
                unitCodeMap: mergedUnitCodeMap,
              })
            : (parsed.kanaForLearnedKanji ?? []).filter(
                (f) => Boolean(f.kana?.trim() && f.kanji?.trim())
              )
          : [];

      return {
        accuracyScore: parsed.accuracyScore ?? 90,
        naturalnessSummary: parsed.naturalnessSummary ?? "Clear, natural writing.",
        corrections: parsed.corrections ?? [],
        patternsUsed: parsed.patternsUsed ?? [],
        kanjiUsed:
          params.language === "JP"
            ? Array.from(new Set([...(parsed.kanjiUsed ?? []), ...deterministicKanji]))
            : [],
        kanaForLearnedKanji: filteredKanaFlags,
      };
    } catch {
      throw new Error(
        "AI essay grading couldn’t complete right now — your draft and weekly credit were not used. Please try submitting again."
      );
    }
  }

  const deterministicKanaFlags =
    params.language === "JP"
      ? studiedKanjiProvided
        ? filterKanaFlagsToStudiedKanji({
            flags: detectKanaForLearnedKanji(params.essayText),
            essayText: params.essayText,
            studiedKanji: studiedKanjiSet,
            unitCodeMap: mergedUnitCodeMap,
          })
        : detectKanaForLearnedKanji(params.essayText)
      : [];

  if (params.language === "JP") {
    const patterns: string[] = [];
    const jpChecks: Array<[RegExp, string]> = [
      [/かもしれません|かもしれない/, "〜かもしれません (MNN L32)"],
      [/ほうがいい/, "〜ほうがいい (MNN L32)"],
      [/と伝|とつたえ/, "〜と伝える (MNN L33)"],
      [/いただけませんか/, "〜ていただけませんか (MNN L26)"],
      [/てしま|でしま/, "〜てしまう (MNN L29)"],
      [/つもり/, "〜つもりです (MNN L31)"],
      [/予定|よてい/, "〜予定です (MNN L31)"],
      [/ので/, "〜ので (MNN L26)"],
      [/と思|とおも/, "〜と思っています (MNN L31)"],
    ];
    for (const [re, label] of jpChecks) {
      if (re.test(params.essayText)) patterns.push(label);
    }
    if (patterns.length === 0) patterns.push("Polite ます/です register");

    return {
      accuracyScore: 92,
      naturalnessSummary:
        "Natural polite register and clear flow (local fallback mode — verify OpenRouter credits for full line-by-line LLM grading).",
      corrections: [],
      patternsUsed: patterns,
      kanjiUsed: deterministicKanji,
      kanaForLearnedKanji: deterministicKanaFlags,
    };
  }

  const frPatterns: string[] = [];
  const frChecks: Array<[RegExp, string]> = [
    [/bien que|quoique/i, "bien que / quoique + subjonctif (Défi 3 U5)"],
    [/malgr[ée]/i, "malgré + nom (Défi 3 U5)"],
    [/surprend que|[ée]tonne que|scandaleux que/i, "surprise + subjonctif (Défi 3 U5)"],
    [/\b(?:ait|soit|ayons|soyons|aient|soient)\s+\w+[éeiu]/i, "subjonctif passé (Défi 3 U5)"],
    [/il faut/i, "il faut + infinitif / subjonctif (Défi 3 U2)"],
    [/\bdont\b/i, "pronom relatif dont (Défi 3 U4)"],
    [/apr[èe]s avoir|apr[èe]s [êe]tre/i, "après + infinitif passé (Défi 3 U4)"],
  ];
  for (const [re, label] of frChecks) {
    if (re.test(params.essayText)) frPatterns.push(label);
  }
  if (frPatterns.length === 0) frPatterns.push("B1 opinion structure");

  return {
    accuracyScore: 93,
    naturalnessSummary:
      "Clean B1 cohesion and natural phrasing (local fallback mode — verify OpenRouter credits for full line-by-line LLM grading).",
    corrections: [],
    patternsUsed: frPatterns,
    kanjiUsed: [],
    kanaForLearnedKanji: [],
  };
}

/**
 * Extract structured English-glossed StudyItems from newly added Google Docs blocks
 * (translating PT-BR teacher notes to English and verifying Japanese kanji readings).
 */
export async function extractDocItemsFromBlocks(params: {
  language: Language;
  docKind: "fr_teacher" | "jp_teacher" | "jp_personal" | "fr_personal";
  defaultUnitId: string;
  blocks: Array<{ hash: string; sectionLabel?: string; text: string }>;
}): Promise<StudyItem[]> {
  if (params.blocks.length === 0 || !isOpenRouterConfigured()) {
    return [];
  }

  // Cap per-sync batch to 6 newest blocks to stay snappy within serverless timeouts
  const recentBlocks = params.blocks.slice(-6);
  const combined = recentBlocks
    .map((b) => `[block:${b.hash}${b.sectionLabel ? ` date:${b.sectionLabel}` : ""}]\n${b.text.slice(0, 900)}`)
    .join("\n\n---\n\n");

  try {
    const raw = await callOpenRouter({
      model: getFastModel(),
      jsonMode: true,
      system: [
        "You extract concise, high-signal language flashcards from raw class notes.",
        "Notes may contain Portuguese (PT-BR), Japanese, French, or live-typed teacher typos (e.g. 水道 しゅどう -> すいどう).",
        "ALWAYS output plain English meanings/explanations and verify canonical Japanese readings.",
        "Return JSON: {\"items\": [{\"blockHash\": string, \"word\": string, \"reading\": string, \"meaning\": string, \"exampleSentence\": string, \"exampleEnglish\": string, \"askHint\": string}]}",
        "Limit to at most 8 highest-value vocabulary or expression items. Skip headers, names, and homework meta-text.",
      ].join(" "),
      user: JSON.stringify({
        language: params.language,
        docKind: params.docKind,
        content: combined,
      }),
    });

    const parsed = parseAiJson<{
      items?: Array<{
        blockHash?: string;
        word?: string;
        reading?: string;
        meaning?: string;
        exampleSentence?: string;
        exampleEnglish?: string;
        askHint?: string;
      }>;
    }>(raw);

    const items: StudyItem[] = [];
    for (const [idx, entry] of (parsed.items ?? []).entries()) {
      if (!entry.word || !entry.meaning) continue;
      const hash = entry.blockHash || recentBlocks[0].hash;
      items.push({
        id: `doc-${params.docKind}-${hash}-${idx}`,
        unitId: params.defaultUnitId,
        language: params.language,
        exerciseType: "vocab",
        isQuickEligible: true,
        sourceRef: `Google Docs (${params.docKind})`,
        payload: {
          word: entry.word.trim(),
          reading: (entry.reading ?? "").trim(),
          meaning: entry.meaning.trim(),
          contextSentence: (entry.exampleSentence ?? entry.word).trim(),
          exampleSentence: (entry.exampleSentence ?? entry.word).trim(),
          exampleEnglish: (entry.exampleEnglish ?? entry.meaning).trim(),
          ...(entry.askHint ? { askHint: entry.askHint.trim() } : {}),
        },
      });
    }
    return items;
  } catch {
    return [];
  }
}

export interface ConversationTurnMessage {
  role: "assistant" | "user";
  text: string;
}

async function callOpenRouterWithAudio(params: {
  model: string;
  system: string;
  userText: string;
  audioBase64Wav?: string;
  jsonMode?: boolean;
}): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  const userContent = params.audioBase64Wav
    ? [
        { type: "text", text: params.userText },
        {
          type: "input_audio",
          input_audio: {
            data: params.audioBase64Wav,
            format: "wav",
          },
        },
      ]
    : params.userText;

  const res = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL ?? "https://nook-garden.vercel.app",
      "X-Title": "nook",
    },
    body: JSON.stringify({
      model: params.model,
      messages: [
        { role: "system", content: params.system },
        { role: "user", content: userContent },
      ],
      ...(params.jsonMode ? { response_format: { type: "json_object" } } : {}),
      temperature: 0.4,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`OpenRouter error (${res.status}): ${body.slice(0, 220)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim() ?? "";
}

/**
 * Run one turn of a DELF/DALF or JLPT-style back-and-forth voice conversation.
 * Stays 100% in character (zero mid-chat corrections) and naturally wraps up around turn 8.
 */
export async function runConversationTurn(params: {
  language: Language;
  topic: string;
  targetGrammar?: string;
  category?: "favorites" | "grammar" | "challenge" | "custom";
  unlockedBoundary?: string;
  history: ConversationTurnMessage[];
  userAudioBase64?: string;
  userText?: string;
  turnNumber: number;
  maxTurns: number;
}): Promise<{
  userTranscript: string;
  assistantReply: string;
  pronunciationNote?: string;
  shouldWrapUp: boolean;
}> {
  const isFinalTurn = params.turnNumber >= params.maxTurns;
  const normalizedTyped =
    params.userText && params.language === "JP"
      ? finalizeJapaneseRomaji(params.userText.trim())
      : (params.userText?.trim() ?? "");

  if (!isOpenRouterConfigured()) {
    throw new Error("AI conversation is not configured on this server.");
  }

  const boundaryNote = params.unlockedBoundary?.trim();
  const langDesc =
    params.language === "JP"
      ? boundaryNote
        ? `natural polite Japanese (です/ます), calibrated to the learner's unlocked level (${boundaryNote})`
        : "natural polite Japanese (です/ます), matched to the learner's comfort level"
      : boundaryNote
        ? `natural spoken French (warm conversational register), calibrated to the learner's unlocked level (${boundaryNote})`
        : "natural spoken French (warm conversational register), matched to the learner's comfort level";

  const styleGuidance =
    params.category === "challenge"
      ? "This is a stretch/argumentation topic (DELF B2 / ENEM / Fuvest essay style): stay warm and encouraging, and gently invite causes, trade-offs, concrete examples, or a counter-perspective."
      : params.targetGrammar
        ? `Subtly frame your questions so the learner gets natural openings to use "${params.targetGrammar}" — without ever mentioning the grammar rule out loud.`
        : "Keep the tone warm, relaxed, and genuinely curious like a friendly café conversation.";

  const systemPrompt = [
    `You are nook, a warm, attentive native conversation partner speaking exclusively in ${langDesc}.`,
    `Topic: "${params.topic}".`,
    styleGuidance,
    "Stay 100% in character during the conversation. NEVER correct the learner, NEVER switch to English inside assistantReply, and NEVER give grammar commentary mid-chat.",
    isFinalTurn
      ? "This is the final turn of the dialogue: respond warmly to what the learner just said and bring the conversation to a natural, pleasant closing goodbye (no new open-ended question)."
      : params.history.length === 0
        ? "Open the conversation warmly in 1-2 natural sentences with one engaging opening question on the topic."
        : "React naturally to what the learner just said in 1-2 sentences, then ask ONE engaging follow-up question that gently invites an opinion, example, or nuance.",
    params.userAudioBase64
      ? "Listen carefully to the attached audio recording of the learner's reply. Transcribe exactly what they said in userTranscript (in the target language script). If you notice a helpful pronunciation/delivery observation (vowel length, clarity, liaison, cadence), note it briefly in plain English in pronunciationNote (otherwise empty string) — it will ONLY be shown at the end of the chat."
      : "Echo the learner's typed message cleanly in userTranscript (or empty string if this is the opening turn).",
    "Return strict JSON: {\"userTranscript\": string, \"assistantReply\": string, \"pronunciationNote\": string, \"shouldWrapUp\": boolean}.",
  ].join(" ");

  const historyBlock =
    params.history.length > 0
      ? params.history
          .map((m) => `${m.role === "assistant" ? "Partner" : "Learner"}: ${m.text}`)
          .join("\n")
      : "(Start of conversation — no turns yet.)";

  const userPrompt = params.userAudioBase64
    ? `Conversation so far (turn ${params.turnNumber} of ${params.maxTurns}):\n${historyBlock}\n\nThe learner's new spoken turn is attached as WAV audio. Transcribe it and reply in character.`
    : normalizedTyped
      ? `Conversation so far (turn ${params.turnNumber} of ${params.maxTurns}):\n${historyBlock}\n\nLearner's new turn: ${normalizedTyped}\n\nReply in character.`
      : `Start the conversation on topic: "${params.topic}".`;

  const raw = await callOpenRouterWithAudio({
    model: getFastModel(),
    system: systemPrompt,
    userText: userPrompt,
    audioBase64Wav: params.userAudioBase64,
    jsonMode: true,
  });

  const parsed = parseAiJson<{
    userTranscript?: string;
    assistantReply?: string;
    pronunciationNote?: string;
    shouldWrapUp?: boolean;
  }>(raw);

  return {
    userTranscript: (parsed.userTranscript ?? normalizedTyped).trim(),
    assistantReply:
      parsed.assistantReply?.trim() ||
      (params.language === "JP"
        ? "なるほど、面白いですね。もう少し教えていただけますか？"
        : "C’est très intéressant ! Tu peux m’en dire un peu plus ?"),
    pronunciationNote: parsed.pronunciationNote?.trim() || undefined,
    shouldWrapUp: Boolean(parsed.shouldWrapUp || isFinalTurn),
  };
}

/**
 * Generate a calm post-conversation feedback recap (naturalness, delivery/pronunciation,
 * 2-4 gentle phrasing upgrades, patterns used).
 */
export async function summarizeConversationFeedback(params: {
  language: Language;
  topic: string;
  targetGrammar?: string;
  unlockedBoundary?: string;
  turns: ConversationTurnMessage[];
  pronunciationNotes: string[];
}): Promise<EssayGradingResult> {
  if (!isOpenRouterConfigured()) {
    throw new Error("AI feedback is not configured on this server.");
  }

  const transcriptText = params.turns
    .map((m) => `${m.role === "assistant" ? "Partner" : "Learner"}: ${m.text}`)
    .join("\n");

  const raw = await callOpenRouter({
    model: getEssayModel(),
    jsonMode: true,
    system:
      "You are nook, a calm, encouraging Japanese & French conversation coach reviewing a completed spoken dialogue. Respect the learner's unlockedBoundary when suggesting upgrades so suggestions stay achievable for their level. Give concise, warm feedback in plain English: 2-3 sentences in naturalnessSummary (incorporating any pronunciation/delivery notes cleanly if present, and commenting briefly on targetGrammar if one was chosen), up to 4 gentle phrasing upgrades in corrections ({original, suggestion, note}) focusing only on the Learner's lines, and a concise list of grammar patternsUsed. Return JSON: {\"accuracyScore\": number (0-100), \"naturalnessSummary\": string, \"corrections\": [{\"original\": string, \"suggestion\": string, \"note\": string}], \"patternsUsed\": [string]}.",
    user: JSON.stringify({
      language: params.language,
      topic: params.topic,
      ...(params.targetGrammar ? { targetGrammar: params.targetGrammar } : {}),
      ...(params.unlockedBoundary ? { unlockedBoundary: params.unlockedBoundary } : {}),
      transcript: transcriptText,
      pronunciationNotes: params.pronunciationNotes,
    }),
  });

  const parsed = parseAiJson<Partial<EssayGradingResult>>(raw);
  return {
    accuracyScore: Math.max(0, Math.min(100, Number(parsed.accuracyScore ?? 86))),
    naturalnessSummary:
      parsed.naturalnessSummary ??
      "Warm, natural exchange — you kept the conversation flowing smoothly.",
    corrections: Array.isArray(parsed.corrections) ? parsed.corrections.slice(0, 4) : [],
    patternsUsed: Array.isArray(parsed.patternsUsed) ? parsed.patternsUsed : [],
    // Spoken voice chats are transcribed by the AI, so written kanji/kana checks are disabled.
    kanjiUsed: [],
    kanaForLearnedKanji: [],
  };
}

export interface SpokenAudioEvaluation {
  transcript: string;
  passed: boolean;
  feedback: string;
  pronunciationTip?: string;
}

/**
 * Evaluate a shadowing / Speak card audio recording directly with native audio input
 * on Gemini Flash (~$0.0004–$0.0005 per short clip).
 */
export async function evaluateSpokenAudio(params: {
  language: Language;
  targetText: string;
  englishGloss?: string;
  acceptedKeywords?: string[];
  audioBase64Wav: string;
}): Promise<SpokenAudioEvaluation> {
  if (!isOpenRouterConfigured()) {
    throw new Error("AI speech evaluation is not configured on this server.");
  }

  const langLabel = params.language === "JP" ? "Japanese" : "French";
  const system = [
    `You are nook, a calm, encouraging ${langLabel} pronunciation coach checking a learner reading a short shadowing sentence aloud.`,
    "Listen closely to the attached WAV recording of the learner's voice.",
    "1. Transcribe faithfully what the learner actually spoke in `transcript` using natural target-language script (empty string if silent or unintelligible).",
    "2. Set `passed` to true if the learner spoke the target sentence intelligibly and accurately enough to be clearly understood (minor non-native accent or slight hesitation is completely fine; missing major clauses, speaking the wrong words, or silence is false).",
    "3. Write `feedback` as ONE brief, warm, plain-English sentence stating how it came through.",
    "4. Write `pronunciationTip` as ONE short, gentle plain-English tip ONLY if genuinely helpful (e.g. Japanese long vowel, double consonant っ, pitch/cadence, French nasal vowel, liaison, silent final consonant). Otherwise return an empty string \"\".",
    "Return valid JSON only: {\"transcript\": string, \"passed\": boolean, \"feedback\": string, \"pronunciationTip\": string}.",
  ].join("\n");

  const userText = JSON.stringify({
    language: params.language,
    targetText: params.targetText,
    ...(params.englishGloss ? { englishGloss: params.englishGloss } : {}),
    ...(params.acceptedKeywords && params.acceptedKeywords.length > 0
      ? { keyPatterns: params.acceptedKeywords }
      : {}),
  });

  const raw = await callOpenRouterWithAudio({
    model: getFastModel(),
    system,
    userText,
    audioBase64Wav: params.audioBase64Wav,
    jsonMode: true,
  });

  const parsed = parseAiJson<Partial<SpokenAudioEvaluation>>(raw);
  const transcript = typeof parsed.transcript === "string" ? parsed.transcript.trim() : "";
  const passed = Boolean(parsed.passed) && transcript.length > 0;
  const feedback =
    typeof parsed.feedback === "string" && parsed.feedback.trim()
      ? parsed.feedback.trim()
      : passed
        ? "Clear and natural pronunciation!"
        : transcript
          ? "Close — listen once to the target phrase and try speaking it smoothly."
          : "No speech detected — tap the microphone and try again.";
  const tip =
    typeof parsed.pronunciationTip === "string" && parsed.pronunciationTip.trim()
      ? parsed.pronunciationTip.trim()
      : undefined;

  return {
    transcript,
    passed,
    feedback,
    pronunciationTip: tip,
  };
}
