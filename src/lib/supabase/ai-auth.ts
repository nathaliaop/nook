import { NextResponse } from "next/server";
import type { UiLocale } from "@/types/nook";
import { createSupabaseServerClient } from "./server";

export function extractUiLocale(raw: unknown): UiLocale | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const value = (raw as { uiLocale?: unknown }).uiLocale;
  return value === "pt" ? "pt" : value === "en" ? "en" : undefined;
}

/**
 * Parse comma-, semicolon-, or whitespace-separated email addresses from ALLOWED_AI_EMAILS.
 * Fail-closed: if unset or blank, returns an empty set so NO ONE can call OpenRouter.
 */
export function parseAllowedAiEmails(raw: string | undefined): Set<string> {
  if (!raw) return new Set();
  const entries = raw
    .split(/[\s,;]+/)
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.length > 0 && e.includes("@"));
  return new Set(entries);
}

/**
 * Pure check for unit testing & server routes.
 * Strict default-deny: blank/missing allowlist always returns false.
 */
export function isEmailAllowedForAi(
  email: string | null | undefined,
  rawAllowlist: string | undefined
): boolean {
  if (!email) return false;
  const allowlist = parseAllowedAiEmails(rawAllowlist);
  if (allowlist.size === 0) return false;
  return allowlist.has(email.trim().toLowerCase());
}

/**
 * Parse comma-, semicolon-, or whitespace-separated owner/admin emails from ADMIN_EMAILS.
 * Fail-closed: if unset or blank, returns an empty set so no one gets admin privileges.
 */
export function parseAdminEmails(raw: string | undefined): Set<string> {
  return parseAllowedAiEmails(raw);
}

/**
 * Pure check for admin-only privileges (personal Google Docs sync, AI Credits wallet).
 * Strict default-deny: blank/missing ADMIN_EMAILS always returns false.
 */
export function isEmailAdmin(
  email: string | null | undefined,
  rawAdminEmails: string | undefined
): boolean {
  if (!email) return false;
  const admins = parseAdminEmails(rawAdminEmails);
  if (admins.size === 0) return false;
  return admins.has(email.trim().toLowerCase());
}

/**
 * Whether either ADMIN_EMAILS or ALLOWED_AI_EMAILS has at least one configured email.
 */
export function hasCloudAllowlistConfigured(
  rawAdminEmails: string | undefined,
  rawAllowedAiEmails: string | undefined
): boolean {
  return (
    parseAdminEmails(rawAdminEmails).size > 0 ||
    parseAllowedAiEmails(rawAllowedAiEmails).size > 0
  );
}

/**
 * Strict default-deny check for invited cloud accounts (ADMIN_EMAILS ∪ ALLOWED_AI_EMAILS).
 */
export function isEmailAllowedForCloud(
  email: string | null | undefined,
  rawAdminEmails: string | undefined,
  rawAllowedAiEmails: string | undefined
): boolean {
  return (
    isEmailAdmin(email, rawAdminEmails) ||
    isEmailAllowedForAi(email, rawAllowedAiEmails)
  );
}

/**
 * Server-side cloud access gate: when ADMIN_EMAILS or ALLOWED_AI_EMAILS is configured
 * (as in production), only listed emails are allowed; when neither env var is set
 * (e.g. local dev / self-hosted instances without allowlists), any authenticated user is allowed.
 */
export function isCloudUserAllowed(
  email: string | null | undefined,
  rawAdminEmails: string | undefined = process.env.ADMIN_EMAILS,
  rawAllowedAiEmails: string | undefined = process.env.ALLOWED_AI_EMAILS
): boolean {
  if (!hasCloudAllowlistConfigured(rawAdminEmails, rawAllowedAiEmails)) {
    return true;
  }
  return isEmailAllowedForCloud(email, rawAdminEmails, rawAllowedAiEmails);
}

export type AiAuthResult =
  | {
      allowed: true;
      email: string;
      userId: string;
      isAdmin: boolean;
      userMetadata?: Record<string, unknown>;
    }
  | { allowed: false; response: NextResponse };

/**
 * Require a verified Supabase session whose email is explicitly listed in ALLOWED_AI_EMAILS.
 * If ALLOWED_AI_EMAILS is unset or empty, all AI requests are denied (fail-closed).
 */
export async function requireAllowedAiUser(uiLocale?: UiLocale): Promise<AiAuthResult> {
  const isPt = uiLocale === "pt";
  const allowlistRaw = process.env.ALLOWED_AI_EMAILS;
  const allowlist = parseAllowedAiEmails(allowlistRaw);

  if (allowlist.size === 0) {
    return {
      allowed: false,
      response: NextResponse.json(
        {
          error: isPt
            ? "Os recursos de IA estão desativados no momento."
            : "AI features are currently disabled on this instance.",
        },
        { status: 403 }
      ),
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      allowed: false,
      response: NextResponse.json(
        {
          error: isPt
            ? "Entre na sua conta para usar os recursos de IA."
            : "Sign in to use AI features.",
        },
        { status: 401 }
      ),
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return {
      allowed: false,
      response: NextResponse.json(
        {
          error: isPt
            ? "Entre na sua conta em Ajustes para usar o tutor e a correção com IA."
            : "Please sign in (Settings) to use AI tutor and essay grading.",
        },
        { status: 401 }
      ),
    };
  }

  if (!isEmailAllowedForAi(user.email, allowlistRaw)) {
    return {
      allowed: false,
      response: NextResponse.json(
        {
          error: isPt
            ? "Os recursos de IA estão disponíveis apenas por convite no momento."
            : "AI features are currently invite-only on this instance.",
        },
        { status: 403 }
      ),
    };
  }

  return {
    allowed: true,
    email: user.email,
    userId: user.id,
    isAdmin: isEmailAdmin(user.email, process.env.ADMIN_EMAILS),
    userMetadata: (user.user_metadata ?? undefined) as
      | Record<string, unknown>
      | undefined,
  };
}
