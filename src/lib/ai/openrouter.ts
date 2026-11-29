import type { EssayGradingResult, Language } from "@/types/nook";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export function isOpenRouterConfigured(): boolean {
  return Boolean(process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY.length > 10);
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
      "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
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

  if (isOpenRouterConfigured()) {
    try {
      const model = process.env.LLM_FAST_MODEL ?? "google/gemini-2.5-flash";
      const raw = await callOpenRouter({
        model,
        jsonMode: true,
        system:
          "You are nook, a calm Japanese & French language tutor. Explanations must be concise, plain English. Return JSON: {\"passed\": boolean, \"feedback\": string, \"modelAnswer\": string}.",
        user: JSON.stringify({
          language: params.language,
          cue: params.cue,
          learnerAnswer: cleaned,
          referenceAnswer: params.sampleAnswer,
        }),
      });
      const parsed = JSON.parse(raw) as {
        passed?: boolean;
        feedback?: string;
        modelAnswer?: string;
      };
      return {
        passed: Boolean(parsed.passed),
        feedback: parsed.feedback || params.explanation,
        modelAnswer: parsed.modelAnswer || params.sampleAnswer,
      };
    } catch {
      // Fall back cleanly to deterministic check if OpenRouter fails
    }
  }

  const lower = cleaned.toLowerCase();
  const matched =
    cleaned.length >= 6 &&
    params.requiredKeywords.some((kw) => lower.includes(kw.toLowerCase()));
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
}): Promise<string> {
  if (isOpenRouterConfigured()) {
    try {
      const model = process.env.LLM_FAST_MODEL ?? "google/gemini-2.5-flash";
      return await callOpenRouter({
        model,
        system:
          "You are nook, a calm, concise language tutor. Answer in clear, non-academic English (2-4 sentences). Respect the learner's unlocked curriculum (Minna no Nihongo <= L33, Basic Kanji Book <= L16, Défi <= 3 U6). Reference their Weak Spots only when directly relevant.",
        user: `Language: ${params.language}\nCard: ${params.cardContext}\nWeak Spots: ${params.weakSpots.join(", ") || "none"}\nQuestion: ${params.question}`,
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

/** Known unlocked kana -> kanji dictionary for deterministic kana-for-learned-kanji flagging */
const LEARNED_KANA_TO_KANJI: Array<{ kana: string; kanji: string; unitCode: string }> = [
  { kana: "おくれる", kanji: "遅れる", unitCode: "BKB L14" },
  { kana: "おくれて", kanji: "遅れて", unitCode: "BKB L14" },
  { kana: "はやめ", kanji: "早め", unitCode: "BKB L16" },
  { kana: "はやい", kanji: "早い", unitCode: "BKB L16" },
  { kana: "いそがしい", kanji: "忙しい", unitCode: "BKB L16" },
  { kana: "しんせつ", kanji: "親切", unitCode: "BKB L16" },
  { kana: "べんり", kanji: "便利", unitCode: "BKB L16" },
  { kana: "ゆうめい", kanji: "有名", unitCode: "BKB L16" },
  { kana: "げんき", kanji: "元気", unitCode: "BKB L16" },
  { kana: "ともだち", kanji: "友達", unitCode: "BKB L15" },
  { kana: "きょうだい", kanji: "兄弟", unitCode: "BKB L15" },
  { kana: "きんじょ", kanji: "近所", unitCode: "BKB L14" },
  { kana: "すいどう", kanji: "水道", unitCode: "BKB L14" },
  { kana: "つたえて", kanji: "伝えて", unitCode: "MNN L33" },
  { kana: "とめる", kanji: "止める", unitCode: "MNN L33" },
];

export function extractUniqueKanji(text: string): string[] {
  const matches = text.match(/[\u4E00-\u9FFF]/g) ?? [];
  return Array.from(new Set(matches));
}

export function detectKanaForLearnedKanji(
  text: string
): Array<{ kana: string; kanji: string; unitCode: string }> {
  return LEARNED_KANA_TO_KANJI.filter((entry) => text.includes(entry.kana));
}

export async function gradeWeeklyComposition(params: {
  language: Language;
  prompt: string;
  essayText: string;
  unlockedKanjiSummary?: string;
}): Promise<EssayGradingResult> {
  const deterministicKanji = params.language === "JP" ? extractUniqueKanji(params.essayText) : [];
  const deterministicKanaFlags =
    params.language === "JP" ? detectKanaForLearnedKanji(params.essayText) : [];

  if (isOpenRouterConfigured()) {
    try {
      const model = process.env.LLM_ESSAY_MODEL ?? "anthropic/claude-sonnet-4";
      const raw = await callOpenRouter({
        model,
        jsonMode: true,
        system:
          "You are nook's Weekly Composition grader. Grade in plain, supportive English. Return JSON matching: {\"accuracyScore\": number (0-100), \"naturalnessSummary\": string, \"corrections\": [{\"original\": string, \"suggestion\": string, \"note\": string}], \"patternsUsed\": string[] (explicit grammar patterns used with lesson tags), \"kanjiUsed\": string[], \"kanaForLearnedKanji\": [{\"kana\": string, \"kanji\": string, \"unitCode\": string}]}.",
        user: JSON.stringify({
          language: params.language,
          prompt: params.prompt,
          essayText: params.essayText,
          unlockedBoundary:
            params.language === "JP"
              ? "Minna no Nihongo <= L33, Basic Kanji Book <= L16"
              : "Défi 1–3 <= Défi 3 Unité 6",
        }),
      });
      const parsed = JSON.parse(raw) as Partial<EssayGradingResult>;
      return {
        accuracyScore: parsed.accuracyScore ?? 90,
        naturalnessSummary: parsed.naturalnessSummary ?? "Clear, natural writing.",
        corrections: parsed.corrections ?? [],
        patternsUsed: parsed.patternsUsed ?? [],
        kanjiUsed:
          params.language === "JP"
            ? Array.from(new Set([...(parsed.kanjiUsed ?? []), ...deterministicKanji]))
            : [],
        kanaForLearnedKanji:
          params.language === "JP"
            ? parsed.kanaForLearnedKanji?.length
              ? parsed.kanaForLearnedKanji
              : deterministicKanaFlags
            : [],
      };
    } catch {
      // Fallback below
    }
  }

  // Deterministic local fallback grader (works without OpenRouter key)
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
      naturalnessSummary: "Natural polite register and clear flow (local preview mode — connect OpenRouter for full line-by-line LLM grading).",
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
    naturalnessSummary: "Clean B1 cohesion and natural phrasing (local preview mode — connect OpenRouter for full line-by-line LLM grading).",
    corrections: [],
    patternsUsed: frPatterns,
    kanjiUsed: [],
    kanaForLearnedKanji: [],
  };
}
