import { after } from "next/server";
import type { ReadingLevelBadge } from "@/data/graded-reading-types";
import { LEARNED_KANJI_KANA_MAP } from "@/data/learned-kanji-dict";
import { recordAiUsageEvent } from "@/lib/ai/credits";
import {
  buildCurriculumSyllabusIndex,
  lookupCurriculumSyllabus,
} from "@/lib/ai/curriculum-syllabus";
import { normalizeClozeStudyItem } from "@/lib/cloze-normalize";
import { sanitizeWatchLevelBadge } from "@/lib/custom-videos";
import {
  computeWeightedEssayScore,
  parseFiniteScore,
  sanitizeEssayAspectScores,
  sanitizeEssayCorrections,
} from "@/lib/essay-annotations";
import {
  filterKanaFlagsToStudiedKanji,
  getBkbKanjiUnitCodeMap,
} from "@/lib/furigana";
import {
  getGrammarMistakeTaxonomyForLanguage,
  sanitizeGrammarMistakeTags,
} from "@/lib/grammar-concept-links";
import { sanitizeMinorSlips, type MinorSlip } from "@/lib/minor-slips";
import { finalizeJapaneseRomaji } from "@/lib/romaji";
import {
  normalizeCardDefinition,
  stripStrayIntrawordAsterisks,
} from "@/lib/typography";
import { isGrammarPatternVocabWord } from "@/lib/vocab-filter";
import { applyWatchCaptionProofreadFixes } from "@/lib/watch-subtitles";
import type { SubtitleCue } from "@/lib/youtube-captions";
import type { EssayGradingResult, Language, StudyItem, UiLocale } from "@/types/nook";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const CLEAN_TYPOGRAPHY_RULE =
  'Never use em dashes, semicolons, ampersands, or middle dots in your prose, card definitions, or explanations (the only exception is a genuine dialogue dash marking spoken turns or interrupted speech in a story). Use commas, periods, colons, or plain words (and in English, e in Portuguese) instead. Always separate multiple meanings in card definitions or glosses with commas, never semicolons. For grammar formulas, write "+" or "followed by" (for example "de + infinitive" or "de followed by the infinitive"), never the word "plus" (which can be misread as a French word).';

function feedbackLanguageRule(uiLocale: UiLocale | undefined, targetLanguage: Language): string {
  const targetName = targetLanguage === "FR" ? "French" : "Japanese";
  if (uiLocale === "pt") {
    return targetLanguage === "FR"
      ? `Write all feedback, notes, and explanations directly in natural, calm Brazilian Portuguese (PT-BR). NEVER write the feedback prose itself in French (only quote short French words or phrases inline). Bridge directly from French to Portuguese (subjuntivo, imperfeito vs. perfeito, gerúndio, mais-que-perfeito) rather than translating through English. ${CLEAN_TYPOGRAPHY_RULE}`
      : `Write all feedback, notes, and explanations directly in natural, calm Brazilian Portuguese (PT-BR) straight from the Japanese (never translating through English). NEVER write the feedback prose itself in Japanese (only quote short Japanese words or phrases inline, or use the exact clean-pass praise "よくできました！" when explicitly requested). ${CLEAN_TYPOGRAPHY_RULE}`;
  }
  return targetLanguage === "JP"
    ? `Write all feedback, notes, and explanations in clear, concise, non-academic English. NEVER write the feedback prose itself in Japanese (only quote short Japanese words or phrases inline inside English sentences, or use the exact clean-pass praise "よくできました！" when explicitly requested). ${CLEAN_TYPOGRAPHY_RULE}`
    : `Write all feedback, notes, and explanations in clear, concise, non-academic English. NEVER write the feedback prose itself in ${targetName} (only quote short ${targetName} words or phrases inline inside English sentences). ${CLEAN_TYPOGRAPHY_RULE}`;
}

export const DEFAULT_FAST_MODEL = "google/gemini-3.5-flash-lite";
export const SECONDARY_FAST_MODEL = "google/gemini-3.8-flash";
export const DEFAULT_ASK_MODEL = SECONDARY_FAST_MODEL;
export const DEFAULT_ESSAY_MODEL = "anthropic/claude-sonnet-5.6";
export const DEFAULT_SPEAK_TRANSCRIBE_MODEL = "google/gemini-3.1-pro-preview";

// Known OpenRouter slugs retired by Google/Anthropic in 2026 so stale Vercel env vars
// self-heal automatically instead of returning HTTP 404.
const RETIRED_OPENROUTER_MODEL_ALIASES: Record<string, string> = {
  "google/gemini-2.5-flash": DEFAULT_FAST_MODEL,
  "google/gemini-2.5-flash-lite": DEFAULT_FAST_MODEL,
  "google/gemini-2.5-pro": SECONDARY_FAST_MODEL,
  "google/gemini-2.0-flash": DEFAULT_FAST_MODEL,
  "google/gemini-2.0-flash-lite": DEFAULT_FAST_MODEL,
  "anthropic/claude-sonnet-4": DEFAULT_ESSAY_MODEL,
  "anthropic/claude-sonnet-4.5": DEFAULT_ESSAY_MODEL,
};

export function resolveOpenRouterModel(raw: string | undefined, fallback: string): string {
  const trimmed = raw?.trim();
  if (!trimmed) return fallback;
  return RETIRED_OPENROUTER_MODEL_ALIASES[trimmed] ?? trimmed;
}

function getFastModel(): string {
  return resolveOpenRouterModel(process.env.OPENROUTER_FAST_MODEL, DEFAULT_FAST_MODEL);
}

function getFlashModel(): string {
  return resolveOpenRouterModel(process.env.OPENROUTER_FLASH_MODEL, SECONDARY_FAST_MODEL);
}

function getSpeakTranscribeModel(): string {
  return resolveOpenRouterModel(
    process.env.OPENROUTER_SPEAK_TRANSCRIBE_MODEL,
    DEFAULT_SPEAK_TRANSCRIBE_MODEL
  );
}

function getAskModel(): string {
  return resolveOpenRouterModel(process.env.OPENROUTER_ASK_MODEL, DEFAULT_ASK_MODEL);
}

function getEssayModel(): string {
  return resolveOpenRouterModel(
    process.env.OPENROUTER_DEEP_MODEL || process.env.OPENROUTER_ESSAY_MODEL,
    DEFAULT_ESSAY_MODEL
  );
}

export function isOpenRouterConfigured(): boolean {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  return Boolean(key && key.length > 10);
}

/**
 * Strip optional markdown code fences (```json ... ```) and extract the outermost JSON object
 * before parsing so occasional model formatting quirks never break AI grading.
 */
export function parseAiJson<T>(raw: string): T {
  const trimmedRaw = raw.trim();
  const stripped = trimmedRaw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const tryParseObject = (candidate: string): T | null => {
    try {
      const value: unknown = JSON.parse(candidate);
      if (value && typeof value === "object" && !Array.isArray(value)) {
        return value as T;
      }
      return null;
    } catch {
      return null;
    }
  };

  const direct = tryParseObject(stripped);
  if (direct) return direct;

  // 1. Try any markdown fenced code blocks embedded inside surrounding prose.
  const fenceRe = /```(?:json)?\s*([\s\S]*?)```/gi;
  let fenceMatch: RegExpExecArray | null;
  while ((fenceMatch = fenceRe.exec(trimmedRaw)) !== null) {
    const inner = fenceMatch[1]?.trim();
    if (!inner) continue;
    const parsed = tryParseObject(inner);
    if (parsed) return parsed;
  }

  // 2. Scan string-aware balanced `{...}` object spans so stray `{` / `}` in prose never break parsing,
  // without ever descending into nested child objects of a truncated or malformed root JSON object.
  const looksLikeJsonObjectStart = (text: string, pos: number): boolean => {
    if (text[pos] !== "{") return false;
    let j = pos + 1;
    while (j < text.length && /\s/.test(text[j])) j += 1;
    if (text[j] === "}") return true;
    if (text[j] !== '"') return false;
    j += 1;
    let esc = false;
    const keyLimit = Math.min(text.length, j + 160);
    while (j < keyLimit) {
      const c = text[j];
      if (esc) {
        esc = false;
      } else if (c === "\\") {
        esc = true;
      } else if (c === '"') {
        j += 1;
        while (j < text.length && /\s/.test(text[j])) j += 1;
        return text[j] === ":";
      } else if (c === "\n" || c === "\r") {
        return false;
      }
      j += 1;
    }
    return false;
  };

  let attempts = 0;
  for (let start = 0; start < stripped.length && attempts < 24; start += 1) {
    if (stripped[start] !== "{") continue;
    attempts += 1;
    let depth = 0;
    let inString = false;
    let escaped = false;
    let closedAt = -1;
    for (let i = start; i < stripped.length; i += 1) {
      const ch = stripped[i];
      if (inString) {
        if (escaped) {
          escaped = false;
        } else if (ch === "\\") {
          escaped = true;
        } else if (ch === '"') {
          inString = false;
        }
        continue;
      }
      if (ch === '"') {
        inString = true;
      } else if (ch === "{") {
        depth += 1;
      } else if (ch === "}") {
        depth -= 1;
        if (depth === 0) {
          closedAt = i;
          const parsed = tryParseObject(stripped.slice(start, i + 1));
          if (parsed) return parsed;
          break;
        }
      }
    }
    if (closedAt !== -1) {
      // Skip past the entire failed `{...}` object so nested valid children are never promoted to root.
      start = closedAt;
    } else if (start === 0 || looksLikeJsonObjectStart(stripped, start)) {
      // Unclosed root JSON object (e.g. max_tokens truncation): fail instead of returning a child object.
      break;
    }
  }

  throw new Error("Invalid JSON response from AI model.");
}

export type AiFeatureSurface =
  | "transform"
  | "produce"
  | "speech"
  | "essay"
  | "ask"
  | "chat"
  | "reading"
  | "watch"
  | "dictionary"
  | "koreader_definitions"
  | "docs_sync"
  | "default";

export class AiUpstreamError extends Error {
  status?: number;
  isCreditsError: boolean;
  upstreamDetail?: string;

  constructor(
    message: string,
    opts?: { status?: number; isCreditsError?: boolean; upstreamDetail?: string }
  ) {
    super(message);
    this.name = "AiUpstreamError";
    this.status = opts?.status;
    this.isCreditsError = Boolean(opts?.isCreditsError);
    this.upstreamDetail = opts?.upstreamDetail;
  }
}

function extractOpenRouterErrorDetail(bodyText: string): string | undefined {
  const trimmed = bodyText.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = JSON.parse(trimmed) as { error?: { message?: unknown } | string; message?: unknown };
    const candidate =
      typeof parsed?.error === "object" && parsed.error && typeof parsed.error.message === "string"
        ? parsed.error.message
        : typeof parsed?.error === "string"
          ? parsed.error
          : typeof parsed?.message === "string"
            ? parsed.message
            : "";
    const clean = candidate.replace(/\s+/g, " ").trim();
    if (clean) return clean.slice(0, 140);
  } catch {
    // Non-JSON body
  }
  return trimmed.replace(/\s+/g, " ").slice(0, 140);
}

function isOpenRouterCreditsError(status: number, bodyText: string): boolean {
  if (status === 402) return true;
  if (status === 401 || status === 403 || status === 429 || status === 400) {
    return /insufficient|credits?|afford|payment|balance|key limit|quota exceeded/i.test(bodyText);
  }
  return false;
}

export function formatOpenRouterErrorMessage(params: {
  surface?: AiFeatureSurface;
  isCreditsError: boolean;
  uiLocale?: UiLocale;
  status?: number;
}): string {
  const surface = params.surface ?? "default";
  const isPt = params.uiLocale === "pt";

  if (params.isCreditsError) {
    switch (surface) {
      case "speech":
        return isPt
          ? "Não foi possível avaliar sua fala. Confira seus créditos no OpenRouter e tente novamente."
          : "AI speech check is unavailable. Check your OpenRouter credits and try again.";
      case "transform":
      case "produce":
        return isPt
          ? "Não foi possível corrigir sua resposta. Confira seus créditos no OpenRouter e tente novamente."
          : "AI check is unavailable. Check your OpenRouter credits and try again.";
      case "essay":
        return isPt
          ? "Não foi possível corrigir a redação. Confira seus créditos no OpenRouter e tente novamente. Seu rascunho está salvo e seu crédito semanal não foi usado."
          : "AI grading is unavailable. Check your OpenRouter credits and try again. Your draft is saved and your weekly credit was not used.";
      case "ask":
        return isPt
          ? "O Tutor está indisponível agora. Confira seus créditos no OpenRouter e tente novamente."
          : "Ask Nook is unavailable. Check your OpenRouter credits and try again.";
      case "chat":
        return isPt
          ? "A conversa está indisponível no momento. Confira seus créditos no OpenRouter e tente novamente. Suas mensagens continuam salvas."
          : "Chat is unavailable. Check your OpenRouter credits and try again. Your transcript stays intact.";
      case "reading":
        return isPt
          ? "Não foi possível gerar uma leitura. Confira seus créditos no OpenRouter e tente novamente."
          : "Could not generate a story. Check your OpenRouter credits and try again.";
      default:
        return isPt
          ? "A IA está indisponível agora. Confira seus créditos no OpenRouter e tente novamente."
          : "AI is unavailable right now. Check your OpenRouter credits and try again.";
    }
  }

  switch (surface) {
    case "speech":
      return isPt
        ? "Não foi possível avaliar sua fala agora. Tente novamente em instantes."
        : "AI speech check could not respond right now. Please try again in a moment.";
    case "transform":
    case "produce":
      return isPt
        ? "Não foi possível verificar sua resposta agora. Tente novamente."
        : "AI check could not respond right now. Please try again.";
    case "essay":
      return isPt
        ? "Não foi possível concluir a correção agora. Seu rascunho está salvo e seu crédito semanal não foi usado."
        : "AI grading could not complete right now. Your draft is saved and your weekly credit was not used.";
    case "ask":
      return isPt
        ? "O Tutor não conseguiu responder agora. Tente novamente em instantes."
        : "Ask Nook is temporarily unavailable. Please try again in a moment.";
    case "chat":
      return isPt
        ? "A conversa não conseguiu responder agora. Suas mensagens continuam salvas. Tente novamente."
        : "Chat is temporarily unavailable. Your transcript stays intact. Please try again.";
    case "reading":
      return isPt
        ? "Não foi possível gerar uma leitura agora. Tente novamente em instantes."
        : "Could not generate a story right now. Please try again in a moment.";
    default:
      return isPt
        ? "O serviço de IA está ocupado no momento. Tente novamente em instantes."
        : `AI service is temporarily busy${params.status ? ` (${params.status})` : ""}. Please try again in a moment.`;
  }
}

const DEFAULT_AI_TIMEOUT_MS = 30_000;

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function scheduleAiUsageEvent(event: Parameters<typeof recordAiUsageEvent>[0]): void {
  try {
    after(() => Promise.resolve(recordAiUsageEvent(event)).catch(() => {}));
  } catch {
    void Promise.resolve(recordAiUsageEvent(event)).catch(() => {});
  }
}

function parseAiJsonOrThrow<T>(
  raw: string,
  opts: { surface?: AiFeatureSurface; uiLocale?: UiLocale }
): T {
  try {
    return parseAiJson<T>(raw);
  } catch {
    throw new AiUpstreamError(
      formatOpenRouterErrorMessage({
        surface: opts.surface,
        isCreditsError: false,
        uiLocale: opts.uiLocale,
      })
    );
  }
}

async function readOpenRouterJson<T extends object>(
  res: Response,
  opts: { surface?: AiFeatureSurface; uiLocale?: UiLocale }
): Promise<T> {
  try {
    const parsed: unknown = await res.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Non-object OpenRouter JSON payload");
    }
    return parsed as T;
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === "TimeoutError";
    throw new AiUpstreamError(
      isTimeout
        ? opts.uiLocale === "pt"
          ? "A IA demorou demais para responder. Tente novamente em instantes."
          : "AI took too long to respond. Please try again in a moment."
        : formatOpenRouterErrorMessage({
            surface: opts.surface,
            isCreditsError: false,
            uiLocale: opts.uiLocale,
          })
    );
  }
}

export function getOpenRouterReferer(
  env: Record<string, string | undefined> = process.env
): string | undefined {
  const vercelUrl = env.VERCEL_URL?.trim();
  if (!vercelUrl) return undefined;
  return /^https?:\/\//i.test(vercelUrl) ? vercelUrl : `https://${vercelUrl}`;
}

function buildOpenRouterHeaders(apiKey: string): Record<string, string> {
  const referer = getOpenRouterReferer();
  return {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    ...(referer ? { "HTTP-Referer": referer } : {}),
    "X-Title": "nook",
  };
}

function resolveMaxTokensForSurface(
  surface?: AiFeatureSurface,
  explicitMaxTokens?: number
): number {
  if (typeof explicitMaxTokens === "number" && Number.isFinite(explicitMaxTokens) && explicitMaxTokens > 0) {
    return Math.floor(explicitMaxTokens);
  }
  switch (surface) {
    case "produce":
    case "transform":
    case "dictionary":
    case "speech":
      return 1024;
    case "chat":
    case "ask":
      return 2048;
    case "watch":
    case "koreader_definitions":
      return 3072;
    case "essay":
      return 12288;
    case "docs_sync":
      return 4096;
    case "reading":
      return 6144;
    default:
      return 2048;
  }
}

/**
 * Anthropic Claude 5.x endpoints on OpenRouter enable mandatory reasoning by default and do
 * not accept `temperature`. Passing an explicit `reasoning.effort` keeps latency predictable
 * and prevents reasoning tokens from exhausting `max_tokens` and returning `content: null`.
 */
function isAnthropicMandatoryReasoningModel(model: string): boolean {
  return /^anthropic\/claude-(?:sonnet|opus|haiku)-5(?:[.\-]|$)/i.test(model);
}

/**
 * Google Gemini 3.x endpoints on OpenRouter (for example `google/gemini-3.8-flash` and
 * `google/gemini-3.1-pro-preview`) enable mandatory reasoning by default. Without an explicit
 * `reasoning.effort` and sufficient `max_tokens` headroom, default thinking burns ~900-1100
 * tokens (~10s latency) and truncates 1024-token JSON responses mid-object.
 */
function isGoogleReasoningModel(model: string): boolean {
  return /^google\/gemini-3(?:[.\-]|$)/i.test(model);
}

async function requestOpenRouterCompletion(params: {
  apiKey: string;
  model: string;
  system: string;
  user: string;
  history?: Array<{ role: "user" | "assistant"; text: string }>;
  jsonMode?: boolean;
  timeoutMs?: number;
  surface?: AiFeatureSurface;
  maxTokens?: number;
  reasoningEffort?: "low" | "medium" | "high";
}): Promise<Response> {
  // Anthropic models on OpenRouter reject OpenAI's response_format: { type: "json_object" }
  const useJsonFormat = Boolean(params.jsonMode) && !params.model.startsWith("anthropic/");
  const mandatoryReasoning = isAnthropicMandatoryReasoningModel(params.model);
  const googleReasoning = isGoogleReasoningModel(params.model);
  const baseMaxTokens = resolveMaxTokensForSurface(params.surface, params.maxTokens);
  const effectiveMaxTokens = mandatoryReasoning
    ? Math.max(baseMaxTokens, 4096)
    : googleReasoning
      ? Math.max(baseMaxTokens, 2048)
      : baseMaxTokens;
  const reasoningEffort = params.reasoningEffort ?? "low";
  const priorMessages = (params.history ?? []).map((m) => ({
    role: m.role,
    content: m.text,
  }));
  return fetch(OPENROUTER_URL, {
    method: "POST",
    headers: buildOpenRouterHeaders(params.apiKey),
    body: JSON.stringify({
      model: params.model,
      messages: [
        { role: "system", content: params.system },
        ...priorMessages,
        { role: "user", content: params.user },
      ],
      ...(useJsonFormat ? { response_format: { type: "json_object" } } : {}),
      ...(mandatoryReasoning
        ? { reasoning: { effort: reasoningEffort } }
        : googleReasoning
          ? { reasoning: { effort: reasoningEffort }, temperature: 0.3 }
          : { temperature: 0.3 }),
      max_tokens: effectiveMaxTokens,
    }),
    signal: AbortSignal.timeout(params.timeoutMs ?? DEFAULT_AI_TIMEOUT_MS),
  });
}

function isFetchTimeoutError(err: unknown): boolean {
  return err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
}

function extractEmbeddedOpenRouterError(data: Record<string, unknown>): {
  status?: number;
  message: string;
} | null {
  const rawErr = data.error;
  if (!rawErr) return null;
  if (typeof rawErr === "string" && rawErr.trim()) {
    return { message: rawErr.trim() };
  }
  if (typeof rawErr === "object" && !Array.isArray(rawErr)) {
    const errObj = rawErr as { code?: unknown; message?: unknown };
    const status =
      typeof errObj.code === "number" && Number.isFinite(errObj.code)
        ? errObj.code
        : undefined;
    const message =
      typeof errObj.message === "string" && errObj.message.trim()
        ? errObj.message.trim()
        : JSON.stringify(rawErr);
    return { status, message };
  }
  return null;
}

const FALLBACK_AI_TIMEOUT_MS = 25_000;

async function callOpenRouter(params: {
  model: string;
  system: string;
  user: string;
  history?: Array<{ role: "user" | "assistant"; text: string }>;
  jsonMode?: boolean;
  timeoutMs?: number;
  maxTokens?: number;
  reasoningEffort?: "low" | "medium" | "high";
  surface?: AiFeatureSurface;
  source?: string;
  uiLocale?: UiLocale;
  allowFallback?: boolean;
}): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new AiUpstreamError(
      params.uiLocale === "pt"
        ? "O serviço de IA não está configurado neste servidor."
        : "AI service is not configured on this server."
    );
  }

  const candidates =
    params.allowFallback === false
      ? [params.model]
      : [
          params.model,
          ...Array.from(
            new Set([getFlashModel(), SECONDARY_FAST_MODEL, getFastModel(), DEFAULT_FAST_MODEL])
          ).filter((candidate) => candidate !== params.model),
        ];

  const primaryTimeoutMs = params.timeoutMs ?? DEFAULT_AI_TIMEOUT_MS;
  const fallbackTimeoutMs = Math.min(primaryTimeoutMs, FALLBACK_AI_TIMEOUT_MS);

  let lastStatus: number | undefined;
  let lastErrorBody = "";
  let lastWasTimeout = false;
  let lastWasCredits = false;

  for (let i = 0; i < candidates.length; i += 1) {
    const activeModel = candidates[i];
    const isPrimary = i === 0;
    const attemptTimeoutMs = isPrimary ? primaryTimeoutMs : fallbackTimeoutMs;

    let res: Response;
    try {
      res = await requestOpenRouterCompletion({
        apiKey,
        ...params,
        model: activeModel,
        timeoutMs: attemptTimeoutMs,
      });
    } catch (err) {
      const isTimeout = isFetchTimeoutError(err);
      lastWasTimeout = isTimeout;
      lastStatus = undefined;
      lastErrorBody = "";
      console.error(
        isPrimary ? "[openrouter] network error" : "[openrouter] fallback network error",
        {
          surface: params.surface ?? "default",
          model: activeModel,
          isTimeout,
          error: err instanceof Error ? err.message : String(err),
        }
      );
      continue;
    }

    if (!res.ok) {
      const errorBody = await res.text().catch(() => "");
      const creditsIssue = isOpenRouterCreditsError(res.status, errorBody);
      lastStatus = res.status;
      lastErrorBody = errorBody;
      lastWasTimeout = false;
      lastWasCredits = creditsIssue;
      console.error(
        isPrimary ? "[openrouter] upstream error" : "[openrouter] fallback error",
        {
          surface: params.surface ?? "default",
          model: activeModel,
          status: res.status,
          body: errorBody.slice(0, 300),
        }
      );
      // Never waste fallback retries on auth/credits failures.
      if (creditsIssue || res.status === 401) {
        break;
      }
      continue;
    }

    let data: {
      model?: string;
      usage?: unknown;
      choices?: Array<{ finish_reason?: string | null; message?: { content?: string } }>;
      error?: unknown;
    };
    try {
      const parsed: unknown = await res.json();
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Non-object OpenRouter JSON payload");
      }
      data = parsed as typeof data;
    } catch (err) {
      const isTimeout = isFetchTimeoutError(err);
      lastWasTimeout = isTimeout;
      lastStatus = undefined;
      lastErrorBody = "";
      console.error(
        isPrimary ? "[openrouter] body read error" : "[openrouter] fallback body read error",
        {
          surface: params.surface ?? "default",
          model: activeModel,
          isTimeout,
          error: err instanceof Error ? err.message : String(err),
        }
      );
      continue;
    }

    // OpenRouter can send HTTP 200 keep-alives and then return an embedded { error } object.
    const embeddedError = extractEmbeddedOpenRouterError(data as Record<string, unknown>);
    if (embeddedError) {
      const embeddedStatus = embeddedError.status ?? 502;
      const creditsIssue = isOpenRouterCreditsError(embeddedStatus, embeddedError.message);
      lastStatus = embeddedStatus;
      lastErrorBody = embeddedError.message;
      lastWasTimeout = false;
      lastWasCredits = creditsIssue;
      console.error("[openrouter] embedded 200 error", {
        surface: params.surface ?? "default",
        model: activeModel,
        status: embeddedStatus,
        body: embeddedError.message.slice(0, 300),
      });
      if (creditsIssue || embeddedStatus === 401) {
        break;
      }
      continue;
    }

    const finishReason = data.choices?.[0]?.finish_reason ?? null;
    const content = asTrimmedString(data.choices?.[0]?.message?.content);
    let invalidJson = false;
    if (content && params.jsonMode) {
      try {
        parseAiJson(content);
      } catch {
        invalidJson = true;
      }
    }
    if (!content || invalidJson) {
      if (i < candidates.length - 1) {
        lastStatus = 502;
        lastErrorBody = !content
          ? "Empty completion content"
          : finishReason === "length"
            ? "Truncated JSON completion"
            : "Invalid JSON completion";
        lastWasTimeout = false;
        console.error("[openrouter] unusable completion, trying fallback", {
          surface: params.surface ?? "default",
          model: activeModel,
          finishReason,
          reason: lastErrorBody,
        });
        continue;
      }
      if (!content && params.allowFallback === false) {
        lastStatus = 502;
        lastErrorBody = "Empty completion content";
        lastWasTimeout = false;
        console.error("[openrouter] empty completion (fallback disabled)", {
          surface: params.surface ?? "default",
          model: activeModel,
        });
        break;
      }
    }

    scheduleAiUsageEvent({
      surface: params.surface,
      source: params.source,
      model: data.model ?? activeModel,
      usage: data.usage,
    });
    return content;
  }

  if (lastWasTimeout && !lastWasCredits && lastStatus !== 401) {
    throw new AiUpstreamError(
      params.uiLocale === "pt"
        ? "A IA demorou demais para responder. Tente novamente em instantes."
        : "AI took too long to respond. Please try again in a moment."
    );
  }

  throw new AiUpstreamError(
    formatOpenRouterErrorMessage({
      surface: params.surface,
      isCreditsError: lastWasCredits,
      uiLocale: params.uiLocale,
      status: lastStatus,
    }),
    {
      status: lastStatus,
      isCreditsError: lastWasCredits,
      upstreamDetail: lastErrorBody ? extractOpenRouterErrorDetail(lastErrorBody) : undefined,
    }
  );
}

