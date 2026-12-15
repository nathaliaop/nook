import { timingSafeEqual } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { parseAdminEmails } from "@/lib/supabase/ai-auth";

export type KoreaderCardLanguage = string;

const koreaderContextSchema = z.object({
  before: z.string().nullable(),
  highlight: z.string().nullable(),
  after: z.string().nullable(),
  sentence: z.string(),
});

const STRICT_ISO_DATETIME_RE =
  /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,9})?)?(Z|[z]|[+-](\d{2})(?::?(\d{2}))?)$/;

function isValidIsoDateTime(val: string): boolean {
  const m = STRICT_ISO_DATETIME_RE.exec(val);
  if (!m) return false;
  const [, datePart, hhStr, mmStr, ssStr, , tzHhStr, tzMmStr] = m;
  if (datePart.startsWith("0000-")) return false;
  const day = new Date(`${datePart}T00:00:00Z`);
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== datePart) return false;
  const hh = Number(hhStr);
  const mm = Number(mmStr);
  const ss = ssStr !== undefined ? Number(ssStr) : 0;
  if (hh > 23 || mm > 59 || ss > 59) return false;
  if (tzHhStr !== undefined && Number(tzHhStr) > 15) return false;
  if (tzMmStr !== undefined && Number(tzMmStr) > 59) return false;
  const normalizedForParse = val
    .replace(" ", "T")
    .replace(/([+-]\d{2})$/, "$1:00")
    .replace(/([+-]\d{2})(\d{2})$/, "$1:$2");
  return !Number.isNaN(Date.parse(normalizedForParse));
}

const isoDateTimeStringSchema = z
  .string()
  .min(1)
  .refine(isValidIsoDateTime, {
    message: "looked_up_at must be a valid ISO-8601 timestamp",
  });

export const koreaderCardUpsertSchema = z.object({
  external_id: z.string().trim().min(1),
  word: z.string().trim().min(1),
  language: z.string().trim().nullable().optional(),
  context: koreaderContextSchema.nullable().optional(),
  book: z.string().nullable().optional(),
  looked_up_at: isoDateTimeStringSchema,
  source: z.string().trim().min(1),
});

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
    example?: string | null;
    native_definition?: string | null;
    surface_word?: string | null;
  } | null;
  book: string | null;
  looked_up_at: string;
  source: string;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

// Canonical BCP 47 (RFC 5646): primary language (2-3 letters) + optional 4-letter script + optional 2-letter region
const BCP47_RE = /^([a-z]{2,3})(?:[-_]([a-z]{4}))?(?:[-_]([a-z]{2}))?$/i;
const JAPANESE_SCRIPT_RE = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/;

// Characters uniquely Portuguese vs French (French never uses ã, õ, á, í, ó, ú)
const PORTUGUESE_UNIQUE_RE = /[ãõáíóúÃÕÁÍÓÚ]/;
// Characters uniquely French vs Portuguese (Portuguese never uses è, ë, ï, ù, û, ü, œ, æ)
const FRENCH_UNIQUE_RE = /[èëïùûüÿœæÈËÏÙÛÜŸŒÆ]/;
const FRENCH_ELISION_RE = /\b(?:l|d|qu|n|j|c|s|m|t)['’][a-zàâæçéèêëîïôœùûüÿ]/i;
// Shared Latin accents used in both French and Portuguese
const SHARED_ROMANCE_ACCENT_RE = /[àâçéêôÀÂÇÉÊÔ]/;

const PORTUGUESE_STOPWORDS = new Set([
  "não",
  "nao",
  "uma",
  "uns",
  "umas",
  "para",
  "com",
  "por",
  "como",
  "mais",
  "mas",
  "dos",
  "das",
  "nos",
  "nas",
  "seu",
  "sua",
  "seus",
  "suas",
  "isso",
  "isto",
  "ele",
  "ela",
  "eles",
  "elas",
  "você",
  "voce",
  "está",
  "esta",
  "estão",
  "era",
  "foi",
  "são",
  "sao",
  "também",
  "tambem",
  "muito",
  "pelo",
  "pela",
  "pelos",
  "pelas",
  "entre",
  "sobre",
  "quando",
  "onde",
  "quem",
  "sem",
  "aos",
  "há",
  "já",
  "só",
  "até",
  "ate",
  "num",
  "numa",
  "que",
  "de",
  "do",
  "da",
  "em",
  "no",
  "na",
  "os",
  "as",
]);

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
  "chez",
  "dont",
  "vers",
  "très",
]);

const ENGLISH_STOPWORDS = new Set([
  "the",
  "and",
  "that",
  "with",
  "was",
  "were",
  "have",
  "had",
  "has",
  "this",
  "from",
  "they",
  "their",
  "would",
  "could",
  "should",
  "about",
  "which",
  "there",
  "been",
  "into",
  "your",
  "just",
  "what",
  "when",
  "where",
  "she",
  "his",
  "her",
  "not",
  "are",
  "but",
  "for",
  "you",
  "all",
  "can",
  "out",
  "who",
  "him",
  "its",
  "our",
  "than",
  "then",
  "them",
  "will",
  "because",
]);

