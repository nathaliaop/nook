import { timingSafeEqual } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { parseAdminEmails } from "@/lib/supabase/ai-auth";

export type KoreaderCardLanguage = "EN" | "FR" | "JP";

const koreaderDefinitionSchema = z.object({
  part_of_speech: z.string().nullable(),
  text: z.string(),
});

const koreaderContextSchema = z.object({
  before: z.string().nullable(),
  highlight: z.string().nullable(),
  after: z.string().nullable(),
  sentence: z.string(),
});

const isoDateTimeStringSchema = z
  .string()
  .min(1)
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "looked_up_at must be a valid ISO-8601 timestamp",
  });

export const koreaderCardUpsertSchema = z.object({
  external_id: z.string().trim().min(1),
  word: z.string().trim().min(1),
  language: z.string().trim().nullable().optional(),
  definition: z.string().nullable(),
  definitions: z.array(koreaderDefinitionSchema),
  phonetic: z.string().nullable(),
  context: koreaderContextSchema.nullable(),
  book: z.string().nullable(),
  looked_up_at: isoDateTimeStringSchema,
  source: z.string().trim().min(1),
});

export type KoreaderCardUpsertPayload = z.infer<typeof koreaderCardUpsertSchema>;

export interface KoreaderCardRow {
  id: string;
  user_id: string;
  external_id: string;
  word: string;
  language: KoreaderCardLanguage;
  language_locked: boolean;
  definition: string | null;
  definitions: Array<{ part_of_speech: string | null; text: string }>;
  phonetic: string | null;
  context: {
    before: string | null;
    highlight: string | null;
    after: string | null;
    sentence: string;
  } | null;
  book: string | null;
  looked_up_at: string;
  source: string;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

const JAPANESE_SCRIPT_RE = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/;
const FRENCH_DIACRITICS_RE = /[àâæçéèêëîïôœùûüÿÀÂÆÇÉÈÊËÎÏÔŒÙÛÜŸ]/;
const FRENCH_ELISION_RE = /\b(?:l|d|qu|n|j|c|s|m|t)['’][a-zàâæçéèêëîïôœùûüÿ]/i;
const FRENCH_STOPWORDS = new Set([
  "le",
  "la",
  "les",
  "des",
  "une",
  "un",
  "dans",
  "avec",
  "est",
  "sont",
  "pour",
  "qui",
  "que",
  "pas",
  "sur",
  "mais",
  "au",
  "aux",
  "du",
  "ce",
  "cette",
  "ces",
  "son",
  "sa",
  "ses",
  "nous",
  "vous",
  "ils",
  "elles",
  "et",
  "ou",
  "ne",
  "plus",
  "tout",
  "tous",
  "comme",
  "elle",
  "il",
]);

/**
 * Normalize an incoming ISO 639-1 (or internal) language code.
 * Returns null when omitted or blank, and "invalid" when unrecognized.
 */
export function parseIncomingLanguage(
  raw: string | null | undefined
): { ok: true; language: KoreaderCardLanguage | null } | { ok: false; error: string } {
  if (raw === undefined || raw === null) {
    return { ok: true, language: null };
  }
  const normalized = raw.trim().toLowerCase();
  if (!normalized) {
    return { ok: true, language: null };
  }
  if (normalized === "en" || normalized.startsWith("en-")) {
    return { ok: true, language: "EN" };
  }
  if (normalized === "fr" || normalized.startsWith("fr-")) {
    return { ok: true, language: "FR" };
  }
  if (normalized === "ja" || normalized === "jp" || normalized.startsWith("ja-")) {
    return { ok: true, language: "JP" };
  }
  return {
    ok: false,
    error: `Unsupported language code "${raw}". Expected "en", "fr", or "ja".`,
  };
}

/**
 * Lightweight deterministic language inference when the exporter omits language.
 * Prioritizes Japanese script, then French diacritics/elisions/stopwords, defaulting to EN.
 */
export function inferKoreaderCardLanguage(input: {
  word: string;
  contextSentence?: string | null;
  book?: string | null;
}): KoreaderCardLanguage {
  const primaryText = [input.word, input.contextSentence ?? ""].join(" ");
  if (JAPANESE_SCRIPT_RE.test(primaryText)) {
    return "JP";
  }
  if (input.book && JAPANESE_SCRIPT_RE.test(input.book)) {
    return "JP";
  }

  if (FRENCH_DIACRITICS_RE.test(primaryText) || FRENCH_ELISION_RE.test(primaryText)) {
    return "FR";
  }

  const sentence = input.contextSentence ?? "";
  if (sentence.trim().length > 0) {
    const tokens = sentence
      .toLowerCase()
      .split(/[^a-zàâæçéèêëîïôœùûüÿ]+/i)
      .filter(Boolean);
    const matchedFrench = new Set<string>();
    for (const token of tokens) {
      if (FRENCH_STOPWORDS.has(token)) {
        matchedFrench.add(token);
      }
    }
    if (matchedFrench.size >= 2) {
      return "FR";
    }
  }

  if (input.book && FRENCH_DIACRITICS_RE.test(input.book)) {
    return "FR";
  }

  return "EN";
}

export function decodeExternalIdParam(raw: string): string | null {
  try {
    const decoded = decodeURIComponent(raw).trim();
    return decoded.length > 0 ? decoded : null;
  } catch {
    return null;
  }
}

export type BearerAuthResult =
  | { ok: true }
  | { ok: false; status: 401 | 503; error: string };

/**
 * Validate static Bearer token using constant-time comparison.
 * Never logs the token value.
 */
export function verifyVocabSyncBearerToken(
  req: Request,
  expectedToken: string | undefined = process.env.VOCAB_SYNC_API_TOKEN
): BearerAuthResult {
  const expected = expectedToken?.trim();
  if (!expected) {
    return {
      ok: false,
      status: 503,
      error: "VOCAB_SYNC_API_TOKEN is not configured.",
    };
  }

  const authHeader = req.headers.get("authorization") ?? "";
  const prefix = "Bearer ";
  if (!authHeader.startsWith(prefix)) {
    return { ok: false, status: 401, error: "unauthorized" };
  }

  const provided = authHeader.slice(prefix.length).trim();
  if (!provided) {
    return { ok: false, status: 401, error: "unauthorized" };
  }

  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");
  if (expectedBuf.length !== providedBuf.length || !timingSafeEqual(expectedBuf, providedBuf)) {
    return { ok: false, status: 401, error: "unauthorized" };
  }

  return { ok: true };
}

export function createSupabaseAdminClient(): SupabaseClient | null {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!supabaseUrl || !serviceRoleKey) return null;
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Resolve the primary admin Supabase user_id from ADMIN_EMAILS (fail-closed).
 */
export async function resolveAdminUserId(
  admin: SupabaseClient,
  rawAdminEmails: string | undefined = process.env.ADMIN_EMAILS
): Promise<{ ok: true; userId: string } | { ok: false; status: number; error: string }> {
  const adminEmails = parseAdminEmails(rawAdminEmails);
  if (adminEmails.size === 0) {
    return {
      ok: false,
      status: 503,
      error: "ADMIN_EMAILS is not configured.",
    };
  }

  let page = 1;
  const perPage = 200;
  while (page <= 25) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) {
      return {
        ok: false,
        status: 500,
        error: "Failed to look up target admin user.",
      };
    }
    const users = data?.users ?? [];
    for (const user of users) {
      const email = user.email?.trim().toLowerCase();
      if (email && adminEmails.has(email)) {
        return { ok: true, userId: user.id };
      }
    }
    if (users.length < perPage) break;
    page += 1;
  }

  return {
    ok: false,
    status: 503,
    error: "No Supabase user found matching ADMIN_EMAILS.",
  };
}