const FR_BIEN_BEFORE_ARRIVE_RE = /(?<![\p{L}])bien\s+arriv[eé]e?s?(?![\p{L}])/iu;
const FR_ARRIVE_BEFORE_BIEN_RE = /(?<![\p{L}])(arriv[eé]e?s?)\s+bien(?![\p{L}])/iu;
const FR_LEADING_AVANT_RE = /^\s+avant(?![\p{L}])/iu;

function checkFrenchBienArriveMismatch(params: {
  language: Language;
  sampleAnswer: string;
  userAnswer: string;
  isPt: boolean;
}): { passed: false; feedback: string; modelAnswer: string } | null {
  if (params.language !== "FR") return null;
  const sampleNfc = params.sampleAnswer.normalize("NFC");
  if (!FR_BIEN_BEFORE_ARRIVE_RE.test(sampleNfc)) return null;
  const answerNfc = params.userAnswer.normalize("NFC");
  if (FR_BIEN_BEFORE_ARRIVE_RE.test(answerNfc)) return null;

  const match = FR_ARRIVE_BEFORE_BIEN_RE.exec(answerNfc);
  if (!match || match.index === undefined) return null;

  const fixedParticiple = match[1].toLowerCase().replace(/^arrive/, "arrivé");
  const expectedPhrase = `bien ${fixedParticiple}`;
  const typedPhrase = `${fixedParticiple} bien`;
  const beforeAvant = FR_LEADING_AVANT_RE.test(answerNfc.slice(match.index + match[0].length));
  const modelAnswer =
    answerNfc.slice(0, match.index) +
    expectedPhrase +
    answerNfc.slice(match.index + match[0].length);
  const ptVerb = fixedParticiple.endsWith("s") ? "chegaram" : "chegou";

  const feedback = params.isPt
    ? beforeAvant
      ? `Coloque "bien" antes do particípio: "${expectedPhrase}" significa "${ptVerb} bem" (em segurança), enquanto "${typedPhrase} avant" significa "${ptVerb} bem antes".`
      : `Coloque "bien" antes do particípio: "${expectedPhrase}" significa "${ptVerb} bem" (em segurança), diferente de "${typedPhrase}" após o verbo (e antes de "avant" significa "bem antes").`
    : beforeAvant
      ? `Place "bien" before the past participle: "${expectedPhrase}" means "arrived safely", while "${typedPhrase} avant" means "arrived well before" (without "safely").`
      : `Place "bien" before the past participle: "${expectedPhrase}" means "arrived safely", while "${typedPhrase}" changes the meaning (and "${typedPhrase} avant" means "well before").`;

  return { passed: false, feedback, modelAnswer };
}

function stripQuotedAndCurriculumCodes(text: string): string {
  return text
    .replace(
      /[「『][^」』]*[」』]|"[^"]*"|“[^”]*”|‘[^’]*’|`[^`]*`|(?<!\p{Script=Latin})'[^'\n]*'(?!\p{Script=Latin})/gu,
      " "
    )
    .replace(
      /(?<!\p{Script=Latin})(?:MNN|BKB|JLPT)(?:\s*L?\d+|N[1-5])?(?!\p{Script=Latin})/giu,
      " "
    );
}

/**
 * Returns true when JP tutor feedback drifted into Japanese prose instead of
 * the UI language (PT-BR or EN), including when an unquoted Latin term such as
 * "na-adjective" appears inside predominantly Japanese sentences.
 */
export function isJapaneseProseDrift(feedbackText: string): boolean {
  if (!feedbackText || !/[\u3040-\u30ff\u4e00-\u9fff]/.test(feedbackText)) {
    return false;
  }
  const unquoted = stripQuotedAndCurriculumCodes(feedbackText);
  if (!/\p{Script=Latin}{3,}/u.test(unquoted)) {
    return true;
  }
  const jpCount = (unquoted.match(/[\u3040-\u30ff\u4e00-\u9fff]/g) ?? []).length;
  const latinCount = (unquoted.match(/\p{Script=Latin}/gu) ?? []).length;
  return jpCount >= 8 && jpCount > latinCount;
}

export async function evaluateProductionAnswer(params: {
  language: Language;
  exerciseType?: "transform" | "produce";
  cue: string;
  userAnswer: string;
  sampleAnswer: string;
  requiredKeywords: string[];
  explanation: string;
  uiLocale?: UiLocale;
}): Promise<{
  passed: boolean;
  feedback: string;
  modelAnswer: string;
  modelAnswerKana?: string;
  minorSlips?: MinorSlip[];
  mistakeTags?: string[];
}> {
  const isPt = params.uiLocale === "pt";
  const isProduce = params.exerciseType === "produce";
  const cleaned = params.userAnswer.trim();
  if (!cleaned) {
    return {
      passed: false,
      feedback: isPt
        ? "Escreva uma frase primeiro e depois verifique."
        : "Write a sentence first, then check.",
      modelAnswer: params.sampleAnswer,
    };
  }

  const normalizedJp =
    params.language === "JP" ? finalizeJapaneseRomaji(cleaned) : cleaned;
  const bienArriveMismatch = checkFrenchBienArriveMismatch({
    language: params.language,
    sampleAnswer: params.sampleAnswer,
    userAnswer: cleaned,
    isPt,
  });

  if (isOpenRouterConfigured()) {
    try {
      const mistakeTaxonomy = getGrammarMistakeTaxonomyForLanguage(params.language);
      const mistakeTaxonomyList = mistakeTaxonomy
        .map((c) => `${c.id} (${c.description})`)
        .join(", ");
      const mistakeTagRule = `When \`passed\` is false, also return \`mistakeTags\`: an array of 1 to 3 canonical tag IDs chosen ONLY from this exact list matching each distinct grammar error in \`learnerAnswer\` (omit tags for pure typos/spelling slips; return [] when \`passed\` is true or no grammar tag applies): [${mistakeTaxonomyList}].`;
      const minorSlipRule = `If \`passed\` is true and the learner got the requested target grammar and meaning right, but made a minor spelling, typo, accent, kana/romaji slip, or unrelated French gender or singular/plural agreement slip (for example French "plusiers" instead of "plusieurs", "verifiees" instead of "vérifiées", "lente" instead of "lent", "petit" instead of "petits", or Japanese missing/extra kana, long-vowel, small っ, or dakuten typos like "たちりきんし" instead of "たちいりきんし", "おねさん" instead of "おねえさん", "きぷ" instead of "きっぷ", or "tachirikinshi" instead of "tachiirikinshi"), mark \`passed\` as true, ALWAYS list ONLY the exact changed word(s) in \`minorSlips\` as [{"typed": "たちりきんし", "corrected": "たちいりきんし"}] using the exact substring from \`learnerAnswer\` as \`typed\` and the corrected spelling in the same script as \`corrected\` (never include unchanged surrounding articles or words, e.g. use {"typed": "mairie", "corrected": "maire"}, NOT {"typed": "Le mairie", "corrected": "Le maire"}), and keep \`modelAnswer\` as \`referenceAnswer\`. Always verify what \`learnerAnswer\` actually contains before explaining a slip in \`feedback\`: describe ONLY the real difference between \`typed\` and \`corrected\` and NEVER claim the learner used the wrong article, gender, or tense when they actually wrote it correctly (for example, if they wrote "Le mairie" instead of "Le maire", explain the word/spelling slip between "mairie" and "maire", NOT that "maire" takes "le"). Only mark \`passed\` as false for an agreement slip if gender or number agreement itself is the grammar point being tested OR if the learner contradicts the explicit gender of a noun/article in the same sentence (for example, writing "Le libraire a annoncé qu'elle..." where masculine "Le libraire" clashes with feminine "elle"). Leave \`minorSlips\` as [] when there are no such slips (never put valid alternative phrasing or word choices into \`minorSlips\`).`;
      const frenchAdverbOrderRule =
        params.language === "FR"
          ? ` For French, never pass adverb placement changes that alter meaning as correct or as minor slips (for example, "bien arrivés avant l’orage" means "arrived safely before the storm", whereas "arrivés bien avant l’orage" means "arrived well before the storm" and omits "safely"). Never excuse nonexistent or misformed verb infinitives, wrong conjugations, or wrong verb stems as minor spelling typos (for example, writing "étaigner" instead of "éteindre", or inventing a fake -er infinitive from an irregular verb stem): always mark those as \`passed: false\`.`
          : "";
      const japaneseGrammarStrictnessRule =
        params.language === "JP"
          ? ` For Japanese, never pass real grammatical, inflection, connector, or particle errors as correct or excuse them as minor kana slips (keep \`minorSlips\` strictly for pure vocabulary spelling/orthography typos like long vowels, small っ, or dakuten). Always mark \`passed: false\` for: (1) missing or misplaced copula/connectors, such as omitting required だ after a な-adjective or noun before clause connectors that require plain copula (e.g. と思います, と言いました, から, けれど, hearsay そうです, like "きれいと思います" instead of "きれいだと思います"), adding だ where ungrammatical (e.g. after an い-adjective like "おいしいだと思います", or before かもしれません/でしょう), or missing/wrong な or の noun modifiers (e.g. "きれい花" instead of "きれいな花"); (2) wrong adjective or verb conjugations/stems (such as conjugating a な-adjective like きれい/ゆうめい/きらい as an い-adjective, or misconjugating godan/ichidan て-, た-, ない-, potential, passive, causative, conditional, or volitional forms); and (3) wrong or missing core particles (は/が/を/に/で/へ/と/から/まで) that break grammar or grammatical roles.`
          : "";
      const minimalWrongFixRule = `When \`passed\` is false and \`learnerAnswer\` is close to a valid sentence (only 1-3 localized grammar or word errors), build \`modelAnswer\` by starting from \`learnerAnswer\` and editing ONLY the actual error(s). NEVER replace valid synonyms, verb choices, or phrasing from \`learnerAnswer\` with \`referenceAnswer\`'s wording (for example, if the learner wrote "Ça m'étonne qu'il ait déjà quitté sont travail." and \`referenceAnswer\` uses "Ça me surprend", \`modelAnswer\` MUST be "Ça m'étonne qu'il ait déjà quitté son travail.", fixing only "sont" to "son" so the inline diff never crosses out valid words).${params.language === "JP" ? ` For Japanese, NEVER convert the learner's valid hiragana/katakana into kanji (or kanji into kana) on unchanged words, for example, if the learner wrote "すずきさんは..." and only erred on the verb ending, \`modelAnswer\` MUST keep "すずきさんは...", NOT change "すずき" to "鈴木". In \`feedback\`, always write Japanese words/grammar in Japanese script (hiragana/katakana/kanji), never romaji.` : ""} Only fall back to \`referenceAnswer\` when \`learnerAnswer\` is mostly off-target or incomplete.`;
      const kanaReadingRule =
        params.language === "JP"
          ? ` Also return \`modelAnswerKana\`: the exact same sentence as \`modelAnswer\` with every kanji replaced by its reading in hiragana (keep existing kana, katakana words, and punctuation unchanged), so the app can compare answers without caring about script.`
          : "";
      const genderAndRegisterRule = `When \`prompt\` or \`cue\` does not specify a grammatical gender (for example English "I", "you", "they", "my friend", "a neighbor", "the teacher") or formality ("tu" vs "vous"), accept any internally consistent grammatical gender (masculine or feminine) and register ("tu" or "vous") as fully correct, never marking wrong or adding a minor slip just because \`referenceAnswer\` used the other gender or register. However, when the source sentence or \`learnerAnswer\` explicitly establishes a gendered subject (such as French "Le libraire", "Mon frère", or "La directrice"), a subject pronoun referring back to it MUST match that gender ("Le libraire ... qu'il", NEVER "Le libraire ... qu'elle"); mark that mismatch as \`passed: false\` rather than accepting it as an alternative.`;
      const cleanPraiseRule =
        params.language === "JP"
          ? `When \`passed\` is true with no minor slips and no correction or nuance needed (e.g., matching wording or plain synonym choice), set \`feedback\` to "よくできました！". However, when \`passed\` is true and \`learnerAnswer\` differs from \`referenceAnswer\` in a genuinely instructive grammar, tense, or register nuance (for example, using extra-polite "〜まして" mid-sentence where everyday polite Japanese normally uses "〜て"), write 1 crisp sentence in the UI language explaining why the learner's phrasing is valid and how it differs from \`referenceAnswer\`. Whenever \`passed\` is false or giving any explanation, slip note, or correction, write \`feedback\` as a brief explanation in the UI language (NEVER output only a target-language sentence as \`feedback\`).`
          : `When \`passed\` is true with no minor slips and no correction or nuance needed (e.g., matching wording or plain synonym choice), set \`feedback\` to "Bien joué !". However, when \`passed\` is true and \`learnerAnswer\` differs from \`referenceAnswer\` in a genuinely instructive grammar, tense, or register nuance (for example, keeping the present tense after a past reporting verb for a fact still true now instead of shifting to the imparfait for concordance des temps), write 1 crisp sentence in the UI language explaining why the learner's phrasing is valid and how it differs from \`referenceAnswer\`. Whenever \`passed\` is false or giving any explanation, slip note, or correction, write \`feedback\` as a brief explanation in the UI language (NEVER output only a target-language sentence as \`feedback\`).`;
      const requiredFeedbackLanguage = isPt ? "Brazilian Portuguese (PT-BR)" : "English";
      const systemPrompt = isProduce
        ? `You are nook, a calm Japanese and French language tutor. The learner is expressing a given idea naturally in ${params.language === "JP" ? "Japanese" : "French"} with no grammar hint. Accept ANY natural, grammatically accurate phrasing that faithfully expresses the meaning of \`prompt\`, even if it uses different valid vocabulary or grammar than \`referenceAnswer\`. Only mark \`passed\` as false if the meaning is inaccurate, incomplete, or clearly ungrammatical. Keep \`feedback\` to 1-2 crisp sentences without repeating the full modelAnswer. ${cleanPraiseRule} ${genderAndRegisterRule} ${minorSlipRule}${frenchAdverbOrderRule}${japaneseGrammarStrictnessRule} ${minimalWrongFixRule} ${mistakeTagRule} ${feedbackLanguageRule(params.uiLocale, params.language)} For Japanese, accept answers written in romaji, hiragana, katakana, or kanji, judging grammar and naturalness rather than script choice (treat romaji particle 'wa' or 'ha' as は and 'o' or 'wo' as を when natural in context). Return strict JSON: {"passed": boolean, "feedback": string (written in ${requiredFeedbackLanguage}${params.language === "JP" ? ', never Japanese prose except exact "よくできました！" on clean pass' : ""}), "modelAnswer": string, ${params.language === "JP" ? '"modelAnswerKana": string, ' : ""}"minorSlips": [{"typed": string, "corrected": string}], "mistakeTags": [string]} where \`modelAnswer\` is \`referenceAnswer\` when \`passed\` is true.${kanaReadingRule}`
        : `You are nook, a calm Japanese and French language tutor. Check that the learner accurately uses the requested target grammar pattern (do not pass paraphrases that avoid the target pattern). Keep \`feedback\` to 1-2 crisp sentences without repeating the full modelAnswer. ${cleanPraiseRule} ${genderAndRegisterRule} ${minorSlipRule}${frenchAdverbOrderRule}${japaneseGrammarStrictnessRule} ${minimalWrongFixRule} ${mistakeTagRule} ${feedbackLanguageRule(params.uiLocale, params.language)} For Japanese, accept answers written in romaji, hiragana, katakana, or kanji, judging grammar and naturalness rather than script choice (treat romaji particle 'wa' or 'ha' as は and 'o' or 'wo' as を when natural in context). Return strict JSON: {"passed": boolean, "feedback": string (written in ${requiredFeedbackLanguage}${params.language === "JP" ? ', never Japanese prose except exact "よくできました！" on clean pass' : ""}), "modelAnswer": string, ${params.language === "JP" ? '"modelAnswerKana": string, ' : ""}"minorSlips": [{"typed": string, "corrected": string}], "mistakeTags": [string]}.${kanaReadingRule}`;

      const userPayload = isProduce
        ? {
            language: params.language,
            feedbackLanguage: requiredFeedbackLanguage,
            prompt: params.cue,
            learnerAnswer: cleaned,
            ...(params.language === "JP" && normalizedJp !== cleaned
              ? { learnerAnswerKana: normalizedJp }
              : {}),
            referenceAnswer: params.sampleAnswer,
          }
        : {
            language: params.language,
            feedbackLanguage: requiredFeedbackLanguage,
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
          };

      const raw = await callOpenRouter({
        model: getFlashModel(),
        jsonMode: true,
        surface: isProduce ? "produce" : "transform",
        uiLocale: params.uiLocale,
        system: systemPrompt,
        user: JSON.stringify(userPayload),
      });
      const parsed = parseAiJsonOrThrow<{
        passed?: unknown;
        feedback?: unknown;
        modelAnswer?: unknown;
        modelAnswerKana?: unknown;
        minorSlips?: unknown;
        mistakeTags?: unknown;
      }>(raw, { surface: isProduce ? "produce" : "transform", uiLocale: params.uiLocale });
      if (typeof parsed.passed !== "boolean") {
        throw new AiUpstreamError(
          formatOpenRouterErrorMessage({
            surface: isProduce ? "produce" : "transform",
            isCreditsError: false,
            uiLocale: params.uiLocale,
          })
        );
      }
      const passed = parsed.passed;
      if (passed && bienArriveMismatch) {
        return bienArriveMismatch;
      }
      const minorSlips = passed ? sanitizeMinorSlips(parsed.minorSlips, cleaned) : [];
      const mistakeTags = !passed
        ? sanitizeGrammarMistakeTags(parsed.mistakeTags, params.language)
        : [];
      const modelAnswerKana =
        params.language === "JP"
          ? asTrimmedString(parsed.modelAnswerKana).slice(0, 600)
          : "";
      let feedbackText = asTrimmedString(parsed.feedback);

      const isCleanJpPraise =
        params.language === "JP" &&
        passed &&
        minorSlips.length === 0 &&
        /^よくできました[！!。]*$/.test(feedbackText);
      if (isCleanJpPraise) {
        feedbackText = "よくできました！";
      }

      // Guard against the model drifting into Japanese prose for `feedback`
      if (params.language === "JP" && !isCleanJpPraise && isJapaneseProseDrift(feedbackText)) {
        const rewriteModels = [getFlashModel(), getFastModel()].filter(
          (model, idx, arr) => arr.indexOf(model) === idx
        );
        for (const rewriteModel of rewriteModels) {
          try {
            const translatedRaw = await callOpenRouter({
              model: rewriteModel,
              timeoutMs: 15_000,
              maxTokens: 1024,
              jsonMode: true,
              surface: isProduce ? "produce" : "transform",
              uiLocale: params.uiLocale,
              system: `Rewrite the given Japanese tutor feedback into 1-2 crisp sentences in ${requiredFeedbackLanguage}. Keep quoted Japanese words/phrases in Japanese script, and write all surrounding explanation strictly in ${requiredFeedbackLanguage}. ${CLEAN_TYPOGRAPHY_RULE} Return strict JSON: {"feedback": string}.`,
              user: JSON.stringify({ feedback: feedbackText }),
            });
            const translated = parseAiJsonOrThrow<{ feedback?: unknown }>(translatedRaw, {
              surface: isProduce ? "produce" : "transform",
              uiLocale: params.uiLocale,
            });
            const rewritten = asTrimmedString(translated.feedback);
            if (rewritten && !isJapaneseProseDrift(rewritten)) {
              feedbackText = rewritten;
              break;
            }
          } catch {
            // Try fallback rewrite model if primary reasoning model fails or truncates
          }
        }
      }

      return {
        passed,
        feedback: stripStrayIntrawordAsterisks(feedbackText || params.explanation),
        modelAnswer: asTrimmedString(parsed.modelAnswer) || params.sampleAnswer,
        ...(modelAnswerKana && !/[\u4e00-\u9fff]/.test(modelAnswerKana) ? { modelAnswerKana } : {}),
        ...(minorSlips.length > 0 ? { minorSlips } : {}),
        ...(mistakeTags.length > 0 ? { mistakeTags } : {}),
      };
    } catch (err) {
      if (err instanceof AiUpstreamError) throw err;
      throw new Error(
        isPt
          ? "Não foi possível verificar sua resposta agora. Tente novamente."
          : "AI check could not respond right now. Please try again."
      );
    }
  }

  if (bienArriveMismatch) {
    return bienArriveMismatch;
  }

  const lower = cleaned.toLowerCase();
  const kanaLower = normalizedJp.toLowerCase();
  const matchedKeyword = params.requiredKeywords.some((kw) => {
    const kwLower = kw.toLowerCase();
    return lower.includes(kwLower) || kanaLower.includes(kwLower);
  });
  const matched =
    cleaned.length >= 4 &&
    (isProduce ? matchedKeyword || normalizedJp.length >= 6 : matchedKeyword);
  return {
    passed: matched,
    feedback: matched
      ? isPt
        ? `Natural e correto. ${params.explanation}`
        : `Natural and accurate. ${params.explanation}`
      : isPt
        ? `Compare com o exemplo abaixo. ${params.explanation}`
        : `Compare with the model phrasing below. ${params.explanation}`,
    modelAnswer: params.sampleAnswer,
  };
}

const CURRICULUM_SYLLABUS_TOOL = {
  type: "function" as const,
  function: {
    name: "lookup_curriculum_syllabus",
    description:
      "Look up which Minna no Nihongo (L1-L50) or Défi (1-3) lesson teaches a grammar point, or check what a specific lesson number covers. Call this before citing any textbook lesson number or level.",
    parameters: {
      type: "object",
      properties: {
        language: {
          type: "string",
          enum: ["JP", "FR", "ALL"],
          description: "JP for Minna no Nihongo, FR for Défi, or ALL for both.",
        },
        query: {
          type: "string",
          description:
            "Optional grammar point, particle, or keyword to search (e.g. 'こと', 'koto', 'bien que', 'passive', 'nominalizer').",
        },
        lessonCode: {
          type: "string",
          description:
            "Optional specific lesson to inspect (e.g. 'MNN L18', 'L32', 'Défi 3 U5').",
        },
      },
      required: ["language"],
    },
  },
};

interface OpenRouterToolCall {
  id: string;
  type?: string;
  function?: {
    name?: string;
    arguments?: string;
  };
}

interface OpenRouterAskResponse {
  model?: string;
  usage?: unknown;
  choices?: Array<{
    message?: {
      role?: string;
      content?: string | null;
      tool_calls?: OpenRouterToolCall[];
      reasoning_details?: unknown;
      reasoning?: unknown;
    };
  }>;
}

function executeSyllabusToolCall(
  rawArgs: string | undefined,
  defaultLanguage: Language | "ALL"
): string {
  try {
    const raw: unknown = rawArgs ? JSON.parse(rawArgs) : {};
    const parsed =
      raw && typeof raw === "object" && !Array.isArray(raw)
        ? (raw as Record<string, unknown>)
        : {};
    const lang =
      parsed.language === "JP" || parsed.language === "FR" || parsed.language === "ALL"
        ? parsed.language
        : defaultLanguage;
    return lookupCurriculumSyllabus({
      language: lang,
      query: typeof parsed.query === "string" ? parsed.query : undefined,
      lessonCode: typeof parsed.lessonCode === "string" ? parsed.lessonCode : undefined,
    });
  } catch {
    return lookupCurriculumSyllabus({ language: defaultLanguage });
  }
}

