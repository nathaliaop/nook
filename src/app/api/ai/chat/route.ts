import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_INPUT_LIMITS } from "@/lib/ai/input-limits";
import {
  AiUpstreamError,
  defineWordInContext,
  runConversationTurn,
  summarizeConversationFeedback,
} from "@/lib/ai/openrouter";
import { extractUiLocale, requireAllowedAiUser } from "@/lib/supabase/ai-auth";

export const maxDuration = 60;

const turnMessageSchema = z.object({
  role: z.enum(["assistant", "user"]),
  text: z.string().max(2000),
});

const turnSchema = z.object({
  action: z.literal("turn"),
  language: z.enum(["JP", "FR"]),
  topic: z.string().min(1).max(AI_INPUT_LIMITS.chatTopicChars),
  targetGrammar: z.string().max(160).optional(),
  storyBeats: z.array(z.string().max(260)).max(6).optional(),
  category: z.enum(["favorites", "grammar", "challenge", "custom"]).optional(),
  unlockedBoundary: z.string().max(300).optional(),
  history: z.array(turnMessageSchema).max(AI_INPUT_LIMITS.chatMaxTurns).default([]),
  userAudioBase64: z.string().max(4_000_000).optional(),
  userText: z.string().max(AI_INPUT_LIMITS.chatMessageChars).optional(),
  turnNumber: z.number().int().min(0).max(40),
  maxTurns: z.number().int().min(3).max(40).default(4),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

const recapSchema = z.object({
  action: z.literal("recap"),
  language: z.enum(["JP", "FR"]),
  topic: z.string().min(1).max(AI_INPUT_LIMITS.chatTopicChars),
  targetGrammar: z.string().max(160).optional(),
  unlockedBoundary: z.string().max(300).optional(),
  turns: z.array(turnMessageSchema).min(2).max(AI_INPUT_LIMITS.chatMaxTurns),
  pronunciationNotes: z.array(z.string().max(400)).max(40).default([]),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

const defineSchema = z.object({
  action: z.literal("define"),
  language: z.enum(["JP", "FR"]),
  word: z.string().trim().min(1).max(60),
  sentence: z.string().trim().min(1).max(1200),
  uiLocale: z.enum(["en", "pt"]).optional(),
});

const payloadSchema = z.discriminatedUnion("action", [turnSchema, recapSchema, defineSchema]);

export async function POST(req: Request) {
  let rawBody: unknown;
  let syntaxError = false;
  try {
    rawBody = await req.json();
  } catch {
    syntaxError = true;
  }
  const uiLocale = extractUiLocale(rawBody);
  const isPt = uiLocale === "pt";

  const auth = await requireAllowedAiUser(uiLocale);
  if (!auth.allowed) return auth.response;

  try {
    if (syntaxError) {
      return NextResponse.json(
        { error: isPt ? "Dados da conversa inválidos." : "Invalid conversation payload." },
        { status: 400 }
      );
    }
    const body = payloadSchema.parse(rawBody);

    if (body.action === "define") {
      const gloss = await defineWordInContext({
        language: body.language,
        word: body.word,
        sentence: body.sentence,
        uiLocale: body.uiLocale,
      });
      return NextResponse.json(gloss);
    }

    if (body.action === "turn") {
      const result = await runConversationTurn({
        language: body.language,
        topic: body.topic,
        targetGrammar: body.targetGrammar,
        storyBeats: body.storyBeats,
        category: body.category,
        unlockedBoundary: body.unlockedBoundary,
        history: body.history,
        userAudioBase64: body.userAudioBase64,
        userText: body.userText,
        turnNumber: body.turnNumber,
        maxTurns: body.maxTurns,
        uiLocale: body.uiLocale,
      });
      return NextResponse.json(result);
    }

    const recap = await summarizeConversationFeedback({
      language: body.language,
      topic: body.topic,
      targetGrammar: body.targetGrammar,
      unlockedBoundary: body.unlockedBoundary,
      turns: body.turns,
      pronunciationNotes: body.pronunciationNotes,
      uiLocale: body.uiLocale,
    });
    return NextResponse.json(recap);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: isPt ? "Dados da conversa inválidos." : "Invalid conversation payload." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof AiUpstreamError
            ? err.message
            : isPt
              ? "Não foi possível continuar a conversa agora. Tente novamente."
              : "Unable to continue conversation right now. Please try again.",
      },
      { status: 503 }
    );
  }
}