/**
 * Normalize an incoming BCP 47 (RFC 5646) language tag to canonical casing:
 * lowercase language + optional Titlecase 4-letter script + optional UPPERCASE 2-letter region
 * (e.g. "en", "fr", "ja", "pt", "pt-BR", "en-US", "zh-Hans").
 * Also maps legacy "jp" alias to canonical ISO 639-1 "ja".
 */
export function parseIncomingLanguage(
  raw: string | null | undefined
): { ok: true; language: KoreaderCardLanguage | null } | { ok: false; error: string } {
  if (raw === undefined || raw === null) {
    return { ok: true, language: null };
  }
  const normalized = raw.trim();
  if (!normalized) {
    return { ok: true, language: null };
  }
  const match = BCP47_RE.exec(normalized);
  if (!match) {
    return {
      ok: false,
      error: `Invalid BCP 47 language tag "${raw}". Expected e.g. "en", "pt", "pt-BR", "fr", or "ja".`,
    };
  }
  const rawLang = match[1].toLowerCase();
  const lang = rawLang === "jp" ? "ja" : rawLang;
  const parts = [lang];
  if (match[2]) {
    parts.push(match[2][0].toUpperCase() + match[2].slice(1).toLowerCase());
  }
  if (match[3]) {
    parts.push(match[3].toUpperCase());
  }
  return { ok: true, language: parts.join("-") };
}

function tokenizeLatinWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-zàâæçéèêëîïôœùûüÿãõáíóú]+/i)
    .filter(Boolean);
}

/**
 * Lightweight deterministic language inference when the exporter omits language.
 * Returns canonical BCP 47 codes: "ja", "pt", "fr", or "en" (default when ambiguous).
 */
export function inferKoreaderCardLanguage(input: {
  word: string;
  contextSentence?: string | null;
  book?: string | null;
}): KoreaderCardLanguage {
  const primaryText = [input.word, input.contextSentence ?? ""].join(" ");
  if (JAPANESE_SCRIPT_RE.test(primaryText)) {
    return "ja";
  }
  if (input.book && JAPANESE_SCRIPT_RE.test(input.book)) {
    return "ja";
  }

  let ptScore = 0;
  let frScore = 0;
  let enScore = 0;

  if (PORTUGUESE_UNIQUE_RE.test(primaryText)) {
    ptScore += 4;
  }
  if (FRENCH_UNIQUE_RE.test(primaryText)) {
    frScore += 4;
  }
  if (FRENCH_ELISION_RE.test(primaryText)) {
    frScore += 3;
  }

  const tokens = tokenizeLatinWords(primaryText);
  const ptHits = new Set<string>();
  const frHits = new Set<string>();
  const enHits = new Set<string>();

  for (const token of tokens) {
    if (PORTUGUESE_STOPWORDS.has(token)) ptHits.add(token);
    if (FRENCH_STOPWORDS.has(token)) frHits.add(token);
    if (ENGLISH_STOPWORDS.has(token)) enHits.add(token);
  }

  ptScore += ptHits.size * 2;
  frScore += frHits.size * 2;
  enScore += enHits.size * 2;

  // Book title is a weak tie-breaker only (never overrides clear sentence evidence)
  if (input.book) {
    if (PORTUGUESE_UNIQUE_RE.test(input.book)) ptScore += 1;
    if (FRENCH_UNIQUE_RE.test(input.book) || FRENCH_ELISION_RE.test(input.book)) frScore += 1;
  }

  // If sentence has clear English evidence, do not let a lone loanword accent flip it
  if (enScore >= ptScore && enScore >= frScore && enScore > 0) {
    return "en";
  }
  if (ptScore > frScore && ptScore > enScore) {
    return "pt-BR";
  }
  if (frScore > ptScore && frScore > enScore) {
    return "fr";
  }

  // Fallback for single-word lookups with no context sentence
  if (SHARED_ROMANCE_ACCENT_RE.test(input.word) && enScore === 0) {
    if (/ç(?:ão|ões)$/i.test(input.word)) {
      return "pt-BR";
    }
    if (input.book && PORTUGUESE_UNIQUE_RE.test(input.book)) {
      return "pt-BR";
    }
    return "fr";
  }

  return "en";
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

  const orderedAdmins = Array.from(adminEmails);
  const primaryAdmin = orderedAdmins[0];
  const matchedByEmail = new Map<string, string>();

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
      if (email && adminEmails.has(email) && !matchedByEmail.has(email)) {
        if (email === primaryAdmin) {
          return { ok: true, userId: user.id };
        }
        matchedByEmail.set(email, user.id);
      }
    }
    if (users.length < perPage) break;
    page += 1;
  }

  for (const email of orderedAdmins) {
    const userId = matchedByEmail.get(email);
    if (userId) {
      return { ok: true, userId };
    }
  }

  return {
    ok: false,
    status: 503,
    error: "No Supabase user found matching ADMIN_EMAILS.",
  };
}