async function callOpenRouterAskWithTools(params: {
  model: string;
  system: string;
  history: Array<{ role: "user" | "assistant"; text: string }>;
  userContent:
    | string
    | Array<
        | { type: "text"; text: string }
        | { type: "input_audio"; input_audio: { data: string; format: "wav" } }
      >;
  defaultLanguage: Language | "ALL";
  expectJsonFinal?: boolean;
  source?: string;
  uiLocale?: UiLocale;
}): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new AiUpstreamError(
      params.uiLocale === "pt"
        ? "O serviço de IA não está configurado neste servidor."
        : "AI service is not configured on this server."
    );
  }

  const baseMessages: Array<Record<string, unknown>> = [
    { role: "system", content: params.system },
    ...params.history.map((m) => ({ role: m.role, content: m.text })),
    { role: "user", content: params.userContent },
  ];

  const sendRequest = async (
    messages: Array<Record<string, unknown>>,
    opts: { toolMode: "auto" | "none" | "omit"; jsonFormat?: boolean; preferredModel?: string }
  ): Promise<{ res: Response; model: string }> => {
    const sendSingle = (
      model: string,
      toolMode: "auto" | "none" | "omit",
      jsonFormat: boolean
    ) => {
      const useJson = jsonFormat && toolMode !== "auto" && !model.startsWith("anthropic/");
      const googleReasoning = isGoogleReasoningModel(model);
      const baseMaxTokens = resolveMaxTokensForSurface("ask");
      return fetch(OPENROUTER_URL, {
        method: "POST",
        headers: buildOpenRouterHeaders(apiKey),
        body: JSON.stringify({
          model,
          messages,
          ...(toolMode === "auto"
            ? { tools: [CURRICULUM_SYLLABUS_TOOL], tool_choice: "auto" }
            : toolMode === "none"
              ? { tools: [CURRICULUM_SYLLABUS_TOOL], tool_choice: "none" }
              : {}),
          ...(useJson ? { response_format: { type: "json_object" } } : {}),
          ...(googleReasoning ? { reasoning: { effort: "low" } } : {}),
          max_tokens: googleReasoning ? Math.max(baseMaxTokens, 3072) : baseMaxTokens,
          temperature: 0.25,
        }),
        signal: AbortSignal.timeout(35_000),
      });
    };

    let activeModel = opts.preferredModel ?? params.model;
    let res: Response;
    try {
      res = await sendSingle(activeModel, opts.toolMode, Boolean(opts.jsonFormat));
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === "TimeoutError";
      throw new AiUpstreamError(
        isTimeout
          ? params.uiLocale === "pt"
            ? "A IA demorou demais para responder. Tente novamente em instantes."
            : "AI took too long to respond. Please try again in a moment."
          : formatOpenRouterErrorMessage({
              surface: "ask",
              isCreditsError: false,
              uiLocale: params.uiLocale,
            })
      );
    }

    let errorBody = "";
    if (!res.ok) {
      errorBody = await res.text().catch(() => "");
      const creditsIssue = isOpenRouterCreditsError(res.status, errorBody);
      console.error("[openrouter] upstream error", {
        surface: "ask",
        model: activeModel,
        status: res.status,
        body: errorBody.slice(0, 300),
      });

      if (!creditsIssue && res.status !== 401) {
        // If a provider rejects tool calling or response_format on multimodal audio (HTTP 400),
        // retry cleanly once without response_format and/or without tools (with the compact syllabus appended).
        const hasToolRole = messages.some((m) => m.role === "tool");
        const hasInputAudio = messages.some(
          (m) =>
            Array.isArray(m.content) &&
            m.content.some(
              (part) =>
                Boolean(part && typeof part === "object") &&
                (part as { type?: unknown }).type === "input_audio"
            )
        );
        const buildFallbackMessages = () =>
          messages.map((m, idx) =>
            idx === 0 && typeof m.content === "string"
              ? {
                  ...m,
                  content: `${m.content}\n\nCurriculum Syllabus Index:\n${buildCurriculumSyllabusIndex(params.defaultLanguage)}`,
                }
              : m
          );
        const sendNoTools = (model: string, useJson: boolean) => {
          const googleReasoning = isGoogleReasoningModel(model);
          const baseMaxTokens = resolveMaxTokensForSurface("ask");
          return fetch(OPENROUTER_URL, {
            method: "POST",
            headers: buildOpenRouterHeaders(apiKey),
            body: JSON.stringify({
              model,
              messages: buildFallbackMessages(),
              ...(useJson ? { response_format: { type: "json_object" } } : {}),
              ...(googleReasoning ? { reasoning: { effort: "low" } } : {}),
              temperature: 0.25,
              max_tokens: googleReasoning ? Math.max(baseMaxTokens, 3072) : baseMaxTokens,
            }),
            signal: AbortSignal.timeout(35_000),
          });
        };
        const tryStripped400 = async (
          model: string,
          curRes: Response,
          curBody: string
        ): Promise<{ res: Response; body: string }> => {
          let latestRes = curRes;
          let latestBody = curBody;
          const usedJsonInitially =
            Boolean(opts.jsonFormat) && opts.toolMode !== "auto" && !model.startsWith("anthropic/");
          if (latestRes.status === 400 && hasInputAudio && usedJsonInitially) {
            try {
              const retryNoFormat = await sendSingle(model, opts.toolMode, false);
              if (retryNoFormat.ok) return { res: retryNoFormat, body: "" };
              const nextBody = await retryNoFormat.text().catch(() => "");
              latestRes = retryNoFormat;
              latestBody = nextBody;
              if (isOpenRouterCreditsError(latestRes.status, latestBody) || latestRes.status === 401) {
                return { res: latestRes, body: latestBody };
              }
            } catch {
              // Fall through to no-tools retry or next model
            }
          }
          if (latestRes.status === 400 && opts.toolMode !== "omit" && !hasToolRole) {
            try {
              const useJsonOnRetry =
                Boolean(opts.jsonFormat || params.expectJsonFinal) && !model.startsWith("anthropic/");
              const retryNoTools = await sendNoTools(model, useJsonOnRetry);
              if (retryNoTools.ok) return { res: retryNoTools, body: "" };
              const retryBody = await retryNoTools.text().catch(() => "");
              if (
                isOpenRouterCreditsError(retryNoTools.status, retryBody) ||
                retryNoTools.status === 401
              ) {
                return { res: retryNoTools, body: retryBody };
              }
              if (retryNoTools.status === 400 && hasInputAudio && useJsonOnRetry) {
                const retryPlain = await sendNoTools(model, false);
                if (retryPlain.ok) return { res: retryPlain, body: "" };
                const plainBody = await retryPlain.text().catch(() => "");
                if (
                  isOpenRouterCreditsError(retryPlain.status, plainBody) ||
                  retryPlain.status === 401
                ) {
                  return { res: retryPlain, body: plainBody };
                }
              }
            } catch {
              // Continue to fallback models below
            }
          }
          return { res: latestRes, body: latestBody };
        };

        const primaryRetried = await tryStripped400(activeModel, res, errorBody);
        res = primaryRetried.res;
        errorBody = primaryRetried.body;
        if (res.ok) {
          return { res, model: activeModel };
        }

        if (!isOpenRouterCreditsError(res.status, errorBody) && res.status !== 401) {
          const fallbacks = Array.from(
            new Set([getFlashModel(), SECONDARY_FAST_MODEL, getFastModel(), DEFAULT_FAST_MODEL])
          ).filter((candidate) => candidate !== activeModel);

          for (const fallbackModel of fallbacks) {
            try {
              const retryRes = await sendSingle(
                fallbackModel,
                opts.toolMode,
                Boolean(opts.jsonFormat)
              );
              activeModel = fallbackModel;
              res = retryRes;
              if (res.ok) {
                errorBody = "";
                break;
              }
              errorBody = await res.text().catch(() => "");
              if (isOpenRouterCreditsError(res.status, errorBody) || res.status === 401) {
                break;
              }
              const fallbackRetried = await tryStripped400(fallbackModel, res, errorBody);
              res = fallbackRetried.res;
              errorBody = fallbackRetried.body;
              if (res.ok) {
                break;
              }
              if (isOpenRouterCreditsError(res.status, errorBody) || res.status === 401) {
                break;
              }
            } catch {
              // Try next fallback model
            }
          }
        }
      }
    }

    if (!res.ok) {
      const creditsIssue = isOpenRouterCreditsError(res.status, errorBody);
      throw new AiUpstreamError(
        formatOpenRouterErrorMessage({
          surface: "ask",
          isCreditsError: creditsIssue,
          uiLocale: params.uiLocale,
          status: res.status,
        }),
        { status: res.status, isCreditsError: creditsIssue }
      );
    }

    return { res, model: activeModel };
  };

  const retryPlainWithContext = async (
    extraSystemContext?: string,
    preferredModel?: string
  ): Promise<string> => {
    const plainMessages = baseMessages.map((m, idx) =>
      idx === 0 && typeof m.content === "string" && extraSystemContext
        ? { ...m, content: `${m.content}\n\n${extraSystemContext}` }
        : m
    );
    const retry = await sendRequest(plainMessages, {
      toolMode: "omit",
      jsonFormat: Boolean(params.expectJsonFinal),
      preferredModel,
    });
    const retryData = await readOpenRouterJson<OpenRouterAskResponse>(retry.res, {
      surface: "ask",
      uiLocale: params.uiLocale,
    });
    scheduleAiUsageEvent({
      surface: "ask",
      source: params.source,
      model: retryData.model ?? retry.model,
      usage: retryData.usage,
    });
    return asTrimmedString(retryData.choices?.[0]?.message?.content);
  };

  // Turn 1: let the model answer directly (~90% of questions) or call lookup_curriculum_syllabus
  const turn1 = await sendRequest(baseMessages, { toolMode: "auto" });
  const data1 = await readOpenRouterJson<OpenRouterAskResponse>(turn1.res, {
    surface: "ask",
    uiLocale: params.uiLocale,
  });
  scheduleAiUsageEvent({
    surface: "ask",
    source: params.source,
    model: data1.model ?? turn1.model,
    usage: data1.usage,
  });

  const msg1 = data1.choices?.[0]?.message;
  const toolCalls = (msg1?.tool_calls ?? []).slice(0, 3);

  if (toolCalls.length === 0) {
    const directContent = asTrimmedString(msg1?.content);
    if (directContent) return directContent;
    const recovered = await retryPlainWithContext(undefined, turn1.model);
    if (recovered) return recovered;
    throw new AiUpstreamError(
      formatOpenRouterErrorMessage({
        surface: "ask",
        isCreditsError: false,
        uiLocale: params.uiLocale,
      })
    );
  }

  // Execute tool call(s) locally in 0ms and send Turn 2 with tool_choice: "none"
  const toolMessages: Array<Record<string, unknown>> = toolCalls.map((tc) => ({
    role: "tool",
    tool_call_id: tc.id,
    content:
      tc.function?.name === "lookup_curriculum_syllabus"
        ? executeSyllabusToolCall(tc.function.arguments, params.defaultLanguage)
        : "Unknown tool.",
  }));

  const turn2Messages: Array<Record<string, unknown>> = [
    ...baseMessages,
    {
      role: "assistant",
      content: msg1?.content ?? null,
      tool_calls: toolCalls,
      ...(msg1?.reasoning_details !== undefined
        ? { reasoning_details: msg1.reasoning_details }
        : {}),
      ...(msg1?.reasoning !== undefined ? { reasoning: msg1.reasoning } : {}),
    },
    ...toolMessages,
  ];

  try {
    const turn2 = await sendRequest(turn2Messages, {
      toolMode: "none",
      jsonFormat: Boolean(params.expectJsonFinal),
      preferredModel: turn1.model,
    });
    const data2 = await readOpenRouterJson<OpenRouterAskResponse>(turn2.res, {
      surface: "ask",
      uiLocale: params.uiLocale,
    });
    scheduleAiUsageEvent({
      surface: "ask",
      source: params.source,
      model: data2.model ?? turn2.model,
      usage: data2.usage,
    });

    const turn2Content = asTrimmedString(data2.choices?.[0]?.message?.content);
    if (turn2Content) return turn2Content;
  } catch (err) {
    if (err instanceof AiUpstreamError && (err.isCreditsError || err.status === 401)) {
      throw err;
    }
    // Some providers (e.g., Gemini 3.x strict thought-signature checks) reject Turn 2 role:"tool"
    // replies with HTTP 400. Recover cleanly below by folding the syllabus output into plain context.
  }

  // Some providers reject or return empty content after role:"tool" turns.
  // Retry once with the syllabus tool output folded directly into the system prompt.
  const inlinedToolContext = toolMessages
    .map((m) => (typeof m.content === "string" ? m.content : ""))
    .filter(Boolean)
    .join("\n\n");
  const recovered = await retryPlainWithContext(
    inlinedToolContext
      ? `Curriculum syllabus lookup result (use this to answer the learner directly):\n${inlinedToolContext}`
      : undefined,
    turn1.model
  );
  if (recovered) return recovered;

  throw new AiUpstreamError(
    formatOpenRouterErrorMessage({
      surface: "ask",
      isCreditsError: false,
      uiLocale: params.uiLocale,
    })
  );
}

function buildAskNookSystemPrompt(params: {
  language: Language | "ALL";
  boundary: string;
  cardContext: string;
  weakSpots: string[];
  uiLocale?: UiLocale;
  isVoice?: boolean;
}): string {
  const isPt = params.uiLocale === "pt";
  const langRule =
    params.language === "ALL"
      ? isPt
        ? "Write your explanations in natural Brazilian Portuguese (PT-BR), keeping Japanese/French examples in the target language."
        : "Write your explanations in clear, concise English, keeping Japanese/French examples in the target language."
      : feedbackLanguageRule(params.uiLocale, params.language);

  const contextHeader = `Language focus: ${params.language}\nUnlocked curriculum: ${params.boundary}\nCurrent page / card context: ${params.cardContext}\nWeak Spots: ${params.weakSpots.join(", ") || "none"}`;

  const voiceRule = params.isVoice
    ? ' The learner asked by voice and may mix English or Portuguese with Japanese or French words: transcribe faithfully in `transcript` and write your reply in `answer`. Return strict JSON: {"transcript": string, "answer": string}.'
    : "";

  const jpFuriganaLine =
    params.language !== "FR"
      ? "- Japanese furigana: whenever you write Japanese kanji, annotate every kanji word with inline bracket furigana like 電車[でんしゃ], 乗[の]り遅[おく]れてしまいました, or 濡[ぬ]れて so every kanji always has furigana."
      : "";

  return [
    `You are nook, a calm, sharp Japanese and French tutor inside a compact mobile drawer of a language study app. ${langRule} ${CLEAN_TYPOGRAPHY_RULE}`,
    "How to teach:",
    "- Diagnose first: read between the lines of the learner's question (including the exact card prompt and any wording that may have tripped them up) and answer their specific confusion directly in the first sentence.",
    "- Explain the why, not just the rule: show the simple mechanism in plain language (for example, why a verb shifts the way it does) and anchor it with a clear parallel to English or Portuguese when helpful, plus 1-2 short examples.",
    "- Keep jargon light: avoid academic grammar labels unless the learner asks for them. Whenever a grammar term comes up, immediately clarify whether it is a new form to memorize or just a nickname for a form they already know.",
    "- On follow-up questions: never repeat an earlier rule or table verbatim. Zoom in on the exact piece that still feels fuzzy and clarify it from a fresh angle.",
    "- Keep replies scannable for a small screen: brief for greetings or quick checks, concise and structured for grammar questions unless the learner asks to go deeper. Use **bold** or *italics* separately, never nested inside each other (never write `*text **bold***`). Never use markdown tables, horizontal rules, or blockquotes, use short bullet lists instead.",
    jpFuriganaLine,
    `- Curriculum accuracy: stay aligned with the learner's unlocked level (${params.boundary}) unless they ask beyond it, and only reference the current page or Weak Spots when helpful. Whenever you want to cite a Minna no Nihongo or Défi lesson number or answer whether the learner has studied a topic, call \`lookup_curriculum_syllabus\` first, cite only lessons returned by it, and clearly distinguish between forms they already learned and new uses (or say plainly if there is no separate lesson for it).${voiceRule}`,
    contextHeader,
  ]
    .filter(Boolean)
    .join("\n");
}

export async function askNookTutor(params: {
  language: Language | "ALL";
  cardContext: string;
  question: string;
  history?: Array<{ role: "user" | "assistant"; text: string }>;
  weakSpots: string[];
  defaultHint?: string;
  unlockedBoundary?: string;
  source?: string;
  uiLocale?: UiLocale;
}): Promise<string> {
  const isPt = params.uiLocale === "pt";
  const boundary =
    params.unlockedBoundary?.trim() ||
    (params.language === "JP"
      ? "the learner's unlocked Minna no Nihongo and Basic Kanji Book lessons"
      : params.language === "FR"
        ? "the learner's unlocked Défi lessons"
        : "the learner's unlocked Minna no Nihongo, Basic Kanji Book, and Défi lessons");

  const history = (params.history ?? []).slice(-16);

  if (isOpenRouterConfigured()) {
    try {
      const userPrompt =
        history.length > 0
          ? params.question.trim() || (isPt ? "Pode continuar explicando?" : "Could you elaborate?")
          : params.question.trim() || (isPt ? "Explique este ponto brevemente." : "Explain this briefly.");

      return stripStrayIntrawordAsterisks(
        await callOpenRouterAskWithTools({
          model: getAskModel(),
          defaultLanguage: params.language,
          source: params.source,
          uiLocale: params.uiLocale,
          system: buildAskNookSystemPrompt({
            language: params.language,
            boundary,
            cardContext: params.cardContext,
            weakSpots: params.weakSpots,
            uiLocale: params.uiLocale,
          }),
          history,
          userContent: userPrompt,
        })
      );
    } catch (err) {
      if (err instanceof AiUpstreamError) throw err;
      // Fallback below
    }
  }

  if (params.defaultHint && !params.question.trim()) {
    return params.defaultHint;
  }
  const weakNote =
    params.weakSpots.length > 0
      ? isPt
        ? ` Fique de olho também no seu ponto de atenção atual (${params.weakSpots[0]}).`
        : ` Also keep an eye on your current Weak Spot (${params.weakSpots[0]}).`
      : "";
  return `${
    params.defaultHint ??
    (isPt
      ? "Foque no padrão principal mostrado neste cartão."
      : "Focus on the core pattern shown on this card.")
  }${
    params.question.trim()
      ? isPt
        ? ` Sobre "${params.question.trim()}": use estruturas dentro das lições que você já liberou.`
        : ` Regarding "${params.question.trim()}": keep the register aligned with your unlocked lessons.`
      : ""
  }${weakNote}`;
}

export async function askNookTutorWithAudio(params: {
  language: Language | "ALL";
  cardContext: string;
  audioBase64Wav: string;
  history?: Array<{ role: "user" | "assistant"; text: string }>;
  weakSpots: string[];
  unlockedBoundary?: string;
  source?: string;
  uiLocale?: UiLocale;
}): Promise<{ transcript: string; answer: string }> {
  const isPt = params.uiLocale === "pt";
  if (!isOpenRouterConfigured()) {
    throw new AiUpstreamError(
      isPt
        ? "As perguntas por voz precisam da IA configurada no servidor."
        : "Voice questions require AI to be configured on this server."
    );
  }

  const boundary =
    params.unlockedBoundary?.trim() ||
    (params.language === "JP"
      ? "the learner's unlocked Minna no Nihongo and Basic Kanji Book lessons"
      : params.language === "FR"
        ? "the learner's unlocked Défi lessons"
        : "the learner's unlocked Minna no Nihongo, Basic Kanji Book, and Défi lessons");

  const history = (params.history ?? []).slice(-16);

  const raw = await callOpenRouterAskWithTools({
    model: getAskModel(),
    defaultLanguage: params.language,
    expectJsonFinal: true,
    source: params.source,
    uiLocale: params.uiLocale,
    history,
    system: buildAskNookSystemPrompt({
      language: params.language,
      boundary,
      cardContext: params.cardContext,
      weakSpots: params.weakSpots,
      uiLocale: params.uiLocale,
      isVoice: true,
    }),
    userContent: [
      {
        type: "text",
        text: isPt
          ? "Transcreva fielmente a pergunta falada no áudio anexado (incluindo palavras em japonês ou francês) e responda de forma clara e objetiva em JSON."
          : "Accurately transcribe the spoken question in the attached audio (including any Japanese or French words) and answer it clearly and concisely in JSON.",
      },
      {
        type: "input_audio",
        input_audio: {
          data: params.audioBase64Wav,
          format: "wav",
        },
      },
    ],
  });

  const parsed = parseAiJsonOrThrow<{ transcript?: unknown; answer?: unknown }>(raw, {
    surface: "ask",
    uiLocale: params.uiLocale,
  });
  const answer = stripStrayIntrawordAsterisks(asTrimmedString(parsed.answer));
  if (!answer) {
    throw new AiUpstreamError(
      formatOpenRouterErrorMessage({
        surface: "ask",
        isCreditsError: false,
        uiLocale: params.uiLocale,
      })
    );
  }
  const transcript =
    asTrimmedString(parsed.transcript) || (isPt ? "Pergunta por voz" : "Voice question");
  return { transcript, answer };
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
  uiLocale?: UiLocale;
}): Promise<EssayGradingResult> {
  const isPt = params.uiLocale === "pt";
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
      const aspectSchema =
        params.language === "FR"
          ? `{"grammar": number (0-100), "naturalness": number (0-100), "agreement": number (0-100), "spelling": number (0-100), "accents": number (0-100)}`
          : `{"grammar": number (0-100), "naturalness": number (0-100), "kanji": number (0-100)}`;
      const categoryUnion =
        params.language === "FR"
          ? `"accent" | "spelling" | "agreement" | "grammar" | "naturalness"`
          : `"spelling" | "kanji" | "grammar" | "naturalness"`;
      const jpKanjiInstruction =
        params.language === "JP"
          ? " For Japanese essays: (a) SCRIPT-MATCHING RULE: In every `corrections[].suggestion`, match the learner's own script for every word already present in `original` — if the learner wrote a word in kanji, keep it in kanji (with bracket furigana); if the learner wrote a word in hiragana, keep it in hiragana (NEVER convert the learner's hiragana into kanji inside a grammar, spelling, or naturalness correction; only switch hiragana to kanji when `category` is explicitly \"kanji\"). For brand-new words introduced by a suggestion that were not in `original`, write them in hiragana if `essayText` contains no kanji, otherwise ONLY use kanji if every kanji in that word appears in `studiedBkbKanji` (or `essayText`), and write any word containing unstudied kanji in hiragana (or katakana for loanwords). (b) ONLY include an entry in `kanaForLearnedKanji` when the learner wrote a standalone content word in hiragana that is normally written in kanji AND every kanji in that word appears in `studiedBkbKanji`. NEVER flag hiragana substrings inside unrelated words (e.g. かわ in かわいい, きた in できました, にし in にしました, きく in おおきく, かく in ちかく) and NEVER flag grammatical/auxiliary verbs naturally written in hiragana (e.g. 〜てみる, 〜ていく, 〜やすい, 〜てしまう, 〜てくる, 〜こと, 〜とき). If `studiedBkbKanji` is empty, return an empty array []. (c) KANJI SCORE RUBRIC: Score `aspectScores.kanji` strictly on kanji accuracy within `studiedBkbKanji` and kanji the learner actually wrote. NEVER deduct points for writing unstudied kanji (outside `studiedBkbKanji`) in hiragana! If the learner used kanji accurately with no kanji errors and `kanaForLearnedKanji` is empty, `aspectScores.kanji` MUST be 95-100. (d) For Japanese kana or spelling fixes (long vowels, small っ/ゃ/ゅ/ょ, or typos), compare the learner's exact kana against the corrected kana character-by-character before writing `note` so you name the exact kana that was added, removed, or changed (e.g. if the learner wrote りょうこう for りょこう, say \"りょこう has no う after りょ\" rather than guessing \"short こ\"). Keep `note` concise and do not repeat `wrong → right` pairs since the inline diff already shows both. (e) FURIGANA RULE: Annotate every kanji word in `naturalnessSummary`, `corrections[].suggestion`, `corrections[].note`, and `patternsUsed` with inline bracket furigana like 電車[でんしゃ] or 乗[の]り遅[おく]れました so every kanji always has furigana (NEVER add bracket furigana to `corrections[].original`, which must stay an exact verbatim substring of `essayText`)."
          : "";
      const raw = await callOpenRouter({
        model: getEssayModel(),
        jsonMode: true,
        timeoutMs: 95_000,
        maxTokens: 12288,
        reasoningEffort: "medium",
        surface: "essay",
        uiLocale: params.uiLocale,
        allowFallback: false,
        system: `You are nook's Weekly Composition grader. ${feedbackLanguageRule(params.uiLocale, params.language)} Return JSON matching: {"accuracyScore": number (0-100 overall grade reflecting all aspects below), "aspectScores": ${aspectSchema}, "naturalnessSummary": string (2-3 calm sentences summarizing overall strengths and key focus areas, written strictly in ${isPt ? "Brazilian Portuguese (PT-BR)" : "English"}), "corrections": [{"original": string, "suggestion": string, "note": string, "category": ${categoryUnion}}], "patternsUsed": string[] (explicit grammar patterns used with lesson tags), "kanjiUsed": string[], "kanaForLearnedKanji": [{"kana": string, "kanji": string, "unitCode": string}]}. RULES FOR corrections: (1) MINIMAL-EDIT PRINCIPLE: Every "original" MUST be an exact, verbatim substring copied from essayText and kept as short as possible — ONLY the changed word, particle, or verb ending (minimal 1-3 word span needed for uniqueness). NEVER strike through a whole sentence or full clause when only localized words or endings changed (for example, in "毎日フランス語を勉強していますから", flag ONLY "いますから" -> "いるので", NOT the entire sentence; in French, never wrap unchanged surrounding words like "beaucoup de ... la rue"). Split separate fixes in the same sentence into separate minimal correction entries instead of crossing out a whole clause. (2) Always set "category" accurately: "accent" (French missing or wrong diacritic only), "spelling" (typo, misspelled word, or wrong kana/long vowel), "agreement" (French gender or singular/plural agreement on articles, nouns, adjectives, or past participles), "kanji" (Japanese wrong kanji or studied kanji written in kana), "grammar" (verb conjugation, tense, mood, particle, preposition, or clause structure error), or "naturalness" (grammatically valid passage that sounds stiff, literal, or unidiomatic and can be phrased more naturally). (3) Always write a concise, helpful "note" for every item (brief and direct for accent, spelling, agreement, and kanji, and explaining the why for grammar and naturalness): use 1 short sentence when there is a single fix, or put each distinct fix on its own newline-separated line (e.g. "- fix 1\n- fix 2") when one span contains 2 or more fixes so the popover can display them as scannable bullets, and verify that every replacement word or structure mentioned in "note" actually appears verbatim in "suggestion" (never recommend a word in "note" that you omitted from "suggestion"). (4) Do NOT stop at a numeric score for naturalness: actively include "naturalness" entries in corrections to highlight specific passages the learner can phrase more naturally within their unlockedBoundary, alongside any accent, spelling, agreement, kanji, or grammar fixes.${jpKanjiInstruction}`,
        user: JSON.stringify({
          language: params.language,
          prompt: params.prompt,
          essayText: params.essayText,
          unlockedBoundary:
            params.unlockedBoundary ||
            (params.language === "JP"
              ? "Minna no Nihongo, Basic Kanji Book"
              : "Défi 2–3"),
          ...(params.language === "JP"
            ? { studiedBkbKanji: Array.from(studiedKanjiSet).join("") }
            : {}),
        }),
      });
      const parsed = parseAiJsonOrThrow<Partial<EssayGradingResult>>(raw, {
        surface: "essay",
        uiLocale: params.uiLocale,
      });
      const rawAspectScores =
        parsed.aspectScores &&
        typeof parsed.aspectScores === "object" &&
        !Array.isArray(parsed.aspectScores)
          ? (parsed.aspectScores as unknown as Record<string, unknown>)
          : null;
      const recognizedAspectKeys =
        params.language === "JP"
          ? ["grammar", "naturalness", "kanji"]
          : ["grammar", "naturalness", "agreement", "spelling", "accents", "accent"];
      const hasValidAspectScores =
        rawAspectScores !== null &&
        recognizedAspectKeys.some(
          (k) => Object.hasOwn(rawAspectScores, k) && parseFiniteScore(rawAspectScores[k]) !== null
        );
      const hasValidEssayRoot =
        parseFiniteScore(parsed.accuracyScore) !== null ||
        hasValidAspectScores ||
        (typeof parsed.naturalnessSummary === "string" && parsed.naturalnessSummary.trim().length > 0);
      if (!hasValidEssayRoot) {
        throw new Error("Invalid JSON response from AI model.");
      }

      const rawKanaFlags = Array.isArray(parsed.kanaForLearnedKanji)
        ? (parsed.kanaForLearnedKanji as unknown[])
        : [];
      const sanitizedKanaFlags: Array<{ kana: string; kanji: string; unitCode: string }> = [];
      for (const f of rawKanaFlags) {
        if (!f || typeof f !== "object") continue;
        const obj = f as { kana?: unknown; kanji?: unknown; unitCode?: unknown };
        const kana = typeof obj.kana === "string" ? obj.kana.trim() : "";
        const kanji = typeof obj.kanji === "string" ? obj.kanji.trim() : "";
        if (!kana || !kanji) continue;
        sanitizedKanaFlags.push({
          kana,
          kanji,
          unitCode: typeof obj.unitCode === "string" && obj.unitCode.trim() ? obj.unitCode.trim() : "",
        });
      }
      const filteredKanaFlags =
        params.language === "JP"
          ? studiedKanjiProvided
            ? filterKanaFlagsToStudiedKanji({
                flags: sanitizedKanaFlags,
                essayText: params.essayText,
                studiedKanji: studiedKanjiSet,
                unitCodeMap: mergedUnitCodeMap,
              })
            : sanitizedKanaFlags.map((f) => ({
                kana: f.kana,
                kanji: f.kanji,
                unitCode: f.unitCode || "BKB",
              }))
          : [];

      const sanitizedCorrections = sanitizeEssayCorrections(parsed.corrections);
      const rawOverall = parseFiniteScore(parsed.accuracyScore);
      const fallbackOverall =
        rawOverall !== null ? Math.max(0, Math.min(100, Math.round(rawOverall))) : 90;
      const aspectScores = sanitizeEssayAspectScores(
        parsed.aspectScores,
        params.language,
        fallbackOverall
      );

      // Never penalize a JP learner's kanji score for unstudied kanji written in hiragana:
      // if they used kanji with zero kanji corrections and zero missed studied kanji, award 100.
      const hasKanjiCorrection = sanitizedCorrections.some((c) => c.category === "kanji");
      if (
        params.language === "JP" &&
        studiedKanjiProvided &&
        deterministicKanji.length > 0 &&
        filteredKanaFlags.length === 0 &&
        !hasKanjiCorrection
      ) {
        aspectScores.kanji = 100;
      }

      const safePatternsUsed = Array.isArray(parsed.patternsUsed)
        ? parsed.patternsUsed.filter((p): p is string => typeof p === "string" && p.trim().length > 0)
        : [];

      let naturalnessSummary =
        typeof parsed.naturalnessSummary === "string" && parsed.naturalnessSummary.trim()
          ? parsed.naturalnessSummary.trim()
          : isPt
            ? "Texto claro e natural."
            : "Clear, natural writing.";

      // Guard against fallback models drifting into Japanese prose for naturalnessSummary
      if (params.language === "JP" && isJapaneseProseDrift(naturalnessSummary)) {
        const requiredFeedbackLanguage = isPt ? "Brazilian Portuguese (PT-BR)" : "English";
        const rewriteModels = [getFlashModel(), getFastModel()].filter(
          (model, idx, arr) => arr.indexOf(model) === idx
        );
        for (const rewriteModel of rewriteModels) {
          try {
            const translatedRaw = await callOpenRouter({
              model: rewriteModel,
              timeoutMs: 15_000,
              maxTokens: 1024,
              jsonMode: true,
              surface: "essay",
              uiLocale: params.uiLocale,
              system: `Rewrite the given Japanese composition summary into 2-3 calm, encouraging sentences strictly in ${requiredFeedbackLanguage}. Keep short quoted Japanese words or grammar patterns in Japanese script with inline bracket furigana (e.g. 電車[でんしゃ]), and write all surrounding commentary strictly in ${requiredFeedbackLanguage}. ${CLEAN_TYPOGRAPHY_RULE} Return strict JSON: {"naturalnessSummary": string}.`,
              user: JSON.stringify({ naturalnessSummary }),
            });
            const translated = parseAiJsonOrThrow<{ naturalnessSummary?: unknown }>(
              translatedRaw,
              { surface: "essay", uiLocale: params.uiLocale }
            );
            const rewritten = asTrimmedString(translated.naturalnessSummary);
            if (rewritten && !isJapaneseProseDrift(rewritten)) {
              naturalnessSummary = rewritten;
              break;
            }
          } catch {
            // Try next fallback model
          }
        }
      }

      return {
        accuracyScore: computeWeightedEssayScore(aspectScores, params.language),
        aspectScores,
        naturalnessSummary,
        corrections: sanitizedCorrections,
        patternsUsed: safePatternsUsed,
        kanjiUsed: params.language === "JP" ? deterministicKanji : [],
        kanaForLearnedKanji: filteredKanaFlags,
      };
    } catch (err) {
      if (err instanceof AiUpstreamError) throw err;
      throw new Error(
        isPt
          ? "Não foi possível concluir a correção agora. Seu rascunho está salvo e seu crédito semanal não foi usado."
          : "AI grading could not complete right now. Your draft is saved and your weekly credit was not used."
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
      [/ので/, "〜ので (MNN L39)"],
      [
        /と思っ(?:てい|てる|てた|てます|てませ|てまし|てない|てなか|てて)|とおもっ(?:てい|てる|てた|てます|てませ|てまし|てない|てなか|てて)/,
        "〜と思っています (MNN L31)",
      ],
      [
        /と思いま|とおもいま|と思わ|とおもわ|と思う|とおもう|と思っ(?:た|て(?!い|る|た|ます|ませ|まし|ない|なか|て))|とおもっ(?:た|て(?!い|る|た|ます|ませ|まし|ない|なか|て))/,
        "〜と思います (MNN L21)",
      ],
    ];
    for (const [re, label] of jpChecks) {
      if (re.test(params.essayText)) patterns.push(label);
    }
    if (patterns.length === 0) {
      patterns.push(isPt ? "Registro polido ます/です" : "Polite ます/です register");
    }

    return {
      accuracyScore: 92,
      aspectScores: { grammar: 92, naturalness: 92, kanji: 90 },
      naturalnessSummary: isPt
        ? "Registro polido natural e boa fluidez (modo local de contingência: confira seus créditos no OpenRouter para a correção completa linha por linha)."
        : "Natural polite register and clear flow (local fallback mode: verify OpenRouter credits for full line-by-line LLM grading).",
      corrections: [],
      patternsUsed: patterns,
      kanjiUsed: deterministicKanji,
      kanaForLearnedKanji: deterministicKanaFlags,
    };
  }

  const essayNfc = params.essayText.normalize("NFC");
  const frPatterns: string[] = [];
  const frChecks: Array<[RegExp, string]> = [
    [/\b(?:bien\s+qu(?:e\b|['’])|quoiqu(?:e\b|['’]))/i, "bien que / quoique + subjonctif (Défi 3 U5)"],
    [/malgr[ée]/i, "malgré + nom (Défi 3 U5)"],
    [
      /(?:surprend|surprennent|[ée]tonn(?:e|ent)|scandaleu(?:x|se))\s+qu(?:e\b|['’])/i,
      "surprise + subjonctif (Défi 3 U5)",
    ],
    [
      /(?<!\p{L})(?:aie|aies|ait|sois|soit|ayons|soyons|ayez|soyez|aient|soient)\s+(?:(?:pas|plus|jamais|rien|d[eé]j[aà]|encore|toujours|bien|mal|trop|tout|presque|beaucoup|enfin|vraiment|m[eê]me|mieux|peu|assez|vite|aussi)\s+){0,2}(?!\p{L}+[qg]ues?(?!\p{L}))(?!(?:vrai|aussi|ici|oui|qui|quoi|lui|moi|toi|soi|nous|vous|tous|sous|parmi|depuis|plus|vite|parfait|pr[eé]cis|peu|beau|nouveau|lieu|feu|jeu|dieu|merci|ami|demi|midi|minuit|joli|poli|petit|gratuit|nuit|bruit|fruit|tort|envie|droit|fort|ainsi|jamais|parfois|piti[eé]|vert|bleu|gris|fou|mou|lundi|mardi|mercredi|jeudi|vendredi|samedi|mai|mauvais|fran[cç]ais|japonais|anglais|portugais|chinois|frais|[eé]pais|celui|ceci|trois|huit|foi|souci|app[eé]tit|cr[eé]dit|d[eé]lai|essai|[eé]troit|favori|flou|t[eê]tu|expert|d[eé]sert|saint)e?s?(?!\p{L}))(?:\p{L}+ée?s?|(?:eu|vu|lu|bu|pu|su|dû|cru)e?s?|due|dus|dues|\p{L}{2,}[iuû]e?s?|\p{L}+(?:is|it|ert|ort|int)e?s?)(?!\p{L})/iu,
      "subjonctif passé (Défi 3 U5)",
    ],
    [
      /(?<!\p{L})(?:aie|aies|ait|ayons|ayez|aient|(?:me|te|se|nous|vous)\s+(?:sois|soit|soyons|soyez|soient))\s+(?:(?:pas|plus|jamais|rien|d[eé]j[aà]|encore|toujours|bien|mal|trop|tout|presque|beaucoup|enfin|vraiment|m[eê]me|mieux|peu|assez|vite|aussi)\s+){0,2}tue?s?(?!\p{L})/iu,
      "subjonctif passé (Défi 3 U5)",
    ],
    [/il faut/i, "il faut + infinitif / subjonctif (Défi 3 U2)"],
    [/\bdont\b/i, "pronom relatif dont (Défi 3 U4)"],
    [
      /\bapr[èe]s\s+(?:(?:(?:m|t|s|l)['’]|(?:me|te|se|le|la|les|lui|leur|nous|vous|y|en)\s+){0,2})(?:avoir|[êe]tre)\b/i,
      "après + infinitif passé (Défi 3 U4)",
    ],
  ];
  for (const [re, label] of frChecks) {
    if (re.test(essayNfc) && !frPatterns.includes(label)) frPatterns.push(label);
  }
  if (frPatterns.length === 0) {
    frPatterns.push(isPt ? "Estrutura de opinião B1" : "B1 opinion structure");
  }

  return {
    accuracyScore: 93,
    aspectScores: { grammar: 93, naturalness: 92, agreement: 93, spelling: 95, accents: 92 },
    naturalnessSummary: isPt
      ? "Boa coesão em nível B1 e formulação natural (modo local de contingência: confira seus créditos no OpenRouter para a correção completa linha por linha)."
      : "Clean B1 cohesion and natural phrasing (local fallback mode: verify OpenRouter credits for full line-by-line LLM grading).",
    corrections: [],
    patternsUsed: frPatterns,
    kanjiUsed: [],
    kanaForLearnedKanji: [],
  };
}

/**
 * Extract structured StudyItems from newly added Google Docs blocks
 * (outputting PT-BR or English learner-facing glosses/explanations based on
 * uiLocale and verifying canonical Japanese readings).
 */
export async function extractDocItemsFromBlocks(params: {
  language: Language;
  docKind: "fr_teacher" | "jp_teacher" | "jp_personal" | "fr_personal";
  defaultUnitId: string;
  blocks: Array<{ hash: string; sectionLabel?: string; text: string }>;
  existingTextbookThemes?: string[];
  existingNoteCards?: string[];
  uiLocale?: UiLocale;
}): Promise<StudyItem[]> {
  if (params.blocks.length === 0 || !isOpenRouterConfigured()) {
    return [];
  }

  const isPt = params.uiLocale === "pt";
  const outputLang = isPt ? "Brazilian Portuguese (PT-BR)" : "English";

  const combined = params.blocks
    .map((b) => `[block:${b.hash}${b.sectionLabel ? ` date:${b.sectionLabel}` : ""}]\n${b.text.slice(0, 900)}`)
    .join("\n\n---\n\n");

  const raw = await callOpenRouter({
    model: getEssayModel(),
    jsonMode: true,
    timeoutMs: 35_000,
    surface: "docs_sync",
    uiLocale: params.uiLocale,
    system: [
      "You extract concise, high-signal language flashcards from raw class notes.",
      "Notes may contain Portuguese (PT-BR), Japanese, French, or live-typed teacher typos (e.g. 水道 しゅどう -> すいどう).",
      isPt
        ? "ALWAYS output natural, grammatical Brazilian Portuguese (PT-BR) for ALL learner-facing glosses, meanings, example translations (stored in the `exampleEnglish` JSON field), cues, nuance prompts, explanations, and `askHint` notes — NEVER translate Portuguese notes into English — while keeping target-language Japanese/French source text intact and verifying canonical Japanese readings."
        : "ALWAYS output natural, grammatical English meanings/explanations and verify canonical Japanese readings.",
      "Choose the right `exerciseType` for each item (skip anything too vague or fragmented rather than inventing a forced card):",
      "- Use `\"vocab\"` ONLY for standalone words or short fixed idioms (never for bare grammar particles like `より`, `から`, `しか`, or grammar formulas like `〜と伝えていただけませんか` or `bien que + subjonctif`).",
      `- Use \`"cloze"\` for grammar patterns or verb conjugations drilled inside a REAL, complete, natural target-language sentence with ONE concrete word or conjugated form blanked out (\`cue\`, \`before\`, \`baseVerb\`, \`after\`, \`acceptedAnswers\`, \`answerDisplay\`, \`explanation\`, \`askHint\`). NEVER put formula notation (\`Vて\`, \`Vます\`, \`N\`, \`Adj\`, \`Sub\`, \`+\`, \`〜\`) in \`before\`/\`after\` or \`acceptedAnswers\`. NEVER duplicate any part of \`answerDisplay\` at the end of \`before\` or start of \`after\`, so joining \`before + answerDisplay + after\` MUST read as one clean, natural sentence with zero repeated words or syllables. \`cue\` MUST be a short natural ${outputLang} meaning or grammar hint (NEVER repeat the target sentence with \`[blank]\` or \`___\`, NEVER spoil the exact answer, NEVER repeat trigger phrases already visible in \`before\` like \`after douter que\`, and NEVER spell out the meaning of \`baseVerb\` like \`of a verb meaning 'to go'\`). Keep \`explanation\` to 1 concise ${outputLang} sentence focused strictly on how to form the blanked-out answer (do NOT add unrelated side notes about other parts of the sentence, such as \`ています\` at the end when the blank tests a different form). For FR verb conjugation clozes, ALWAYS name the exact canonical French tense/mood in \`cue\`, explicitly differentiating present vs past (\`subjonctif présent\`, \`subjonctif passé\`, \`conditionnel présent\`, \`conditionnel passé\`, \`passé composé\`, \`imparfait\`, \`plus-que-parfait\`, \`futur simple\`, \`futur antérieur\`, \`impératif\`, \`gérondif\`, \`participe présent\`, \`participe présent composé\`, \`infinitif passé\`), e.g. ${isPt ? "`Conjugue aller no subjonctif présent`" : "`Conjugate aller in the subjonctif présent`"} (NEVER vague bare \`subjunctive\` or \`conditional\`). For JP, \`before\`, \`after\`, and \`acceptedAnswers\` MUST use Japanese script, and whenever a JP \`acceptedAnswers\` entry contains kanji, ALWAYS include BOTH the kanji form AND its pure hiragana reading in \`acceptedAnswers\` (e.g. \`["暇な", "ひまな"]\`), and any Japanese referenced in \`cue\` or \`explanation\` MUST also use Japanese kana/kanji (NEVER romaji like \`ga dekimasu\` or \`koto ga dekimasu\`). Leave \`baseVerb\` empty (\`""\`) for JP clozes whenever showing it would spoil the verb or grammar choice (giving/receiving verbs like \`くれる\`/\`あげる\`/\`もらう\`/\`くださる\`/\`いただく\`, \`見える\`/\`聞こえる\`/\`できる\`, auxiliary \`〜てしまう\`/\`〜ておく\`/\`〜てみる\`/\`〜てある\` when \`て\`/\`で\` is already in \`before\`), AND whenever the blank is a particle or noun whose verb is already visible in \`before\`/\`after\` (NEVER set \`baseVerb\` to \`散歩する\` when the blank is just \`を\`). For FR compound tenses (passé composé, plus-que-parfait, conditionnel passé), blank out the ENTIRE conjugated verb (reflexive pronoun + auxiliary + past participle, e.g. \`s'était vendu\`), NEVER leave the past participle in \`after\`. For FR verb clozes, ALWAYS keep the subject pronoun (\`je\`, \`j'\`, \`tu\`, \`il\`, \`elle\`, \`on\`, \`nous\`, \`vous\`, \`ils\`, \`elles\`), adverbial pronouns \`y\`/\`en\`, object pronouns, and negation (\`ne\`/\`n'\`, \`pas\`) visible in \`before\`/\`after\`, blanking ONLY the verb form itself (for example, for \`s'échapper\`, \`before\` ends with \`nous \` and \`answerDisplay\` is \`nous sommes échappés\`, NEVER \`nous nous sommes échappés\`, for \`acheter\`, \`before\` ends with \`j'\` and \`answerDisplay\` is \`achèterais\`, and for \`il y a\`, \`before\` ends with \`s'il y \` and \`answerDisplay\` is \`aurait\`, NEVER \`y aurait\`), except the reflexive pronoun of a compound tense as above.`,
      `- Use \`"nuance"\` ONLY when the notes contain a real usage/register contrast (\`prompt\` in ${outputLang}, \`options\`: 2-3 objects of \`{text, correct, explanation}\` with \`explanation\` in ${outputLang} and exactly 1 \`correct: true\`, \`askHint\` in ${outputLang}). Every option's \`text\` MUST be a real sentence or expression in the target language (Japanese kana/kanji for JP, NEVER romaji and NEVER grammar trivia, or French for FR).`,
      `- Use \`"produce"\` when the notes introduce a practical expression, grammar pattern, or useful vocabulary word worth actively recalling in a full sentence (\`cue\`: a natural ${outputLang} sentence for the learner to express, \`patternHint\`: concise target-language grammar pattern hint or empty string, \`placeholder\`: short target-language starter hint, \`sampleAnswer\`: natural target-language sentence that weaves in vocabulary/kanji from the same note block, \`requiredKeywords\`: array of 1-3 short target-language stems/words, \`explanation\`: concise ${outputLang} note, \`askHint\` in ${outputLang}). For JP, \`sampleAnswer\`, \`patternHint\`, and \`requiredKeywords\` MUST use Japanese script (kanji + kana, NEVER romaji).`,
      "Avoid excessive repetition and textbook overlap: check `existingTextbookThemes` and `existingNoteCards` when provided. Skip basic textbook grammar or vocab already well-covered in `existingTextbookThemes` unless the teacher's notes add a distinct real-world nuance, idiom, or tricky edge case. Never duplicate words, prompts, or grammar points already in `existingNoteCards`, and within this batch create at most 1-2 distinct cards per grammar point or theme (pick the highest-signal example rather than multiple near-identical drills).",
      `Return JSON: {"items": [ ... ]} where each item has \`blockHash\` and \`exerciseType\` (\`"vocab" | "cloze" | "nuance" | "produce"\`) plus that type's fields. For \`"vocab"\`: \`word\`, \`reading\`, \`meaning\` (in ${outputLang}), \`exampleSentence\` (in target language), \`exampleEnglish\` (translation of \`exampleSentence\` in ${outputLang}), \`askHint\` (in ${outputLang}).`,
      "Limit to at most 8 highest-value items. Skip headers, names, and homework meta-text.",
      CLEAN_TYPOGRAPHY_RULE,
    ].join(" "),
    user: JSON.stringify({
      language: params.language,
      docKind: params.docKind,
      ...(params.existingTextbookThemes?.length
        ? { existingTextbookThemes: params.existingTextbookThemes }
        : {}),
      ...(params.existingNoteCards?.length
        ? { existingNoteCards: params.existingNoteCards }
        : {}),
      content: combined,
    }),
  });

  const parsed = parseAiJsonOrThrow<{
    items?: Array<Record<string, unknown>>;
  }>(raw, { surface: "docs_sync", uiLocale: params.uiLocale });

  if (!Array.isArray(parsed.items)) {
    throw new AiUpstreamError(
      formatOpenRouterErrorMessage({
        surface: "docs_sync",
        isCreditsError: false,
        uiLocale: params.uiLocale,
      })
    );
  }
  const items: StudyItem[] = [];
  const rawItems = parsed.items;
  for (const [idx, entry] of rawItems.entries()) {
    if (!entry || typeof entry !== "object") continue;
    const hash =
      typeof entry.blockHash === "string" && entry.blockHash.trim()
        ? entry.blockHash.trim()
        : params.blocks[0].hash;
    const askHint = typeof entry.askHint === "string" ? entry.askHint.trim() : "";
    const kind =
      entry.exerciseType === "cloze" ||
      entry.exerciseType === "nuance" ||
      entry.exerciseType === "produce"
        ? entry.exerciseType
        : "vocab";

    if (kind === "produce") {
      const cue = typeof entry.cue === "string" ? entry.cue.trim() : "";
      const sampleAnswer =
        typeof entry.sampleAnswer === "string" ? entry.sampleAnswer.trim() : "";
      const patternHint =
        typeof entry.patternHint === "string" ? entry.patternHint.trim() : "";
      const placeholder =
        typeof entry.placeholder === "string" && entry.placeholder.trim()
          ? entry.placeholder.trim()
          : params.language === "JP"
            ? "日本語で書いてみましょう…"
            : "Écrivez votre phrase en français…";
      const explanation =
        typeof entry.explanation === "string" ? entry.explanation.trim() : "";
      const requiredKeywords = Array.isArray(entry.requiredKeywords)
        ? entry.requiredKeywords
            .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
            .map((v) => v.trim())
            .slice(0, 4)
        : [];
      if (!cue || !sampleAnswer) {
        continue;
      }
      items.push({
        id: `doc-${params.docKind}-${hash}-${idx}`,
        unitId: params.defaultUnitId,
        language: params.language,
        exerciseType: "produce",
        isQuickEligible: false,
        sourceRef: `Google Docs (${params.docKind})`,
        payload: {
          cue,
          patternHint,
          placeholder,
          sampleAnswer,
          requiredKeywords,
          explanation: explanation || cue,
          ...(askHint ? { askHint } : {}),
        },
      });
      continue;
    }

    if (kind === "cloze") {
      const cue = typeof entry.cue === "string" ? entry.cue.trim() : "";
      const before = typeof entry.before === "string" ? entry.before : "";
      const after = typeof entry.after === "string" ? entry.after : "";
      const baseVerb = typeof entry.baseVerb === "string" ? entry.baseVerb.trim() : "";
      const answerDisplay =
        typeof entry.answerDisplay === "string" ? entry.answerDisplay.trim() : "";
      const explanation =
        typeof entry.explanation === "string" ? entry.explanation.trim() : "";
      const acceptedAnswers = Array.isArray(entry.acceptedAnswers)
        ? entry.acceptedAnswers
            .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
            .map((v) => v.trim())
        : [];
      if (
        !cue ||
        (!before.trim() && !after.trim()) ||
        !answerDisplay ||
        acceptedAnswers.length === 0
      ) {
        continue;
      }
      items.push(
        normalizeClozeStudyItem({
          id: `doc-${params.docKind}-${hash}-${idx}`,
          unitId: params.defaultUnitId,
          language: params.language,
          exerciseType: "cloze",
          isQuickEligible: true,
          sourceRef: `Google Docs (${params.docKind})`,
          payload: {
            cue,
            before,
            baseVerb,
            after,
            acceptedAnswers,
            answerDisplay,
            explanation: explanation || cue,
            ...(askHint ? { askHint } : {}),
          },
        })
      );
      continue;
    }

    if (kind === "nuance") {
      const prompt = typeof entry.prompt === "string" ? entry.prompt.trim() : "";
      const rawOptions = Array.isArray(entry.options) ? entry.options : [];
      const options = rawOptions
        .filter((o): o is Record<string, unknown> => Boolean(o && typeof o === "object"))
        .map((o) => ({
          text: typeof o.text === "string" ? o.text.trim() : "",
          correct: Boolean(o.correct),
          explanation: typeof o.explanation === "string" ? o.explanation.trim() : "",
        }))
        .filter((o) => o.text.length > 0 && o.explanation.length > 0);
      const correctCount = options.filter((o) => o.correct).length;
      if (!prompt || options.length < 2 || correctCount !== 1) {
        continue;
      }
      items.push({
        id: `doc-${params.docKind}-${hash}-${idx}`,
        unitId: params.defaultUnitId,
        language: params.language,
        exerciseType: "nuance",
        isQuickEligible: true,
        sourceRef: `Google Docs (${params.docKind})`,
        payload: {
          prompt,
          options,
          ...(askHint ? { askHint } : {}),
        },
      });
      continue;
    }

    const word = typeof entry.word === "string" ? entry.word.trim() : "";
    const meaning =
      typeof entry.meaning === "string" ? normalizeCardDefinition(entry.meaning) : "";
    if (!word || !meaning || isGrammarPatternVocabWord(word, params.language)) continue;
    const reading = typeof entry.reading === "string" ? entry.reading.trim() : "";
    const exampleSentence =
      typeof entry.exampleSentence === "string" && entry.exampleSentence.trim()
        ? entry.exampleSentence.trim()
        : word;
    const exampleEnglish =
      typeof entry.exampleEnglish === "string" && entry.exampleEnglish.trim()
        ? entry.exampleEnglish.trim()
        : meaning;
    items.push({
      id: `doc-${params.docKind}-${hash}-${idx}`,
      unitId: params.defaultUnitId,
      language: params.language,
      exerciseType: "vocab",
      isQuickEligible: true,
      sourceRef: `Google Docs (${params.docKind})`,
      payload: {
        word,
        reading,
        meaning,
        contextSentence: exampleSentence,
        exampleSentence,
        exampleEnglish,
        ...(askHint ? { askHint } : {}),
      },
    });
  }
  return items;
}

export interface ConversationTurnMessage {
  role: "assistant" | "user";
  text: string;
}

async function callOpenRouterWithAudio(params: {
  model: string;
  system: string;
  history?: ConversationTurnMessage[];
  userText: string;
  audioBase64Wav?: string;
  audioBase64Wavs?: string[];
  jsonMode?: boolean;
  timeoutMs?: number;
  maxTokens?: number;
  reasoningEffort?: "low" | "medium" | "high";
  temperature?: number;
  surface?: AiFeatureSurface;
  uiLocale?: UiLocale;
  allowFallback?: boolean;
}): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new AiUpstreamError(
      params.uiLocale === "pt"
        ? "O serviço de IA não está configurado neste servidor."
        : "AI service is not configured on this server."
    );
  }

  const wavList =
    params.audioBase64Wavs && params.audioBase64Wavs.length > 0
      ? params.audioBase64Wavs
      : params.audioBase64Wav
        ? [params.audioBase64Wav]
        : [];

  const userContent =
    wavList.length > 0
      ? [
          { type: "text", text: params.userText },
          ...wavList.map((data) => ({
            type: "input_audio",
            input_audio: {
              data,
              format: "wav",
            },
          })),
        ]
      : params.userText;

  const priorMessages = (params.history ?? []).map((m) => ({
    role: m.role,
    content: m.text,
  }));

  const sendAttempt = (model: string, allowJsonFormat: boolean, timeoutMs: number) => {
    const useJsonFormat =
      allowJsonFormat && Boolean(params.jsonMode) && !model.startsWith("anthropic/");
    const googleReasoning = isGoogleReasoningModel(model);
    const baseMaxTokens = resolveMaxTokensForSurface(params.surface, params.maxTokens);
    const effectiveMaxTokens = googleReasoning ? Math.max(baseMaxTokens, 2048) : baseMaxTokens;
    return fetch(OPENROUTER_URL, {
      method: "POST",
      headers: buildOpenRouterHeaders(apiKey),
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: params.system },
          ...priorMessages,
          { role: "user", content: userContent },
        ],
        ...(useJsonFormat ? { response_format: { type: "json_object" } } : {}),
        ...(googleReasoning ? { reasoning: { effort: params.reasoningEffort ?? "low" } } : {}),
        max_tokens: effectiveMaxTokens,
        temperature: params.temperature ?? 0.2,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  };

  const candidates =
    params.allowFallback === false
      ? [params.model]
      : [
          params.model,
          ...Array.from(
            new Set([getFlashModel(), SECONDARY_FAST_MODEL, getFastModel(), DEFAULT_FAST_MODEL])
          ).filter((candidate) => candidate !== params.model),
        ];
  const primaryTimeoutMs = params.timeoutMs ?? 35_000;
  const fallbackTimeoutMs = Math.min(primaryTimeoutMs, FALLBACK_AI_TIMEOUT_MS);

  let lastStatus: number | undefined;
  let lastErrorBody = "";
  let lastWasTimeout = false;
  let lastWasCredits = false;

  for (let i = 0; i < candidates.length; i += 1) {
    const activeModel = candidates[i];
    const isPrimary = i === 0;
    const attemptTimeoutMs = isPrimary ? primaryTimeoutMs : fallbackTimeoutMs;

    let res: Response;
    try {
      res = await sendAttempt(activeModel, true, attemptTimeoutMs);
    } catch (err) {
      const isTimeout = isFetchTimeoutError(err);
      lastWasTimeout = isTimeout;
      lastStatus = undefined;
      lastErrorBody = "";
      console.error(
        isPrimary ? "[openrouter] audio network error" : "[openrouter] audio fallback network error",
        {
          surface: params.surface ?? "default",
          model: activeModel,
          isTimeout,
          error: err instanceof Error ? err.message : String(err),
        }
      );
      continue;
    }

    if (!res.ok) {
      let errorBody = await res.text().catch(() => "");
      let creditsIssue = isOpenRouterCreditsError(res.status, errorBody);
      console.error(
        isPrimary ? "[openrouter] audio upstream error" : "[openrouter] audio fallback error",
        {
          surface: params.surface ?? "default",
          model: activeModel,
          status: res.status,
          body: errorBody.slice(0, 300),
        }
      );

      // If the provider rejected response_format with multimodal audio (HTTP 400),
      // retry once without response_format since parseAiJson extracts JSON reliably.
      if (
        !creditsIssue &&
        res.status === 400 &&
        params.jsonMode &&
        !activeModel.startsWith("anthropic/")
      ) {
        try {
          const retryNoFormat = await sendAttempt(activeModel, false, attemptTimeoutMs);
          res = retryNoFormat;
          if (!res.ok) {
            errorBody = await res.text().catch(() => "");
            creditsIssue = isOpenRouterCreditsError(res.status, errorBody);
          } else {
            errorBody = "";
            creditsIssue = false;
          }
        } catch (err) {
          lastWasTimeout = isFetchTimeoutError(err);
          lastStatus = undefined;
          lastErrorBody = "";
          continue;
        }
      }

      if (!res.ok) {
        lastStatus = res.status;
        lastErrorBody = errorBody;
        lastWasTimeout = false;
        lastWasCredits = creditsIssue;
        if (creditsIssue || res.status === 401) {
          break;
        }
        continue;
      }
    }

    let data: {
      model?: string;
      usage?: unknown;
      choices?: Array<{ message?: { content?: string } }>;
      error?: unknown;
    };
    try {
      const parsed: unknown = await res.json();
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Non-object OpenRouter JSON payload");
      }
      data = parsed as typeof data;
    } catch (err) {
      const isTimeout = isFetchTimeoutError(err);
      lastWasTimeout = isTimeout;
      lastStatus = undefined;
      lastErrorBody = "";
      console.error(
        isPrimary
          ? "[openrouter] audio body read error"
          : "[openrouter] audio fallback body read error",
        {
          surface: params.surface ?? "default",
          model: activeModel,
          isTimeout,
          error: err instanceof Error ? err.message : String(err),
        }
      );
      continue;
    }

    const embeddedError = extractEmbeddedOpenRouterError(data as Record<string, unknown>);
    if (embeddedError) {
      const embeddedStatus = embeddedError.status ?? 502;
      const creditsIssue = isOpenRouterCreditsError(embeddedStatus, embeddedError.message);
      lastStatus = embeddedStatus;
      lastErrorBody = embeddedError.message;
      lastWasTimeout = false;
      lastWasCredits = creditsIssue;
      console.error("[openrouter] audio embedded 200 error", {
        surface: params.surface ?? "default",
        model: activeModel,
        status: embeddedStatus,
        body: embeddedError.message.slice(0, 300),
      });
      if (creditsIssue || embeddedStatus === 401) {
        break;
      }
      continue;
    }

    const content = asTrimmedString(data.choices?.[0]?.message?.content);
    if (!content) {
      if (i < candidates.length - 1) {
        lastStatus = 502;
        lastErrorBody = "Empty audio completion content";
        lastWasTimeout = false;
        console.error("[openrouter] empty audio completion, trying fallback", {
          surface: params.surface ?? "default",
          model: activeModel,
        });
        continue;
      }
      if (params.allowFallback === false) {
        lastStatus = 502;
        lastErrorBody = "Empty audio completion content";
        lastWasTimeout = false;
        console.error("[openrouter] empty audio completion (fallback disabled)", {
          surface: params.surface ?? "default",
          model: activeModel,
        });
        break;
      }
    }

    scheduleAiUsageEvent({
      surface: params.surface,
      model: data.model ?? activeModel,
      usage: data.usage,
    });
    return content;
  }

  if (lastWasTimeout && !lastWasCredits && lastStatus !== 401) {
    throw new AiUpstreamError(
      params.uiLocale === "pt"
        ? "A IA demorou demais para responder. Tente novamente em instantes."
        : "AI took too long to respond. Please try again in a moment."
    );
  }

  throw new AiUpstreamError(
    formatOpenRouterErrorMessage({
      surface: params.surface,
      isCreditsError: lastWasCredits,
      uiLocale: params.uiLocale,
      status: lastStatus,
    }),
    {
      status: lastStatus,
      isCreditsError: lastWasCredits,
      upstreamDetail: lastErrorBody ? extractOpenRouterErrorDetail(lastErrorBody) : undefined,
    }
  );
}

/**
 * Run one turn of a DELF/DALF or JLPT-style back-and-forth voice conversation.
 * Stays warm and in character, answers vocabulary/clarification questions directly,
 * and naturally wraps up around turn 8.
 */
export async function runConversationTurn(params: {
  language: Language;
  topic: string;
  targetGrammar?: string;
  storyBeats?: string[];
  category?: "favorites" | "grammar" | "challenge" | "custom";
  unlockedBoundary?: string;
  history: ConversationTurnMessage[];
  userAudioBase64?: string;
  userText?: string;
  turnNumber: number;
  maxTurns: number;
  uiLocale?: UiLocale;
}): Promise<{
  userTranscript: string;
  assistantReply: string;
  pronunciationNote?: string;
  shouldWrapUp: boolean;
}> {
  const isPt = params.uiLocale === "pt";
  const isFinalTurn = params.turnNumber >= params.maxTurns;
  const normalizedTyped =
    params.userText && params.language === "JP"
      ? finalizeJapaneseRomaji(params.userText.trim())
      : (params.userText?.trim() ?? "");

  if (!isOpenRouterConfigured()) {
    throw new AiUpstreamError(
      isPt
        ? "A conversa por voz não está configurada neste servidor."
        : "AI conversation is not configured on this server."
    );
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
        ? `Subtly frame your questions so the learner gets natural openings to use "${params.targetGrammar}", without ever mentioning the grammar rule out loud.`
        : "Keep the tone warm, relaxed, and genuinely curious like a friendly café conversation.";

  const storyGuidance =
    params.storyBeats && params.storyBeats.length > 0
      ? `The learner was shown this story setup before starting: ${params.storyBeats.join(" ")} You ALWAYS speak first as their friend, stepping right into this situation with a warm, concrete opening question so the learner never has to start cold. Gently draw out the story beats across the conversation without reciting them all at once.`
      : "";

  const glossLang = isPt ? "Brazilian Portuguese" : "English";

  const vocabHelpGuidance =
    params.language === "FR"
      ? [
          `CRITICAL: ALWAYS LISTEN TO AND ANSWER LEARNER QUESTIONS FIRST (never ignore them and steamroll ahead):`,
          `1) If the learner asks what a French word or phrase means (e.g. "c'est quoi X ?", "qu'est-ce que ça veut dire X ?", "je ne comprends pas X"), explain it immediately in simple French AND include a short ${glossLang} gloss in parentheses (e.g. « « Prévoir » veut dire organiser quelque chose à l’avance (${isPt ? "planejar / prever" : "to plan ahead"}). »), then gently repeat or re-ask your previous question so they can answer it.`,
          `2) If the learner asks how to say a Portuguese or English word in French (e.g. "raposa en portugais, je ne sais pas comment on dit"), warmly give them the French word right in natural French (e.g. « Ah, « raposa » se dit « un renard » en français ! Tu voulais dire quoi à propos des renards ? »).`,
          `3) If the learner says they didn't understand, rephrase your previous question in simpler French instead of changing the subject.`,
        ].join(" ")
      : [
          `CRITICAL: ALWAYS LISTEN TO AND ANSWER LEARNER QUESTIONS FIRST (never ignore them and steamroll ahead):`,
          `1) If the learner asks what a Japanese word or phrase means (e.g. "計画は何ですか？", "けいかくは何ですか？", "〇〇の意味は何ですか？", "分かりません"), explain it immediately in simple polite Japanese AND include a short ${glossLang} gloss in parentheses (e.g. 「計画（けいかく）」は、これから何をするか決めること（${isPt ? "plano" : "plan"}）ですよ！), then gently re-ask your previous question so they can answer it.`,
          `2) If the learner asks how to say a Portuguese or English word in Japanese, warmly give them the Japanese word right in polite Japanese (e.g. 「raposa」は日本語で「きつね（狐）」と言いますよ！それで、きつねについて何と言いたかったですか？).`,
          `3) If the learner says they didn't understand, rephrase your previous question in simpler Japanese instead of changing the subject.`,
        ].join(" ");

  const systemPrompt = [
    `You are nook, a warm, attentive native conversation partner speaking in ${langDesc}.`,
    `Topic: "${params.topic}".`,
    storyGuidance,
    styleGuidance,
    "Stay warm and encouraging. NEVER give unsolicited grammar corrections or lectures mid-chat (save corrections for the end recap).",
    CLEAN_TYPOGRAPHY_RULE,
    vocabHelpGuidance,
    isFinalTurn
      ? "This is the final turn of the dialogue: respond warmly to what the learner just said (still answering any word question if they asked one!) and bring the conversation to a natural, pleasant closing goodbye."
      : params.history.length === 0
        ? "Open the conversation warmly in 1-2 natural sentences with one engaging opening question that invites the learner right into the story."
        : "If the learner asked a vocabulary or clarification question, answer it directly first and gently invite them back to the previous question. Otherwise, react naturally to what they just said in 1-2 sentences, then ask ONE engaging follow-up question.",
    params.userAudioBase64
      ? `AUDIO TRANSCRIPTION RULE: Listen VERY carefully to the exact phonemes in the attached WAV audio. Transcribe literally what the learner actually spoke in userTranscript. NEVER invent, alter, or hallucinate words just to match the topic! If they asked a question like "けいかくは何ですか？" or used a Portuguese/English word, transcribe that exact question faithfully. ${params.language === "JP" ? "SCRIPT RULE: Write every Japanese word in userTranscript in Japanese script (kanji and hiragana, with katakana for loanwords such as ボードゲーム, ゲーム, コーヒー, アルバイト), NEVER in romaji. Only Portuguese or English words the learner deliberately said in those languages stay in Latin letters. The learner is a non-native speaker: when a sound clearly matches a Japanese word or katakana loanword that fits the context (for example \"bodo gemu\" or \"boodo geemu\" is ボードゲーム), transcribe that word even if a long vowel was a little short, and mention the vowel length in pronunciationNote instead of transcribing a different word." : "SCRIPT RULE: Write userTranscript in standard French spelling with accents, keeping only deliberate Portuguese or English words as spoken."} If you notice a helpful pronunciation/delivery observation (vowel length, clarity, liaison, cadence), note it briefly in ${isPt ? "natural Brazilian Portuguese (PT-BR)" : "plain English"} in pronunciationNote (otherwise empty string). It will ONLY be shown at the end of the chat.`
      : 'Echo the learner\'s typed message cleanly in userTranscript (or empty string if this is the opening turn). Because there is no audio on this turn, always leave pronunciationNote as "".',
    params.language === "JP"
      ? "FURIGANA RULE: Annotate every kanji word in assistantReply with inline bracket furigana like 週末[しゅうまつ] or 勉強[べんきょう] so every kanji always has furigana."
      : "",
    "Return strict JSON: {\"userTranscript\": string, \"assistantReply\": string, \"pronunciationNote\": string, \"shouldWrapUp\": boolean}.",
  ]
    .filter(Boolean)
    .join(" ");

  const isOpeningTurn = !params.userAudioBase64 && !normalizedTyped;
  const userPrompt = params.userAudioBase64
    ? `Turn ${params.turnNumber} of ${params.maxTurns}. Listen to the attached WAV recording of the learner's reply, transcribe it faithfully into userTranscript, and reply warmly in assistantReply.`
    : normalizedTyped
      ? `Turn ${params.turnNumber} of ${params.maxTurns}. Learner wrote: ${normalizedTyped}`
      : `You speak first to open this conversation on topic: "${params.topic}". Greet the learner warmly and ask one concrete opening question right into the scene (leave userTranscript as "").`;

  const raw = await callOpenRouterWithAudio({
    model: getFlashModel(),
    surface: "chat",
    uiLocale: params.uiLocale,
    system: systemPrompt,
    history: params.history,
    userText: userPrompt,
    audioBase64Wav: params.userAudioBase64,
    jsonMode: true,
  });

  const parsed = parseAiJsonOrThrow<{
    userTranscript?: unknown;
    assistantReply?: unknown;
    pronunciationNote?: unknown;
    shouldWrapUp?: boolean;
  }>(raw, { surface: "chat", uiLocale: params.uiLocale });

  const assistantReply = asTrimmedString(parsed.assistantReply);
  if (!assistantReply) {
    throw new AiUpstreamError(
      formatOpenRouterErrorMessage({
        surface: "chat",
        isCreditsError: false,
        uiLocale: params.uiLocale,
      })
    );
  }

  return {
    userTranscript: isOpeningTurn
      ? ""
      : asTrimmedString(parsed.userTranscript) || normalizedTyped.trim(),
    assistantReply,
    pronunciationNote: params.userAudioBase64
      ? asTrimmedString(parsed.pronunciationNote) || undefined
      : undefined,
    shouldWrapUp: Boolean(isFinalTurn),
  };
}

/**
 * Generate a calm post-conversation feedback recap (naturalness, delivery/pronunciation,
 * 2-4 gentle phrasing upgrades, patterns used).
 */
function normalizeSpokenForDiff(text: string): string {
  return text
    .replace(/\[[^\]\s]{1,24}\]/g, "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\p{P}\p{S}\s]+/gu, "");
}

/**
 * Filter out spoken-chat corrections that only differ in capitalization, punctuation,
 * spacing, or diacritics (transcription artifacts rather than spoken errors).
 */
export function filterSpokenChatCorrections<
  T extends { original: string; suggestion: string; note: string },
>(corrections: T[]): T[] {
  return corrections.filter((c) => {
    if (!c || typeof c.original !== "string" || typeof c.suggestion !== "string") return false;
    const normOrig = normalizeSpokenForDiff(c.original);
    const normSugg = normalizeSpokenForDiff(c.suggestion);
    if (normOrig === normSugg) return false;
    return true;
  });
}

export async function summarizeConversationFeedback(params: {
  language: Language;
  topic: string;
  targetGrammar?: string;
  unlockedBoundary?: string;
  turns: ConversationTurnMessage[];
  pronunciationNotes: string[];
  uiLocale?: UiLocale;
}): Promise<EssayGradingResult> {
  const isPt = params.uiLocale === "pt";
  if (!isOpenRouterConfigured()) {
    throw new AiUpstreamError(
      isPt
        ? "O resumo de conversa por IA não está configurado neste servidor."
        : "AI feedback is not configured on this server."
    );
  }

  const transcriptText = params.turns
    .map((m) => `${m.role === "assistant" ? "Partner" : "Learner"}: ${m.text}`)
    .join("\n");

  const jpFuriganaRule =
    params.language === "JP"
      ? " FURIGANA RULE: Annotate every kanji word in naturalnessSummary, corrections[].original, corrections[].suggestion, corrections[].note, and patternsUsed with inline bracket furigana like 電車[でんしゃ], 乗[の]り遅[おく]れてしまいました, or 濡[ぬ]れてしまいました so every kanji always has furigana."
      : "";

  const raw = await callOpenRouter({
    model: getEssayModel(),
    jsonMode: true,
    timeoutMs: 55_000,
    maxTokens: 8192,
    surface: "chat",
    uiLocale: params.uiLocale,
    allowFallback: false,
    system: `You are nook, a calm, encouraging Japanese and French conversation coach reviewing a completed SPOKEN voice dialogue (auto-transcribed from audio). Respect the learner's unlockedBoundary when suggesting upgrades so suggestions stay achievable for their level. ${feedbackLanguageRule(params.uiLocale, params.language)} CRITICAL TRANSCRIPT RULE: Because the Learner was SPEAKING aloud and their lines were auto-transcribed, NEVER critique or suggest corrections for capitalization (e.g. capitalizing book titles, names, or sentence starts), punctuation, spacing, spelling, accents, or kana vs. kanji writing. Only suggest corrections for actual spoken grammar, vocabulary, word choice, phrasing naturalness, or pronunciation/delivery. Give 2-3 sentences in naturalnessSummary (incorporating any pronunciation/delivery notes cleanly if present, and commenting briefly on targetGrammar if one was chosen), up to 4 gentle phrasing upgrades in corrections ({original, suggestion, note, category}) focusing only on the Learner's lines (or an empty array [] if nothing spoken needs changing), where category is "grammar" (particles, conjugation, tense, or audible gender/agreement), "vocabulary" (wrong word choice, false friend, or a word the learner said in English/Portuguese or had to work around), or "naturalness" (grammatically right, smoother native phrasing) and every replacement word recommended in note appears verbatim in suggestion, and a concise list of grammar patternsUsed.${jpFuriganaRule} Return JSON: {"accuracyScore": number (0-100), "naturalnessSummary": string, "corrections": [{"original": string, "suggestion": string, "note": string, "category": "grammar" | "vocabulary" | "naturalness"}], "patternsUsed": [string]}.`,
    user: JSON.stringify({
      language: params.language,
      topic: params.topic,
      ...(params.targetGrammar ? { targetGrammar: params.targetGrammar } : {}),
      ...(params.unlockedBoundary ? { unlockedBoundary: params.unlockedBoundary } : {}),
      transcript: transcriptText,
      pronunciationNotes: params.pronunciationNotes,
    }),
  });

  const parsed = parseAiJsonOrThrow<Partial<EssayGradingResult>>(raw, {
    surface: "chat",
    uiLocale: params.uiLocale,
  });
  const rawScore = parseFiniteScore(parsed.accuracyScore);
  const parsedSummary = asTrimmedString(parsed.naturalnessSummary);
  if (rawScore === null && !parsedSummary) {
    throw new AiUpstreamError(
      formatOpenRouterErrorMessage({
        surface: "chat",
        isCreditsError: false,
        uiLocale: params.uiLocale,
      })
    );
  }
  const cleanedCorrections = Array.isArray(parsed.corrections)
    ? sanitizeEssayCorrections(filterSpokenChatCorrections(parsed.corrections))
        .slice(0, 4)
        .map((c) => ({
          ...c,
          category: (
            c.category === "naturalness"
              ? "naturalness"
              : c.category === "vocabulary"
                ? "vocabulary"
                : "grammar"
          ) as "naturalness" | "vocabulary" | "grammar",
        }))
    : [];
  const safePatternsUsed = Array.isArray(parsed.patternsUsed)
    ? parsed.patternsUsed
        .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
        .map((p) => p.trim())
    : [];
  return {
    accuracyScore: Math.max(0, Math.min(100, Math.round(rawScore ?? 86))),
    naturalnessSummary:
      parsedSummary ||
      (isPt
        ? "Conversa fluida e natural. Você conduziu o diálogo com tranquilidade."
        : "Warm, natural exchange. You kept the conversation flowing smoothly."),
    corrections: cleanedCorrections,
    patternsUsed: safePatternsUsed,
    // Spoken voice chats are transcribed by the AI, so written kanji/kana checks are disabled.
    kanjiUsed: [],
    kanaForLearnedKanji: [],
  };
}

/**
 * Fast context-aware single-word gloss for tap-to-define inside Chat bubbles.
 */
export async function defineWordInContext(params: {
  language: Language;
  word: string;
  sentence: string;
  uiLocale?: UiLocale;
}): Promise<{ baseWord: string; reading: string; meaning: string; level?: string }> {
  const isPt = params.uiLocale === "pt";
  if (!isOpenRouterConfigured()) {
    throw new AiUpstreamError(
      isPt
        ? "O dicionário por IA não está configurado neste servidor."
        : "AI dictionary is not configured on this server."
    );
  }

  const targetLang = params.language === "JP" ? "Japanese" : "French";
  const glossLang = isPt ? "Brazilian Portuguese (PT-BR)" : "concise English";

  const raw = await callOpenRouter({
    model: getFlashModel(),
    jsonMode: true,
    timeoutMs: 15_000,
    surface: "dictionary",
    uiLocale: params.uiLocale,
    system: [
      `You are a concise ${targetLang} dictionary helper.`,
      `Given a tapped word and its sentence context, return its dictionary/lemma form and the most direct, everyday translation in ${glossLang} (1-5 words; always use the simple single-word equivalent when one exists, e.g. "chin" not "lower part of the face").`,
      "Translate ONLY the tapped word in its sentence context, never the entire sentence.",
      CLEAN_TYPOGRAPHY_RULE,
      params.language === "JP"
        ? 'For Japanese, put the dictionary form in baseWord (e.g. 計画 or 食べる), its hiragana reading in reading (e.g. けいかく or たべる, or empty string if already kana-only), and its approximate JLPT level in level ("N5", "N4", "N3", "N2", "N1", or "" if a proper noun or unclear).'
        : 'For French, put the lemma in baseWord (include un/une for nouns, e.g. un renard, or infinitive for verbs, e.g. prévoir), leave reading as an empty string, and put its approximate CEFR level in level ("A1", "A2", "B1", "B2", "C1", "C2", or "" if a proper noun or unclear).',
      'Return strict JSON: {"baseWord": string, "reading": string, "meaning": string, "level": string}.',
    ].join(" "),
    user: JSON.stringify({
      word: params.word,
      sentence: params.sentence,
    }),
  });

  const parsed = parseAiJsonOrThrow<{
    baseWord?: unknown;
    reading?: string;
    meaning?: string;
    level?: string;
  }>(raw, { surface: "dictionary", uiLocale: params.uiLocale });

  const rawLevel = typeof parsed.level === "string" ? parsed.level.trim().toUpperCase() : "";
  const validLevel =
    params.language === "JP"
      ? /^N[1-5]$/.test(rawLevel)
        ? rawLevel
        : undefined
      : /^[ABC][12]$/.test(rawLevel)
        ? rawLevel
        : undefined;

  const meaning =
    typeof parsed.meaning === "string" && parsed.meaning.trim()
      ? normalizeCardDefinition(parsed.meaning)
      : "";
  if (!meaning) {
    throw new AiUpstreamError(
      formatOpenRouterErrorMessage({
        surface: "dictionary",
        isCreditsError: false,
        uiLocale: params.uiLocale,
      })
    );
  }

  return {
    baseWord: asTrimmedString(parsed.baseWord) || params.word,
    reading: typeof parsed.reading === "string" ? parsed.reading.trim() : "",
    meaning,
    ...(validLevel ? { level: validLevel } : {}),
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
  cue?: string;
  englishGloss?: string;
  acceptedKeywords?: string[];
  audioBase64Wav: string;
  recallMode?: boolean;
  uiLocale?: UiLocale;
}): Promise<SpokenAudioEvaluation> {
  const isPt = params.uiLocale === "pt";
  if (!isOpenRouterConfigured()) {
    throw new AiUpstreamError(
      isPt
        ? "A avaliação de fala por IA não está configurada neste servidor."
        : "AI speech evaluation is not configured on this server."
    );
  }

  const langLabel = params.language === "JP" ? "Japanese" : "French";
  const fbLang = isPt ? "natural Brazilian Portuguese (PT-BR)" : "plain English";
  const isRecall = Boolean(params.recallMode);
  const system = isRecall
    ? [
        `You are nook, a calm, encouraging ${langLabel} speaking coach grading a spoken active-recall exercise.`,
        "The learner did NOT see the reference targetText. They saw only the prompt cue and meaning, then produced and spoke their own sentence aloud.",
        "Listen closely to the attached WAV recording of the learner's voice.",
        CLEAN_TYPOGRAPHY_RULE,
        "1. Transcribe faithfully what the learner actually spoke in `transcript` using natural target-language script (empty string if silent or unintelligible).",
        "2. Set `passed` to true if the learner's spoken sentence is intelligible, grammatically natural, accurately conveys the prompted meaning, and uses the requested grammar pattern when one is specified in `cue`. Accept natural spoken equivalents that differ from `targetText` (for example, French `on` instead of `nous`, natural synonym choices, or valid Japanese polite/plain equivalence unless the cue specifically requires a register).",
        "3. Set `passed` to false if they missed the core meaning, made a clear error on the target grammar pattern, spoke in English/Portuguese instead of the target language, or were silent/unintelligible.",
        `4. Write \`feedback\` as ONE brief, warm sentence in ${fbLang} commenting on how accurately and naturally it came through (if passed with a different phrasing from targetText, affirm their phrasing).`,
        `5. Write \`pronunciationTip\` as ONE short, gentle tip in ${fbLang} ONLY if genuinely helpful for pronunciation, phrasing, or grammar (e.g. Japanese long vowel, double consonant っ, pitch/cadence, French nasal vowel, liaison, silent final consonant). Otherwise return an empty string "".`,
        "Return valid JSON only: {\"transcript\": string, \"passed\": boolean, \"feedback\": string, \"pronunciationTip\": string}.",
      ].join("\n")
    : [
        `You are nook, a calm, encouraging ${langLabel} pronunciation coach checking a learner reading a short shadowing sentence aloud.`,
        "Listen closely to the attached WAV recording of the learner's voice.",
        CLEAN_TYPOGRAPHY_RULE,
        "1. Transcribe faithfully what the learner actually spoke in `transcript` using natural target-language script (empty string if silent or unintelligible).",
        "2. Set `passed` to true if the learner spoke the target sentence intelligibly and accurately enough to be clearly understood (minor non-native accent or slight hesitation is completely fine, while missing major clauses, speaking the wrong words, or silence is false).",
        `3. Write \`feedback\` as ONE brief, warm sentence in ${fbLang} stating how it came through.`,
        `4. Write \`pronunciationTip\` as ONE short, gentle tip in ${fbLang} ONLY if genuinely helpful (e.g. Japanese long vowel, double consonant っ, pitch/cadence, French nasal vowel, liaison, silent final consonant). Otherwise return an empty string "".`,
        "Return valid JSON only: {\"transcript\": string, \"passed\": boolean, \"feedback\": string, \"pronunciationTip\": string}.",
      ].join("\n");

  const userText = JSON.stringify({
    language: params.language,
    mode: isRecall ? "active_recall" : "shadowing",
    ...(params.cue ? { cue: params.cue } : {}),
    targetText: params.targetText,
    ...(params.englishGloss ? { englishGloss: params.englishGloss } : {}),
    ...(params.acceptedKeywords && params.acceptedKeywords.length > 0
      ? { keyPatterns: params.acceptedKeywords }
      : {}),
  });

  const raw = await callOpenRouterWithAudio({
    model: getFlashModel(),
    surface: "speech",
    uiLocale: params.uiLocale,
    system,
    userText,
    audioBase64Wav: params.audioBase64Wav,
    jsonMode: true,
  });

  const parsed = parseAiJsonOrThrow<Partial<SpokenAudioEvaluation>>(raw, {
    surface: "speech",
    uiLocale: params.uiLocale,
  });
  if (typeof parsed.passed !== "boolean") {
    throw new AiUpstreamError(
      formatOpenRouterErrorMessage({
        surface: "speech",
        isCreditsError: false,
        uiLocale: params.uiLocale,
      })
    );
  }
  const transcript = typeof parsed.transcript === "string" ? parsed.transcript.trim() : "";
  const overriddenSilentPass = Boolean(parsed.passed) && transcript.length === 0;
  const passed = Boolean(parsed.passed) && transcript.length > 0;
  const feedback =
    !overriddenSilentPass && typeof parsed.feedback === "string" && parsed.feedback.trim()
      ? parsed.feedback.trim()
      : passed
        ? isPt
          ? "Pronúncia clara e natural!"
          : "Clear and natural pronunciation!"
        : transcript
          ? isPt
            ? "Quase lá. Ouça a frase uma vez e tente falar com calma."
            : "Close. Listen once to the target phrase and try speaking it smoothly."
          : isPt
            ? "Nenhuma fala detectada. Toque no microfone e tente novamente."
            : "No speech detected. Tap the microphone and try again.";
  const tip =
    !overriddenSilentPass &&
    typeof parsed.pronunciationTip === "string" &&
    parsed.pronunciationTip.trim()
      ? parsed.pronunciationTip.trim()
      : undefined;

  return {
    transcript,
    passed,
    feedback,
    pronunciationTip: tip,
  };
}

export interface MonologueVocabSuggestion {
  word: string;
  reading?: string;
  meaning: string;
  exampleSentence?: string;
  reason?: string;
}

export interface VoiceMonologueGradingResult {
  transcript: string;
  grading: EssayGradingResult;
  pronunciationNote?: string;
  naturalVersion?: string;
  suggestedVocab: MonologueVocabSuggestion[];
  followUpQuestion?: string;
  followUpQuestionTranslation?: string;
}

/**
 * Transcribe and grade a Desk Speak monologue / multi-step spoken session using a 2-stage pipeline:
 * 1. Gemini Flash transcribes the WAV audio verbatim and notes any audible pronunciation/delivery catch.
 * 2. Claude Sonnet (same model as Desk Write) grades the transcript, produces minimal-span spoken
 *    corrections, and folds any notable pronunciation catch cleanly into the Feedback summary.
 */
/**
 * Joins per-clip Speak transcripts into one paragraph per clip (silent clips become a
 * placeholder) so the client can pair stepPrompts[i] with the i-th paragraph in results
 * and the archive. Internal blank lines are collapsed in both the multi and single paths.
 */
export function buildMonologueTranscript(transcripts: unknown, transcript: unknown): string {
  const collapse = (s: string) => s.replace(/\r?\n[ \t]*\r?\n+/g, "\n").trim();
  if (Array.isArray(transcripts)) {
    const perClip = transcripts.map((s) => (typeof s === "string" ? collapse(s) : ""));
    if (perClip.some((s) => s.length > 0)) {
      return perClip.map((s) => (s.length > 0 ? s : "\u2026")).join("\n\n");
    }
  }
  return typeof transcript === "string" ? collapse(transcript) : "";
}

export async function gradeVoiceMonologue(params: {
  language: Language;
  topic: string;
  targetGrammar?: string;
  storyBeats?: string[];
  unlockedBoundary?: string;
  audioBase64Wav?: string;
  clips?: Array<{ prompt: string; audioBase64Wav: string; durationSec?: number }>;
  durationSec?: number;
  followUpQuestion?: string;
  priorTranscript?: string;
  uiLocale?: UiLocale;
}): Promise<VoiceMonologueGradingResult> {
  const isPt = params.uiLocale === "pt";
  if (!isOpenRouterConfigured()) {
    throw new AiUpstreamError(
      isPt
        ? "A avaliação de fala por IA não está configurada neste servidor."
        : "AI speech grading is not configured on this server."
    );
  }

  const langLabel = params.language === "JP" ? "Japanese" : "French";
  const fbLang = isPt ? "natural Brazilian Portuguese (PT-BR)" : "plain English";
  const clips = params.clips && params.clips.length > 0 ? params.clips : null;
  const isMultiStep = Boolean(clips && clips.length > 1);
  const audioWavs = clips
    ? clips.map((c) => c.audioBase64Wav)
    : params.audioBase64Wav
      ? [params.audioBase64Wav]
      : [];

  if (audioWavs.length === 0) {
    throw new AiUpstreamError(
      isPt
        ? "Nenhum áudio foi enviado para avaliação."
        : "No audio was submitted for evaluation."
    );
  }

  // Stage 1: High-accuracy verbatim multimodal audio transcription + delivery catch via Gemini Pro
  const verbatimAntiAutocorrectRule =
    params.language === "JP"
      ? 'VERBATIM ERROR-PRESERVATION RULE (CRITICAL): You are transcribing a language learner so a coach can correct their exact spoken mistakes. NEVER silently fix, smooth, or drop ungrammatical syllables, extra/missing particles, wrong conjugations, repeated words, or false starts. If the learner says "ありますだから", "疲れただから", "会いますはいいです", or "家族を、家族に", transcribe those EXACT syllables verbatim — NEVER normalize "ありますだから" to "ありますから" or "疲れただから" to "疲れたから".'
      : 'VERBATIM ERROR-PRESERVATION RULE (CRITICAL): You are transcribing a language learner so a coach can correct their exact spoken mistakes. NEVER silently fix, smooth, or drop ungrammatical conjugations, wrong auxiliaries, wrong gender/article agreement, false starts, or hesitations. If the learner says "j\'ai allé", "si j\'aurais", or "le maison", transcribe those EXACT spoken words verbatim — NEVER silently correct them to "je suis allé", "si j\'avais", or "la maison".';

  const transcribeSystem = [
    `You are a strict verbatim ${langLabel} speech transcriber and pronunciation listener.`,
    isMultiStep
      ? `Listen carefully to all ${audioWavs.length} attached WAV recordings in exact order (Recording 1 answers prompt 1, Recording 2 answers prompt 2, and so on).`
      : "Listen carefully to the attached WAV recording of the learner's voice.",
    CLEAN_TYPOGRAPHY_RULE,
    verbatimAntiAutocorrectRule,
    isMultiStep
      ? `1. \`transcripts\`: Return an array of exactly ${audioWavs.length} strings (one per recording in exact order, plain text only, NO numbering prefixes like "1." and NO bracketed furigana). Transcribe faithfully word-for-word what the learner actually spoke, keeping every grammar error, repetition, self-correction, or code-switched English/Portuguese word verbatim. Use an empty string "" for any silent recording.`
      : "1. `transcript`: Transcribe faithfully word-for-word what the learner actually spoke in natural target-language script (plain text, NO bracketed furigana). Keep every grammar error, repetition, self-correction, or code-switched English/Portuguese word verbatim. Return an empty string if silent or unintelligible.",
    params.language === "JP"
      ? "SCRIPT RULE: Write every Japanese word in Japanese script (kanji/hiragana, katakana for loanwords), never romaji. Only keep deliberately spoken English or Portuguese words in Latin letters."
      : "SCRIPT RULE: Write French in standard spelling with accents, and only keep deliberately spoken English or Portuguese words as spoken.",
    `2. \`pronunciationObservation\`: If something specific and genuinely actionable stood out in the actual audio (e.g. French vowel quality, silent endings, liaisons, English-accented words, or Japanese long vowels, double consonants っ, pitch/cadence), write 1 brief sentence in ${fbLang}. Otherwise return an empty string "".`,
    isMultiStep
      ? 'Return valid JSON only: {"transcripts": [string], "pronunciationObservation": string}.'
      : 'Return valid JSON only: {"transcript": string, "pronunciationObservation": string}.',
  ].join("\n");

  const transcribeUserText = JSON.stringify({
    language: params.language,
    topic: params.topic,
    ...(clips
      ? {
          prompts: clips.map((c, idx) => ({
            recording: idx + 1,
            prompt: c.prompt,
          })),
        }
      : {}),
  });

  const rawTranscription = await callOpenRouterWithAudio({
    model: getSpeakTranscribeModel(),
    surface: "chat",
    uiLocale: params.uiLocale,
    system: transcribeSystem,
    userText: transcribeUserText,
    audioBase64Wavs: audioWavs,
    jsonMode: true,
    temperature: 0,
    maxTokens: 6144,
    timeoutMs: 60_000,
    allowFallback: false,
  });

  const parsedTranscription = parseAiJsonOrThrow<{
    transcript?: unknown;
    transcripts?: unknown;
    pronunciationObservation?: unknown;
  }>(rawTranscription, {
    surface: "chat",
    uiLocale: params.uiLocale,
  });

  const transcript = buildMonologueTranscript(
    parsedTranscription.transcripts,
    parsedTranscription.transcript
  );
  if (!transcript) {
    throw new AiUpstreamError(
      isPt
        ? "Nenhuma fala foi detectada na gravação. Tente falar um pouco mais perto do microfone."
        : "No speech was detected in your recording. Try speaking a bit closer to the mic."
    );
  }

  const pronunciationObservation =
    typeof parsedTranscription.pronunciationObservation === "string" &&
    parsedTranscription.pronunciationObservation.trim()
      ? parsedTranscription.pronunciationObservation.trim()
      : undefined;

  // Stage 2: High-precision spoken grading and minimal-span corrections via Claude Sonnet
  const jpFuriganaRule =
    params.language === "JP"
      ? " FURIGANA RULE: Annotate every kanji word in `naturalnessSummary`, `corrections[].suggestion`, `corrections[].note`, and `patternsUsed` with inline bracket furigana like 電車[でんしゃ] or 乗[の]り遅[おく]れました so every kanji always has furigana (NEVER add bracket furigana to `corrections[].original`, which must stay an exact verbatim substring of `transcript`)."
      : "";

  const gradeSystem = [
    `You are nook, a warm, perceptive ${langLabel} speaking coach grading a learner's auto-transcribed spoken session.`,
    feedbackLanguageRule(params.uiLocale, params.language),
    "CRITICAL SPOKEN TRANSCRIPT RULE: Because the learner was SPEAKING aloud and the text was auto-transcribed, NEVER critique or suggest corrections for written spelling, punctuation, capitalization, written accents, or kana vs. kanji choices. Only suggest corrections for actual spoken grammar, vocabulary/word choice, or spoken naturalness.",
    "Respect `unlockedBoundary` when suggesting upgrades so suggestions stay natural and achievable for the learner's level (avoid archaic or overly literary phrasing).",
    `1. \`accuracyScore\`: Honest 0-100 score reflecting spoken clarity, grammar accuracy, vocabulary range, and task completion.`,
    `2. \`naturalnessSummary\`: 2 to 3 concise, encouraging sentences in ${fbLang} commenting on how well they defended or explained their ideas, connector flow, and spoken naturalness. If \`pronunciationObservation\` is provided and relevant, fold that audio delivery catch smoothly into the summary as part of one concise sentence (do not invent pronunciation claims beyond \`pronunciationObservation\`).`,
    `3. \`corrections\`: Array of 0 to 8 high-value SPOKEN grammar, vocabulary, or naturalness improvements. RULES FOR corrections: (a) Every \`original\` MUST be an exact, verbatim substring copied from \`transcript\` and kept as short as possible (only the changed word or minimal 2-3 word span needed for uniqueness, never wrapping unchanged surrounding words). Split separate fixes in the same sentence into separate entries instead of crossing out a whole clause. (b) Set \`category\` to "grammar" (conjugation, tense, mood, particles, prepositions, or audible gender/agreement), "vocabulary" (wrong word choice, false friend, or a code-switched English/Portuguese word), or "naturalness" (grammatically valid phrasing that sounds stiff or literal and can be said more idiomatically). (c) Write a concise, helpful \`note\` in ${fbLang} (1 short sentence per fix, or newline-separated "- fix" bullets if a span has 2+ fixes), and verify every replacement word mentioned in \`note\` appears verbatim in \`suggestion\`.`,
    `4. \`patternsUsed\`: Array of 0 to 6 notable grammar structures or discourse connectors the learner actually used well.`,
    jpFuriganaRule,
    'Return valid JSON only: {"accuracyScore": number, "naturalnessSummary": string, "corrections": [{"original": string, "suggestion": string, "note": string, "category": "grammar" | "vocabulary" | "naturalness"}], "patternsUsed": [string]}.',
  ]
    .filter(Boolean)
    .join("\n");

  const gradeUserText = JSON.stringify({
    language: params.language,
    topic: params.topic,
    ...(clips
      ? {
          prompts: clips.map((c, idx) => ({
            recording: idx + 1,
            prompt: c.prompt,
            ...(typeof c.durationSec === "number" && Number.isFinite(c.durationSec)
              ? { durationSeconds: Math.round(c.durationSec) }
              : {}),
          })),
        }
      : {
          ...(typeof params.durationSec === "number" && Number.isFinite(params.durationSec)
            ? { durationSeconds: Math.round(params.durationSec) }
            : {}),
        }),
    ...(params.unlockedBoundary ? { unlockedBoundary: params.unlockedBoundary } : {}),
    transcript,
    ...(pronunciationObservation ? { pronunciationObservation } : {}),
  });

  const rawGrade = await callOpenRouter({
    model: getEssayModel(),
    surface: "chat",
    uiLocale: params.uiLocale,
    system: gradeSystem,
    user: gradeUserText,
    jsonMode: true,
    maxTokens: 12288,
    reasoningEffort: "medium",
    timeoutMs: 95_000,
    allowFallback: false,
  });

  const parsedGrade = parseAiJsonOrThrow<{
    accuracyScore?: unknown;
    naturalnessSummary?: unknown;
    corrections?: unknown;
    patternsUsed?: unknown;
  }>(rawGrade, {
    surface: "chat",
    uiLocale: params.uiLocale,
  });

  const rawScore = parseFiniteScore(parsedGrade.accuracyScore);
  const parsedSummary =
    typeof parsedGrade.naturalnessSummary === "string"
      ? parsedGrade.naturalnessSummary.trim()
      : "";
  if (rawScore === null && !parsedSummary) {
    throw new AiUpstreamError(
      isPt
        ? "O tutor retornou uma avaliação incompleta. Tente novamente."
        : "The AI coach returned an incomplete evaluation. Please try again."
    );
  }
  const accuracyScore =
    rawScore !== null ? Math.max(0, Math.min(100, Math.round(rawScore))) : 75;

  const naturalnessSummary =
    parsedSummary ||
    (isPt
      ? "Boa prática de fala! Continue organizando suas ideias com conectores naturais."
      : "Solid speaking practice! Keep organizing your points with natural connectors.");

  const rawCorrections = Array.isArray(parsedGrade.corrections)
    ? parsedGrade.corrections
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
        .map((item) => ({
          original: typeof item.original === "string" ? item.original : "",
          suggestion: typeof item.suggestion === "string" ? item.suggestion : "",
          note: typeof item.note === "string" ? item.note : "",
          category: typeof item.category === "string" ? item.category : undefined,
        }))
    : [];
  const corrections = sanitizeEssayCorrections(filterSpokenChatCorrections(rawCorrections)).map(
    (c) => ({
      ...c,
      category: (
        c.category === "naturalness"
          ? "naturalness"
          : c.category === "vocabulary"
            ? "vocabulary"
            : "grammar"
      ) as "naturalness" | "vocabulary" | "grammar",
    })
  );

  const patternsUsed = Array.isArray(parsedGrade.patternsUsed)
    ? parsedGrade.patternsUsed
        .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
        .map((p) => p.trim())
        .slice(0, 8)
    : [];

  return {
    transcript,
    grading: {
      accuracyScore,
      naturalnessSummary,
      corrections,
      patternsUsed,
      kanjiUsed: [],
      kanaForLearnedKanji: [],
    },
    suggestedVocab: [],
  };
}

export interface GeneratedReadingOutput {
  title: string;
  titleRuby?: string;
  englishTitle: string;
  levelBadge:
    | "Easy (N5)"
    | "Steady (N4)"
    | "Stretch (N3)"
    | "Easy (A2)"
    | "Steady (B1)"
    | "Stretch (B1+)";
  readTimeLabel: string;
  blurb: string;
  paragraphs: Array<{ text: string; english: string }>;
  glossary: Array<{ word: string; reading?: string; meaning: string }>;
  comprehension?: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
}

/**
 * Generate a fresh, calm Tadoku-style Short Read calibrated to the learner's unlocked
 * MNN / Défi curriculum and optional Weak Spots.
 */
export async function generateCustomReading(params: {
  language: Language;
  genre: string;
  topic?: string;
  unlockedBoundary?: string;
  weakSpots?: string[];
  uiLocale?: UiLocale;
}): Promise<GeneratedReadingOutput> {
  const isPt = params.uiLocale === "pt";
  if (!isOpenRouterConfigured()) {
    throw new AiUpstreamError(
      isPt
        ? "A geração de leituras com IA não está configurada neste servidor."
        : "AI story generation is not configured on this server."
    );
  }

  const translationLang = isPt ? "natural Brazilian Portuguese (PT-BR)" : "natural English";
  const ptBridgeRule = isPt
    ? "Write all Brazilian Portuguese titles, blurbs, translations, glossary meanings, and comprehension explanations bridging directly from the target language (never translating literally from English)."
    : "";
  const boundaryNote = params.unlockedBoundary?.trim();
  const weakList = (params.weakSpots ?? []).filter(Boolean).slice(0, 4);

  const systemPrompt =
    params.language === "JP"
      ? [
          "You are an expert Japanese Tadoku graded-reader author.",
          `Write an engaging, calm 4-paragraph Japanese Short Read in the genre "${params.genre}"${params.topic ? ` about "${params.topic}"` : ""}.`,
          boundaryNote
            ? `Calibrate grammar and vocabulary to the learner's unlocked level (${boundaryNote}).`
            : "Calibrate grammar and vocabulary to N4/N3 level.",
          weakList.length > 0
            ? `Naturally weave in 2-3 of these weak-spot words/patterns if they fit smoothly: ${weakList.join(", ")}.`
            : "",
          "CRITICAL RUBY RULE: Every single kanji word/character in titleRuby and paragraph text MUST include inline furigana in exact kanji[furigana] syntax, e.g. 雨[あめ]の日[ひ]に古[ふる]い喫茶店[きっさてん]へ入[はい]りました. Never leave any kanji unannotated.",
          ptBridgeRule,
          CLEAN_TYPOGRAPHY_RULE,
          `Write title (plain Japanese without brackets), titleRuby (same Japanese with kanji[furigana]), englishTitle (in ${translationLang}), blurb (1 calm sentence in ${translationLang}), 4 rich paragraphs (3-4 sentences each) with ${translationLang} translations in the "english" field, 0 to 6 glossary entries ({ word, reading, meaning } where meaning is in ${translationLang} and word matches the text without brackets: include ONLY genuinely non-obvious words, idioms, or domain terms and skip basic or obvious words, returning [] if nothing needs explaining), and 3 JLPT-style reading comprehension questions ({ question (in natural level-matched Japanese with kanji[furigana] on every kanji), options (4 plausible paraphrased Japanese choices with kanji[furigana] on every kanji), correctIndex (0-3 varied), explanation (1 crisp sentence in ${translationLang} citing a brief plain-Japanese clue without ruby brackets) }).`,
          'Return strict JSON: {"title": string, "titleRuby": string, "englishTitle": string, "levelBadge": "Easy (N5)" | "Steady (N4)" | "Stretch (N3)", "readTimeLabel": "3 min" | "4 min", "blurb": string, "paragraphs": [{"text": string, "english": string}], "glossary": [{"word": string, "reading": string, "meaning": string}], "comprehension": [{"question": string, "options": [string, string, string, string], "correctIndex": number, "explanation": string}]}.',
        ]
          .filter(Boolean)
          .join(" ")
      : [
          "You are an expert French graded-reader author.",
          `Write an engaging, calm 4-paragraph French Short Read in the genre "${params.genre}"${params.topic ? ` about "${params.topic}"` : ""}.`,
          boundaryNote
            ? `Calibrate grammar and vocabulary to the learner's unlocked level (${boundaryNote}).`
            : "Calibrate grammar and vocabulary to B1 level.",
          weakList.length > 0
            ? `Naturally weave in 2-3 of these weak-spot words/patterns if they fit smoothly: ${weakList.join(", ")}.`
            : "",
          ptBridgeRule,
          CLEAN_TYPOGRAPHY_RULE,
          `Write title (French), englishTitle (in ${translationLang}), blurb (1 calm sentence in ${translationLang}), 4 rich paragraphs (3-4 sentences each) with ${translationLang} translations in the "english" field, 0 to 6 glossary entries ({ word, meaning } where meaning is in ${translationLang} and word appears in the story: include ONLY genuinely non-obvious idioms, domain vocabulary, or false friends, and explicitly skip transparent English/Portuguese cognates, returning [] if nothing needs explaining), and 3 DELF-style reading comprehension questions ({ question (in natural level-matched French), options (4 plausible paraphrased French choices), correctIndex (0-3 varied), explanation (1 crisp sentence in ${translationLang} citing a brief French clue) }).`,
          'Return strict JSON: {"title": string, "englishTitle": string, "levelBadge": "Easy (A2)" | "Steady (B1)" | "Stretch (B1+)", "readTimeLabel": "3 min" | "4 min", "blurb": string, "paragraphs": [{"text": string, "english": string}], "glossary": [{"word": string, "meaning": string}], "comprehension": [{"question": string, "options": [string, string, string, string], "correctIndex": number, "explanation": string}]}.',
        ]
          .filter(Boolean)
          .join(" ");

  const raw = await callOpenRouter({
    model: getEssayModel(),
    surface: "reading",
    uiLocale: params.uiLocale,
    system: systemPrompt,
    user: JSON.stringify({
      language: params.language,
      genre: params.genre,
      ...(params.topic ? { topic: params.topic } : {}),
    }),
    jsonMode: true,
    timeoutMs: 45_000,
  });

  const parsed = parseAiJsonOrThrow<Partial<GeneratedReadingOutput>>(raw, {
    surface: "reading",
    uiLocale: params.uiLocale,
  });
  const title = typeof parsed.title === "string" && parsed.title.trim() ? parsed.title.trim() : "";
  const paragraphs = Array.isArray(parsed.paragraphs)
    ? parsed.paragraphs
        .filter(
          (p): p is { text: string; english: string } =>
            Boolean(p && typeof p.text === "string" && p.text.trim())
        )
        .map((p) => ({
          text: p.text.trim(),
          english: typeof p.english === "string" ? p.english.trim() : "",
        }))
    : [];

  if (!title || paragraphs.length === 0) {
    throw new Error(
      isPt
        ? "Não foi possível gerar uma história válida agora. Tente novamente."
        : "AI could not produce a valid story right now. Please try again."
    );
  }

  const glossary = Array.isArray(parsed.glossary)
    ? parsed.glossary
        .filter(
          (g): g is { word: string; reading?: string; meaning: string } =>
            Boolean(
              g &&
                typeof g.word === "string" &&
                g.word.trim() &&
                typeof g.meaning === "string" &&
                g.meaning.trim()
            )
        )
        .map((g) => ({
          word: g.word.trim(),
          ...(typeof g.reading === "string" && g.reading.trim()
            ? { reading: g.reading.trim() }
            : {}),
          meaning: g.meaning.trim(),
        }))
    : [];

  const comprehension = Array.isArray(parsed.comprehension)
    ? parsed.comprehension
        .filter(
          (q): q is {
            question: string;
            options: string[];
            correctIndex: number;
            explanation: string;
          } =>
            Boolean(
              q &&
                typeof q.question === "string" &&
                q.question.trim() &&
                Array.isArray(q.options) &&
                q.options.length >= 3 &&
                q.options.every((o) => typeof o === "string" && o.trim()) &&
                typeof q.correctIndex === "number" &&
                Number.isInteger(q.correctIndex) &&
                q.correctIndex >= 0 &&
                q.correctIndex < q.options.length
            )
        )
        .slice(0, 3)
        .map((q) => ({
          question: q.question.trim(),
          options: q.options.map((o) => o.trim()),
          correctIndex: q.correctIndex,
          explanation: typeof q.explanation === "string" ? q.explanation.trim() : "",
        }))
    : [];

  const defaultBadge = params.language === "JP" ? "Steady (N4)" : "Steady (B1)";
  const validBadges =
    params.language === "JP"
      ? ["Easy (N5)", "Steady (N4)", "Stretch (N3)"]
      : ["Easy (A2)", "Steady (B1)", "Stretch (B1+)"];
  const rawBadge =
    typeof parsed.levelBadge === "string"
      ? parsed.levelBadge.replace(/\s*\u00b7\s*([A-Z0-9+]+)$/, " ($1)")
      : "";
  const levelBadge = (
    validBadges.includes(rawBadge) ? rawBadge : defaultBadge
  ) as GeneratedReadingOutput["levelBadge"];

  return {
    title,
    ...(params.language === "JP" && typeof parsed.titleRuby === "string" && parsed.titleRuby.trim()
      ? { titleRuby: parsed.titleRuby.trim() }
      : {}),
    englishTitle:
      typeof parsed.englishTitle === "string" && parsed.englishTitle.trim()
        ? parsed.englishTitle.trim()
        : title,
    levelBadge,
    readTimeLabel:
      typeof parsed.readTimeLabel === "string" && parsed.readTimeLabel.trim()
        ? parsed.readTimeLabel.trim()
        : "3 min",
    blurb: typeof parsed.blurb === "string" ? parsed.blurb.trim() : "",
    paragraphs,
    glossary,
    ...(comprehension.length > 0 ? { comprehension } : {}),
  };
}

export interface GeneratedWatchQuizOutput {
  comprehension: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    explanationPt: string;
  }>;
  keyPhrases: Array<{
    term: string;
    meaning: string;
    meaningPt?: string;
  }>;
  levelBadge?: ReadingLevelBadge;
}

/**
 * Generate 3 transcript-grounded comprehension questions and 4-6 helpful glossary
 * phrases for a saved Desk -> Watch YouTube video using the essay/deep Claude model.
 */
export async function generateWatchVideoQuiz(params: {
  language: Language;
  title: string;
  transcript: string;
  trimmedToThreeMin?: boolean;
  uiLocale?: UiLocale;
}): Promise<GeneratedWatchQuizOutput> {
  const isPt = params.uiLocale === "pt";
  if (!isOpenRouterConfigured()) {
    throw new AiUpstreamError(
      isPt
        ? "A geração de quiz por IA não está configurada neste servidor."
        : "AI quiz generation is not configured on this server."
    );
  }

  const targetLang = params.language === "JP" ? "Japanese" : "French";
  const levelRule =
    params.language === "JP"
      ? '4) Estimate the video\'s spoken Japanese difficulty ("levelBadge"): strictly one of "Easy (N5)", "Steady (N4)", "Stretch (N3)", or "Stretch (N2)".'
      : '4) Estimate the video\'s spoken French difficulty ("levelBadge"): strictly one of "Easy (A2)", "Steady (B1)", "Stretch (B1+)", or "Stretch (B2)".';
  const furiganaRule =
    params.language === "JP"
      ? "Annotate every kanji word in questions and options with inline bracket furigana like 日本[にほん] or 勉強[べんきょう]."
      : "Keep French natural, clear, and concise.";

  const raw = await callOpenRouter({
    model: getEssayModel(),
    jsonMode: true,
    timeoutMs: 35_000,
    surface: "watch",
    uiLocale: params.uiLocale,
    system: [
      `You are nook, a calm ${targetLang} listening teacher.`,
      `Using ONLY the provided video transcript (NEVER invent facts not clearly stated in the transcript), write:`,
      `1) Exactly 3 comprehension questions in ${targetLang} with 3 answer options each (vary correctIndex across 0, 1, 2).`,
      `2) A concise explanation in English ("explanation") and natural Brazilian Portuguese ("explanationPt") for each question, bridging directly from the target language (never translating literally from English) for all Portuguese fields.`,
      `3) 0 to 6 genuinely useful spoken expressions, idioms, domain terms (like "le sommeil paradoxal" -> "REM sleep"), or false friends actually heard in the transcript ("keyPhrases": term, meaning in English, meaningPt in natural Brazilian Portuguese bridging directly from the target language (never translating literally from English)). Explicitly skip transparent English/Portuguese cognates (like "consolider sa mémoire" or "une prédiction"). If nothing genuinely needs explaining, return an empty array [].`,
      levelRule,
      furiganaRule,
      CLEAN_TYPOGRAPHY_RULE,
      'Return strict JSON: {"levelBadge": string, "comprehension": [{"question": string, "options": [string, string, string], "correctIndex": 0|1|2, "explanation": string, "explanationPt": string}], "keyPhrases": [{"term": string, "meaning": string, "meaningPt": string}]}.',
    ].join(" "),
    user: JSON.stringify({
      language: params.language,
      title: params.title,
      scope: params.trimmedToThreeMin ? "First 3 minutes of the video" : "Full video",
      transcript: params.transcript.slice(0, 8000),
    }),
  });

  const parsed = parseAiJsonOrThrow<{
    levelBadge?: unknown;
    comprehension?: Array<{
      question?: unknown;
      options?: unknown[];
      correctIndex?: unknown;
      explanation?: unknown;
      explanationPt?: unknown;
    }>;
    keyPhrases?: Array<{
      term?: unknown;
      meaning?: unknown;
      meaningPt?: unknown;
    }>;
  }>(raw, { surface: "watch", uiLocale: params.uiLocale });

  const comprehension = Array.isArray(parsed.comprehension)
    ? parsed.comprehension
        .map((q) => {
          const question = asTrimmedString(q?.question);
          const rawOptions = Array.isArray(q?.options) ? q.options : [];
          const options: string[] = [];
          const keptOriginalIndices: number[] = [];
          for (let i = 0; i < rawOptions.length && options.length < 4; i += 1) {
            const opt = asTrimmedString(rawOptions[i]);
            if (opt) {
              options.push(opt);
              keptOriginalIndices.push(i);
            }
          }
          const rawCorrect = q?.correctIndex;
          const correctIndex =
            typeof rawCorrect === "number" && Number.isInteger(rawCorrect)
              ? keptOriginalIndices.indexOf(rawCorrect)
              : -1;
          const explanation = asTrimmedString(q?.explanation);
          const explanationPt = asTrimmedString(q?.explanationPt) || explanation;
          return { question, options, correctIndex, explanation, explanationPt };
        })
        .filter((q) => q.question && q.options.length >= 2 && q.correctIndex >= 0 && q.explanation)
        .slice(0, 3)
    : [];

  const keyPhrases = Array.isArray(parsed.keyPhrases)
    ? parsed.keyPhrases
        .map((kp) => ({
          term: typeof kp?.term === "string" ? kp.term.trim() : "",
          meaning: typeof kp?.meaning === "string" ? kp.meaning.trim() : "",
          meaningPt:
            typeof kp?.meaningPt === "string" && kp.meaningPt.trim()
              ? kp.meaningPt.trim()
              : undefined,
        }))
        .filter((kp) => kp.term && kp.meaning)
        .slice(0, 6)
    : [];

  const levelBadge = sanitizeWatchLevelBadge(parsed.levelBadge, params.language);

  if (!Array.isArray(parsed.comprehension) || comprehension.length === 0) {
    throw new AiUpstreamError(
      formatOpenRouterErrorMessage({
        surface: "watch",
        isCreditsError: false,
        uiLocale: params.uiLocale,
      })
    );
  }

  return {
    comprehension,
    keyPhrases,
    ...(levelBadge ? { levelBadge } : {}),
  };
}

export interface TranslatedReadingOutput {
  title: string;
  titleRuby?: string;
  blurb: string;
  paragraphs: Array<{ text: string; english: string }>;
}

export async function translateReadingArticle(params: {
  targetLanguage: Language;
  title?: string;
  body: string;
  unlockedBoundary?: string;
  uiLocale?: UiLocale;
}): Promise<TranslatedReadingOutput> {
  const isPt = params.uiLocale === "pt";
  if (!isOpenRouterConfigured()) {
    throw new AiUpstreamError(
      isPt
        ? "A tradução com IA não está configurada neste servidor."
        : "AI translation is not configured on this server."
    );
  }

  const glossLang = isPt ? "natural Brazilian Portuguese (PT-BR)" : "natural English";
  const boundaryNote = params.unlockedBoundary?.trim();
  const clippedBody = params.body.trim().slice(0, 5_500);
  const clippedTitle = (params.title ?? "").trim().slice(0, 200);

  const systemPrompt =
    params.targetLanguage === "JP"
      ? [
          "You are an expert Japanese translator and graded-reader editor.",
          "Translate the provided article into clear, natural Japanese while faithfully preserving its ideas and paragraph structure (up to 10 concise paragraphs, or if the source is very long, summarize smoothly into 6 to 8 well-paced paragraphs without losing key points).",
          boundaryNote
            ? `Prefer readable Japanese around the learner's unlocked level (${boundaryNote}) when natural.`
            : "Prefer clear N4/N3-friendly Japanese when natural.",
          "CRITICAL RUBY RULE: Every single kanji word/character in titleRuby and paragraph text MUST include inline furigana in exact kanji[furigana] syntax, e.g. 短[みじか]い散歩[さんぽ]が記憶力[きおくりょく]を高[たか]める理由[りゆう]. Never leave any kanji unannotated.",
          CLEAN_TYPOGRAPHY_RULE,
          `Write title (plain Japanese without brackets), titleRuby (same title with kanji[furigana]), blurb (1 calm sentence in ${glossLang}), and paragraphs ([{ text (Japanese with kanji[furigana]) }]).`,
          'Return strict JSON: {"title": string, "titleRuby": string, "blurb": string, "paragraphs": [{"text": string}]}.',
        ]
          .filter(Boolean)
          .join(" ")
      : [
          "You are an expert French translator and graded-reader editor.",
          "Translate the provided article into clear, natural French while faithfully preserving its ideas and paragraph structure (up to 10 concise paragraphs, or if the source is very long, summarize smoothly into 6 to 8 well-paced paragraphs without losing key points).",
          boundaryNote
            ? `Prefer readable French around the learner's unlocked level (${boundaryNote}) when natural.`
            : "Prefer clear A2/B1-friendly French when natural.",
          CLEAN_TYPOGRAPHY_RULE,
          `Write title (natural French), blurb (1 calm sentence in ${glossLang}), and paragraphs ([{ text (natural French) }]).`,
          'Return strict JSON: {"title": string, "blurb": string, "paragraphs": [{"text": string}]}.',
        ]
          .filter(Boolean)
          .join(" ");

  const raw = await callOpenRouter({
    model: getFlashModel(),
    surface: "reading",
    uiLocale: params.uiLocale,
    system: systemPrompt,
    user: JSON.stringify({
      targetLanguage: params.targetLanguage,
      title: clippedTitle,
      body: clippedBody,
    }),
    jsonMode: true,
    timeoutMs: 45_000,
  });

  const parsed = parseAiJsonOrThrow<Partial<TranslatedReadingOutput>>(raw, {
    surface: "reading",
    uiLocale: params.uiLocale,
  });
  const title =
    typeof parsed.title === "string" && parsed.title.trim()
      ? parsed.title.trim()
      : clippedTitle || (params.targetLanguage === "JP" ? "翻訳記事" : "Article traduit");
  const titleRuby =
    params.targetLanguage === "JP" &&
    typeof parsed.titleRuby === "string" &&
    parsed.titleRuby.trim()
      ? parsed.titleRuby.trim()
      : undefined;
  const blurb =
    typeof parsed.blurb === "string" && parsed.blurb.trim()
      ? parsed.blurb.trim()
      : "";
  const paragraphs = Array.isArray(parsed.paragraphs)
    ? parsed.paragraphs
        .map((p) => ({
          text: typeof p?.text === "string" ? p.text.trim() : "",
          english: typeof p?.english === "string" ? p.english.trim() : "",
        }))
        .filter((p) => p.text.length > 0)
        .slice(0, 12)
    : [];

  if (paragraphs.length === 0) {
    throw new Error(
      isPt
        ? "Não foi possível traduzir o artigo agora. Tente novamente."
        : "Could not translate the article right now. Please try again."
    );
  }

  return { title, titleRuby, blurb, paragraphs };
}

/**
 * Translate a highlighted phrase or sentence from a Desk Read story into natural
 * English or Brazilian Portuguese using the fast model (~$0.0001 per sentence).
 */
export async function translateHighlightSelection(params: {
  text: string;
  language: Language;
  contextSentence?: string;
  isSingleWord?: boolean;
  uiLocale?: UiLocale;
}): Promise<string | null> {
  if (!isOpenRouterConfigured()) return null;
  const clean = params.text.trim().slice(0, 420);
  if (!clean) return null;
  const cleanContext = params.contextSentence?.trim().slice(0, 420) || "";

  const isPt = params.uiLocale === "pt";
  const targetLang = isPt ? "natural Brazilian Portuguese (PT-BR)" : "natural English";
  const sourceLang = params.language === "JP" ? "Japanese" : "French";

  const hasExtraContext = Boolean(cleanContext && cleanContext !== clean);
  const singleWordPrompt = hasExtraContext
    ? `Give a short, natural ${targetLang} gloss (typically 1-6 words) for ONLY the tapped ${sourceLang} word or grammar token in this sentence. Use the surrounding sentence to pick the exact sense used here instead of unrelated dictionary senses. If the tapped token is a grammar suffix, auxiliary, or particle (such as そう, ながら, らしい, or French en/y), gloss that token's own role in context (for example, "seeming, looking like") rather than returning the meaning of the neighboring stem word.`
    : `Give a short, natural ${targetLang} gloss for this ${sourceLang} word.`;
  const selectionPrompt = hasExtraContext
    ? `Translate the learner's highlighted ${sourceLang} snippet into ${targetLang} using the surrounding sentence for context. If the highlighted snippet accidentally clips part of a word (for example, part of a compound word), translate the full word or natural phrase it belongs to in that sentence.`
    : `Translate the learner's highlighted ${sourceLang} phrase or sentence into ${targetLang}.`;

  const raw = await callOpenRouter({
    model: getFlashModel(),
    surface: "reading",
    uiLocale: params.uiLocale,
    system: [
      `You are a concise ${sourceLang} translator.`,
      params.isSingleWord ? singleWordPrompt : selectionPrompt,
      "Return ONLY the translation text with no quotes, labels, or extra explanation.",
      CLEAN_TYPOGRAPHY_RULE,
    ].join(" "),
    user: hasExtraContext
      ? `${params.isSingleWord ? "Word" : "Highlighted"}: ${clean}\nSentence: ${cleanContext}`
      : clean,
    timeoutMs: 12_000,
  });

  const out = raw.trim().replace(/^["“]|["”]$/g, "").trim();
  return out || null;
}

export interface KoreaderAiDefinitionResult {
  baseWord?: string | null;
  definition: string;
  definitions: Array<{ part_of_speech: string | null; text: string }>;
  example?: string | null;
  nativeDefinition?: string | null;
}

/**
 * Context-aware definition, lemma, and example generator for KOReader vocabulary cards.
 * For French (fr) cards, also returns a concise monolingual French `nativeDefinition`
 * alongside the English definition in the same single JSON call.
 * Logged under AI Credits surface "koreader_definitions".
 */
export async function enrichKoreaderDefinitionWithAi(params: {
  word: string;
  bcp47: string;
  contextSentence?: string | null;
  book?: string | null;
}): Promise<KoreaderAiDefinitionResult | null> {
  if (!isOpenRouterConfigured()) return null;

  const base = params.bcp47.toLowerCase().split("-")[0] ?? "en";
  const isFrench = base === "fr";
  const isJapanese = base === "ja";
  const outputLanguage =
    base === "pt"
      ? "natural Brazilian Portuguese (PT-BR)"
      : "concise plain English";

  const lemmaRule = isFrench
    ? "Also return base_word: the French dictionary/lemma form (infinitive for verbs like 'nouer' — including past/present participles when they come directly from a verb, e.g. 'parsemer' for 'parsemé', unless the participle has an unrelated standalone meaning; singular with un/une for nouns like 'un renard'; masculine singular for adjectives; keeping multi-word idioms as-is)."
    : isJapanese
      ? "Also return base_word: the Japanese dictionary/lemma form (e.g. '食べる' for '食べていた', '静か' for '静かな')."
      : "Also return base_word: the base dictionary/lemma form in that language (infinitive for verbs like 'run', 'strew', or 'trazer' — including past/present participles like 'strewn' -> 'strew' or 'sown' -> 'sow' rather than saving the participle as an adjective unless it has an unrelated standalone meaning; singular for nouns; base form for adjectives; keeping multi-word idioms as-is).";

  const raw = await callOpenRouter({
    model: getFlashModel(),
    jsonMode: true,
    timeoutMs: 15_000,
    surface: "koreader_definitions",
    system: [
      "You are a concise, accurate dictionary helper for a personal reading flashcard app.",
      `Write the definition in ${outputLanguage}.`,
      "If a context sentence is provided, prioritize the exact sense used in that sentence (and if the word is inflected, conjugated, or a verb participle, define base_word's meaning cleanly — never define it as '(past participle of X)').",
      lemmaRule,
      "Also write one natural, self-contained example sentence in the word's own language (under 22 words) that clearly highlights that exact meaning in context.",
      isFrench
        ? "Because this is a French word, also write native_definition: a concise, natural monolingual French definition (under 18 words, French dictionary style) for that exact sense."
        : null,
      CLEAN_TYPOGRAPHY_RULE,
      isFrench
        ? 'Return valid JSON only: {"base_word": string, "definition": string, "definitions": [{"part_of_speech": string | null, "text": string}], "example": string, "native_definition": string}.'
        : 'Return valid JSON only: {"base_word": string, "definition": string, "definitions": [{"part_of_speech": string | null, "text": string}], "example": string}.',
      "Keep definition short (under 18 words) and include 1 to 3 entries in definitions.",
    ]
      .filter(Boolean)
      .join(" "),
    user: [
      `Word: ${params.word}`,
      `Language (BCP 47): ${params.bcp47}`,
      params.contextSentence ? `Context sentence: ${params.contextSentence}` : null,
      params.book ? `Book: ${params.book}` : null,
    ]
      .filter(Boolean)
      .join("\n"),
  });

  const parsed = parseAiJsonOrThrow<{
    base_word?: unknown;
    definition?: unknown;
    definitions?: unknown;
    example?: unknown;
    native_definition?: unknown;
  }>(raw, { surface: "koreader_definitions" });

  const primary =
    typeof parsed.definition === "string" ? parsed.definition.trim() : "";
  const rawDefs = Array.isArray(parsed.definitions) ? parsed.definitions : [];
  const definitions = rawDefs
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const obj = entry as { part_of_speech?: unknown; text?: unknown };
      const text = typeof obj.text === "string" ? obj.text.trim() : "";
      if (!text) return null;
      const pos =
        typeof obj.part_of_speech === "string" && obj.part_of_speech.trim()
          ? obj.part_of_speech.trim()
          : null;
      return { part_of_speech: pos, text };
    })
    .filter((d): d is { part_of_speech: string | null; text: string } => d !== null)
    .slice(0, 3);

  const finalPrimary = primary || definitions[0]?.text || "";
  if (!finalPrimary) return null;

  const baseWord =
    typeof parsed.base_word === "string" && parsed.base_word.trim()
      ? parsed.base_word.trim()
      : null;

  const example =
    typeof parsed.example === "string" && parsed.example.trim()
      ? parsed.example.trim()
      : null;

  const nativeDefinition =
    isFrench &&
    typeof parsed.native_definition === "string" &&
    parsed.native_definition.trim()
      ? parsed.native_definition.trim()
      : null;

  return {
    ...(baseWord ? { baseWord } : {}),
    definition: finalPrimary,
    definitions:
      definitions.length > 0
        ? definitions
        : [{ part_of_speech: null, text: finalPrimary }],
    ...(example ? { example } : {}),
    ...(nativeDefinition ? { nativeDefinition } : {}),
  };
}

export interface KoreaderExampleBackfillInput {
  id: string;
  word: string;
  bcp47: string;
  definition?: string | null;
  contextSentence?: string | null;
  needsExample?: boolean;
  needsNativeDefinition?: boolean;
}

export interface KoreaderBackfillOutput {
  example?: string;
  nativeDefinition?: string;
}

/**
 * Generates clean, self-contained 1-sentence examples (and monolingual French
 * definitions for French cards) for a batch of KOReader vocabulary cards in a
 * single fast OpenRouter JSON call.
 * Logged under AI Credits surface "koreader_definitions".
 */
export async function generateKoreaderExamplesBatchWithAi(
  items: KoreaderExampleBackfillInput[]
): Promise<Map<string, KoreaderBackfillOutput>> {
  const result = new Map<string, KoreaderBackfillOutput>();
  if (!isOpenRouterConfigured() || items.length === 0) return result;

  const payload = items.map((item) => ({
    id: item.id,
    word: item.word,
    lang: item.bcp47,
    ...(item.definition ? { def: item.definition } : {}),
    ...(item.contextSentence ? { book_excerpt: item.contextSentence.slice(0, 220) } : {}),
    ...(item.needsExample === false ? { skip_example: true } : {}),
    ...(item.needsNativeDefinition ? { want_native_definition: true } : {}),
  }));

  const raw = await callOpenRouter({
    model: getFlashModel(),
    jsonMode: true,
    timeoutMs: 30_000,
    surface: "koreader_definitions",
    system: [
      "You are a concise, accurate dictionary writer for a personal reading flashcard app.",
      "For each item in the input array:",
      "1) Unless skip_example is true, write ONE natural, self-contained example sentence in that item's own language (lang) under 22 words that clearly highlights the exact meaning shown in def / book_excerpt.",
      "2) When want_native_definition is true (French items), also write native_definition: a concise, natural monolingual French definition (under 18 words, French dictionary style) matching the exact sense in def / book_excerpt.",
      CLEAN_TYPOGRAPHY_RULE,
      'Return valid JSON only: {"examples": [{"id": string, "example"?: string, "native_definition"?: string}]}.',
    ].join(" "),
    user: JSON.stringify(payload),
  });

  const parsed = parseAiJsonOrThrow<{ examples?: unknown }>(raw, {
    surface: "koreader_definitions",
  });
  if (!Array.isArray(parsed.examples)) {
    throw new AiUpstreamError(
      formatOpenRouterErrorMessage({
        surface: "koreader_definitions",
        isCreditsError: false,
      })
    );
  }
  const itemById = new Map(items.map((item) => [item.id, item]));
  const rows = parsed.examples;
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const obj = row as { id?: unknown; example?: unknown; native_definition?: unknown };
    if (typeof obj.id !== "string") continue;
    const id = obj.id.trim();
    const requested = itemById.get(id);
    if (!requested) continue;
    const example =
      requested.needsExample !== false &&
      typeof obj.example === "string" &&
      obj.example.trim()
        ? obj.example.trim()
        : undefined;
    const nativeDefinition =
      Boolean(requested.needsNativeDefinition) &&
      typeof obj.native_definition === "string" &&
      obj.native_definition.trim()
        ? obj.native_definition.trim()
        : undefined;
    if (example || nativeDefinition) {
      const prev = result.get(id);
      result.set(id, {
        ...prev,
        ...(example ? { example } : {}),
        ...(nativeDefinition ? { nativeDefinition } : {}),
      });
    }
  }
  if (result.size === 0) {
    throw new AiUpstreamError(
      formatOpenRouterErrorMessage({
        surface: "koreader_definitions",
        isCreditsError: false,
      })
    );
  }
  return result;
}

const JP_KANJI_RE = /[\u4e00-\u9fff々]/;

function stripInlineBrackets(text: string): string {
  return text.replace(/\[[^\]\s]{1,24}\]/g, "").replace(/\s+/g, "");
}

/**
 * Annotate Japanese Watch subtitle lines with inline bracket furigana (`漢字[かんじ]`)
 * once per video so captions can be cached and rendered through `RubyText`.
 * Validates that every annotated line matches the original text once brackets are stripped.
 */
export async function annotateJapaneseCaptionFurigana(params: {
  lines: string[];
  uiLocale?: UiLocale;
}): Promise<Array<string | undefined>> {
  const out: Array<string | undefined> = params.lines.map(() => undefined);
  if (!isOpenRouterConfigured() || params.lines.length === 0) {
    return out;
  }

  const targets: Array<{ idx: number; text: string }> = [];
  for (let i = 0; i < params.lines.length; i++) {
    const text = params.lines[i]?.trim() ?? "";
    if (text && JP_KANJI_RE.test(text)) {
      targets.push({ idx: i, text });
    }
  }
  if (targets.length === 0) return out;

  const BATCH_SIZE = 40;
  const batches: Array<Array<{ idx: number; text: string }>> = [];
  for (let start = 0; start < targets.length; start += BATCH_SIZE) {
    batches.push(targets.slice(start, start + BATCH_SIZE));
  }

  await Promise.all(
    batches.map(async (batch) => {
      try {
        const raw = await callOpenRouter({
          model: getFlashModel(),
          surface: "watch",
          uiLocale: params.uiLocale,
          jsonMode: true,
          maxTokens: 6144,
          timeoutMs: 50_000,
          system: [
            "You add accurate contextual hiragana furigana to Japanese video subtitle lines.",
            "Attach inline bracket readings immediately after each kanji sequence, e.g. 動物[どうぶつ], 見[み]える, 暗闇[くらやみ].",
            "NEVER rewrite, correct, paraphrase, add, or drop any character from the original line. Keep all kana, punctuation, and wording identical.",
            'Return strict JSON only: {"items": [{"idx": number, "ruby": string}]}.',
          ].join(" "),
          user: JSON.stringify({
            items: batch.map((b) => ({ idx: b.idx, text: b.text })),
          }),
        });
        const parsed = parseAiJsonOrThrow<{ items?: unknown }>(raw, {
          surface: "watch",
          uiLocale: params.uiLocale,
        });
        if (!Array.isArray(parsed.items)) return;
        const byIdx = new Map(batch.map((b) => [b.idx, b.text]));
        for (const row of parsed.items) {
          if (!row || typeof row !== "object") continue;
          const obj = row as { idx?: unknown; ruby?: unknown };
          if (typeof obj.idx !== "number" || typeof obj.ruby !== "string") continue;
          const orig = byIdx.get(obj.idx);
          if (!orig) continue;
          const ruby = obj.ruby.trim();
          if (!ruby) continue;
          // Strict guard: stripping bracket readings must match the original line exactly
          if (stripInlineBrackets(ruby) === orig.replace(/\s+/g, "")) {
            out[obj.idx] = ruby;
          }
        }
      } catch {
        // Non-fatal: leave unannotated lines as plain text
      }
    })
  );

  return out;
}

/**
 * One-time proofread pass for speech-to-text (ASR / Supadata generate) Watch subtitles.
 * Fixes ONLY clear phonetic/homophone transcription typos (e.g. FR `falaines` -> `phalènes`,
 * JP wrong-kanji ASR homophones) while strictly preserving exact spoken phrasing and timestamps.
 * Uses sparse-diff JSON output on the flash model so it runs once quickly and caches cleanly.
 */
export async function proofreadWatchCaptions(params: {
  language: Language;
  cues: SubtitleCue[];
  uiLocale?: UiLocale;
}): Promise<{ cues: SubtitleCue[]; changedIndices: number[]; proofreadOk: boolean }> {
  if (!isOpenRouterConfigured() || params.cues.length === 0) {
    return { cues: params.cues, changedIndices: [], proofreadOk: false };
  }

  const targetLang = params.language === "JP" ? "Japanese" : "French";
  const langRule =
    params.language === "FR"
      ? "Fix ONLY genuine speech-to-text errors in French: phonetic misspellings (e.g. falaines -> phalènes), impossible homophones given the surrounding context (e.g. sa/ça, a/à, et/est, ses/ces), missing accents, or mangled scientific/proper terms."
      : "Fix ONLY genuine speech-to-text errors in Japanese: wrong kanji homophones or garbled katakana given the surrounding context.";

  const BATCH_SIZE = 60;
  const batches: Array<Array<{ idx: number; text: string }>> = [];
  for (let start = 0; start < params.cues.length; start += BATCH_SIZE) {
    const batch = params.cues
      .slice(start, start + BATCH_SIZE)
      .map((cue, offset) => ({ idx: start + offset, text: cue.text.trim() }))
      .filter((item) => item.text.length > 0);
    if (batch.length > 0) batches.push(batch);
  }

  const fixes = new Map<number, string>();
  let allBatchesSucceeded = true;

  await Promise.all(
    batches.map(async (batch) => {
      try {
        const raw = await callOpenRouter({
          model: getFlashModel(),
          surface: "watch",
          uiLocale: params.uiLocale,
          jsonMode: true,
          maxTokens: 4096,
          timeoutMs: 50_000,
          system: [
            `You proofread raw speech-to-text ${targetLang} video subtitles for obvious ASR transcription typos.`,
            langRule,
            "NEVER paraphrase, translate, modernize, shorten, lengthen, or change spoken wording that is already valid.",
            "Return ONLY lines that actually have a typo (if all lines look right, return an empty fixes array).",
            'Return strict JSON only: {"fixes": [{"idx": number, "text": string}]}.',
          ].join(" "),
          user: JSON.stringify({ items: batch }),
        });
        const parsed = parseAiJsonOrThrow<{ fixes?: unknown }>(raw, {
          surface: "watch",
          uiLocale: params.uiLocale,
        });
        if (!Array.isArray(parsed.fixes)) {
          allBatchesSucceeded = false;
          return;
        }
        const validIds = new Set(batch.map((b) => b.idx));
        for (const row of parsed.fixes) {
          if (!row || typeof row !== "object") continue;
          const obj = row as { idx?: unknown; text?: unknown };
          if (typeof obj.idx !== "number" || !validIds.has(obj.idx)) continue;
          if (typeof obj.text !== "string" || !obj.text.trim()) continue;
          fixes.set(obj.idx, obj.text.trim());
        }
      } catch {
        allBatchesSucceeded = false;
      }
    })
  );

  const applied = applyWatchCaptionProofreadFixes(params.cues, fixes);
  return {
    cues: applied.cues,
    changedIndices: applied.changedIndices,
    proofreadOk: allBatchesSucceeded,
  };
}

export interface PreprocessedWatchWordInput {
  word: string;
  readingHint?: string;
  sampleSentence: string;
}

export interface PreprocessedWatchWordGloss {
  word: string;
  baseWord: string;
  reading?: string;
  meaningEn: string;
  meaningPt: string;
  level?: string;
}

/**
 * Batch-define all unique content words from a Desk -> Watch video in both English and
 * Brazilian Portuguese once per video (cached server-side alongside captions so hover/tap
 * word lookups are instantaneous on desktop and mobile).
 */
export async function generateWatchWordGlosses(params: {
  language: Language;
  words: PreprocessedWatchWordInput[];
  uiLocale?: UiLocale;
}): Promise<PreprocessedWatchWordGloss[]> {
  if (!isOpenRouterConfigured() || params.words.length === 0) {
    return [];
  }

  const targetLang = params.language === "JP" ? "Japanese" : "French";
  const levelRule =
    params.language === "JP"
      ? 'Set "lv" to approximate JLPT level ("N5", "N4", "N3", "N2", "N1", or "" if proper noun or unclear), "b" to dictionary form, and "r" to hiragana reading ("" if already kana-only).'
      : 'Set "lv" to approximate CEFR level ("A1", "A2", "B1", "B2", "C1", "C2", or "" if proper noun or unclear), "b" to dictionary lemma (include un/une for nouns, infinitive for verbs), and "r" to "".';

  const BATCH_SIZE = 60;
  const batches: PreprocessedWatchWordInput[][] = [];
  for (let i = 0; i < params.words.length; i += BATCH_SIZE) {
    batches.push(params.words.slice(i, i + BATCH_SIZE));
  }

  const validLevels =
    params.language === "JP"
      ? new Set(["N5", "N4", "N3", "N2", "N1"])
      : new Set(["A1", "A2", "B1", "B2", "C1", "C2"]);

  const batchResults = await Promise.all(
    batches.map(async (batch) => {
      try {
        const raw = await callOpenRouter({
          model: getFlashModel(),
          surface: "dictionary",
          uiLocale: params.uiLocale,
          jsonMode: true,
          maxTokens: 6144,
          timeoutMs: 50_000,
          system: [
            `You are a concise ${targetLang} dictionary helper preprocessing subtitle words for instant hover tooltips.`,
            `For every item in "words", return its dictionary form and direct everyday 1-5 word meaning in English ("en") and natural Brazilian Portuguese ("pt", bridging directly from ${targetLang}, never literally from English) matching how the word is used in "ctx".`,
            levelRule,
            CLEAN_TYPOGRAPHY_RULE,
            'Return strict JSON only: {"glosses": [{"w": string, "b": string, "r": string, "en": string, "pt": string, "lv": string}]}. Keep "w" identical to the input word.',
          ].join(" "),
          user: JSON.stringify({
            language: params.language,
            words: batch.map((item) => ({
              w: item.word,
              ...(item.readingHint ? { r: item.readingHint } : {}),
              ctx: item.sampleSentence,
            })),
          }),
        });

        const parsed = parseAiJsonOrThrow<{ glosses?: unknown }>(raw, {
          surface: "dictionary",
          uiLocale: params.uiLocale,
        });
        if (!Array.isArray(parsed.glosses)) return [] as PreprocessedWatchWordGloss[];

        const out: PreprocessedWatchWordGloss[] = [];
        for (const row of parsed.glosses) {
          if (!row || typeof row !== "object") continue;
          const obj = row as Record<string, unknown>;
          const w = typeof obj.w === "string" ? obj.w.trim() : "";
          const b = typeof obj.b === "string" ? obj.b.trim() : "";
          const r = typeof obj.r === "string" ? obj.r.trim() : "";
          const en = typeof obj.en === "string" ? normalizeCardDefinition(obj.en.trim()) : "";
          const pt = typeof obj.pt === "string" ? normalizeCardDefinition(obj.pt.trim()) : "";
          const lvRaw = typeof obj.lv === "string" ? obj.lv.trim().toUpperCase() : "";
          if (!w || (!en && !pt)) continue;
          out.push({
            word: w.toLowerCase(),
            baseWord: b || w,
            ...(params.language === "JP" && r ? { reading: r } : {}),
            meaningEn: en || pt,
            meaningPt: pt || en,
            ...(validLevels.has(lvRaw) ? { level: lvRaw } : {}),
          });
        }
        return out;
      } catch {
        return [] as PreprocessedWatchWordGloss[];
      }
    })
  );

  const deduped = new Map<string, PreprocessedWatchWordGloss>();
  for (const list of batchResults) {
    for (const item of list) {
      if (!deduped.has(item.word)) {
        deduped.set(item.word, item);
      }
    }
  }
  return Array.from(deduped.values());
}

function buildTranslatableCardSnapshot(item: StudyItem): {
  context: Record<string, unknown>;
  fields: Record<string, unknown>;
} {
  const p = item.payload as unknown as Record<string, unknown>;
  if (item.exerciseType === "vocab" || item.exerciseType === "kanji_read") {
    return {
      context: {
        word: typeof p.word === "string" ? p.word : "",
        reading: typeof p.reading === "string" ? p.reading : "",
        ...(typeof p.exampleSentence === "string" && p.exampleSentence
          ? { exampleSentence: p.exampleSentence }
          : {}),
      },
      fields: {
        ...(typeof p.meaning === "string" && p.meaning ? { meaning: p.meaning } : {}),
        ...(typeof p.exampleEnglish === "string" && p.exampleEnglish
          ? { exampleEnglish: p.exampleEnglish }
          : {}),
        ...(typeof p.askHint === "string" && p.askHint ? { askHint: p.askHint } : {}),
      },
    };
  }

  if (item.exerciseType === "cloze") {
    const variants = Array.isArray(p.variants)
      ? (p.variants as Array<Record<string, unknown>>).map((v) => ({
          ...(typeof v.cue === "string" && v.cue ? { cue: v.cue } : {}),
          ...(typeof v.explanation === "string" && v.explanation
            ? { explanation: v.explanation }
            : {}),
          ...(typeof v.askHint === "string" && v.askHint ? { askHint: v.askHint } : {}),
        }))
      : undefined;
    return {
      context: {
        sentence: `${typeof p.before === "string" ? p.before : ""}[${typeof p.answerDisplay === "string" ? p.answerDisplay : ""}]${typeof p.after === "string" ? p.after : ""}`,
        ...(typeof p.baseVerb === "string" && p.baseVerb ? { baseVerb: p.baseVerb } : {}),
      },
      fields: {
        ...(typeof p.cue === "string" && p.cue ? { cue: p.cue } : {}),
        ...(typeof p.explanation === "string" && p.explanation
          ? { explanation: p.explanation }
          : {}),
        ...(typeof p.askHint === "string" && p.askHint ? { askHint: p.askHint } : {}),
        ...(variants && variants.length > 0 ? { variants } : {}),
      },
    };
  }

  if (item.exerciseType === "nuance") {
    const options = Array.isArray(p.options)
      ? (p.options as Array<Record<string, unknown>>)
      : [];
    const variants = Array.isArray(p.variants)
      ? (p.variants as Array<Record<string, unknown>>).map((v) => ({
          ...(typeof v.prompt === "string" && v.prompt ? { prompt: v.prompt } : {}),
          ...(typeof v.askHint === "string" && v.askHint ? { askHint: v.askHint } : {}),
          optionExplanations: Array.isArray(v.options)
            ? (v.options as Array<Record<string, unknown>>).map((o) =>
                typeof o.explanation === "string" ? o.explanation : ""
              )
            : [],
        }))
      : undefined;
    return {
      context: {
        options: options.map((o) => ({
          text: typeof o.text === "string" ? o.text : "",
          correct: Boolean(o.correct),
        })),
      },
      fields: {
        ...(typeof p.prompt === "string" && p.prompt ? { prompt: p.prompt } : {}),
        ...(typeof p.askHint === "string" && p.askHint ? { askHint: p.askHint } : {}),
        optionExplanations: options.map((o) =>
          typeof o.explanation === "string" ? o.explanation : ""
        ),
        ...(variants && variants.length > 0 ? { variants } : {}),
      },
    };
  }

  if (item.exerciseType === "produce" || item.exerciseType === "transform") {
    const variants = Array.isArray(p.variants)
      ? (p.variants as Array<Record<string, unknown>>).map((v) => ({
          ...(typeof v.cue === "string" && v.cue ? { cue: v.cue } : {}),
          ...(typeof v.placeholder === "string" && v.placeholder
            ? { placeholder: v.placeholder }
            : {}),
          ...(typeof v.explanation === "string" && v.explanation
            ? { explanation: v.explanation }
            : {}),
          ...(typeof v.askHint === "string" && v.askHint ? { askHint: v.askHint } : {}),
        }))
      : undefined;
    return {
      context: {
        ...(typeof p.sourceSentence === "string" && p.sourceSentence
          ? { sourceSentence: p.sourceSentence }
          : {}),
        ...(typeof p.patternHint === "string" && p.patternHint
          ? { patternHint: p.patternHint }
          : {}),
        ...(typeof p.sampleAnswer === "string" && p.sampleAnswer
          ? { sampleAnswer: p.sampleAnswer }
          : {}),
      },
      fields: {
        ...(typeof p.cue === "string" && p.cue ? { cue: p.cue } : {}),
        ...(typeof p.placeholder === "string" && p.placeholder
          ? { placeholder: p.placeholder }
          : {}),
        ...(typeof p.explanation === "string" && p.explanation
          ? { explanation: p.explanation }
          : {}),
        ...(typeof p.askHint === "string" && p.askHint ? { askHint: p.askHint } : {}),
        ...(variants && variants.length > 0 ? { variants } : {}),
      },
    };
  }

  return { context: {}, fields: {} };
}

export async function translateStudyCardToPt(params: {
  language: Language;
  targetLocale?: UiLocale;
  item?: StudyItem;
  contextHint?: {
    word?: string;
    reading?: string;
    exampleSentence?: string;
    builtInMeaning?: string;
  };
  customOverrideMeaning?: string;
}): Promise<{
  itemPatch?: Record<string, unknown>;
  customOverrideMeaning?: string;
}> {
  const targetLocale: UiLocale = params.targetLocale === "en" ? "en" : "pt";
  const isToEn = targetLocale === "en";
  if (!isOpenRouterConfigured()) {
    throw new AiUpstreamError(
      isToEn
        ? "AI translation is not configured on this server."
        : "A tradução com IA não está configurada neste servidor."
    );
  }

  const targetName = params.language === "FR" ? "French" : "Japanese";
  const snapshot = !isToEn && params.item ? buildTranslatableCardSnapshot(params.item) : null;

  const userPayload: Record<string, unknown> = {
    targetLanguage: params.language,
    ...(snapshot
      ? { context: snapshot.context, item: snapshot.fields }
      : params.contextHint
        ? { context: params.contextHint }
        : {}),
    ...(params.customOverrideMeaning?.trim()
      ? { customOverrideMeaning: params.customOverrideMeaning.trim() }
      : {}),
  };

  const systemPrompt = isToEn
    ? [
        `You translate a learner-authored Brazilian Portuguese definition on a ${targetName} study card into natural, concise English.`,
        `Bridge directly from the ${targetName} context into idiomatic English, never stiff word-for-word Portuguese calques.`,
        `CRITICAL: Keep any quoted ${targetName} words, kanji, kana, or grammar snippets verbatim (do not translate target-language quotes).`,
        "Preserve every nuance, parenthetical usage note, register label (formal, casual, polite, colloquial), and intentional line break in customOverrideMeaning.",
        "Keep vocab definitions concise and natural in English, separating multiple senses with commas.",
        CLEAN_TYPOGRAPHY_RULE,
        'Return strict JSON: {"customOverrideMeaning": string}.',
      ].join(" ")
    : [
        `You translate learner-facing English text on a ${targetName} study card into natural, calm Brazilian Portuguese (PT-BR).`,
        params.language === "FR"
          ? "Bridge directly from the French context into idiomatic Brazilian Portuguese (subjuntivo, imperfeito, mais-que-perfeito, gênero), never stiff word-for-word English calques."
          : "Bridge directly from the Japanese context into idiomatic Brazilian Portuguese, never stiff word-for-word English calques.",
        `CRITICAL: Keep any quoted ${targetName} words, kanji, kana, or grammar snippets inside explanations verbatim (do not translate target-language quotes).`,
        "Preserve every nuance, parenthetical usage note, register label (formal, informal, coloquial, educado), and intentional line break in customOverrideMeaning.",
        "For vocab definitions (meaning and customOverrideMeaning), keep them concise and natural in Brazilian Portuguese, separating multiple senses with commas.",
        "If optionExplanations or variants are provided, return arrays with the EXACT same length and order as the input.",
        CLEAN_TYPOGRAPHY_RULE,
        'Return strict JSON matching the input keys present: {"item"?: object, "customOverrideMeaning"?: string}.',
      ].join(" ");

  const raw = await callOpenRouter({
    model: getFastModel(),
    surface: snapshot ? "docs_sync" : "dictionary",
    uiLocale: targetLocale,
    system: systemPrompt,
    user: JSON.stringify(userPayload),
    jsonMode: true,
    maxTokens: 1200,
    timeoutMs: 18_000,
  });

  const parsed = parseAiJsonOrThrow<{
    item?: unknown;
    customOverrideMeaning?: unknown;
  }>(raw, {
    surface: snapshot ? "docs_sync" : "dictionary",
    uiLocale: targetLocale,
  });

  const itemPatch =
    !isToEn && parsed.item && typeof parsed.item === "object" && !Array.isArray(parsed.item)
      ? (parsed.item as Record<string, unknown>)
      : undefined;
  const translatedOverride =
    typeof parsed.customOverrideMeaning === "string" && parsed.customOverrideMeaning.trim()
      ? normalizeCardDefinition(parsed.customOverrideMeaning.trim())
      : undefined;

  return {
    ...(itemPatch ? { itemPatch } : {}),
    ...(translatedOverride ? { customOverrideMeaning: translatedOverride } : {}),
  };
}




