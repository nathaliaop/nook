import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "./server";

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

export type AiAuthResult =
  | { allowed: true; email: string; userId: string }
  | { allowed: false; response: NextResponse };

/**
 * Require a verified Supabase session whose email is explicitly listed in ALLOWED_AI_EMAILS.
 * If ALLOWED_AI_EMAILS is unset or empty, all AI requests are denied (fail-closed).
 */
export async function requireAllowedAiUser(): Promise<AiAuthResult> {
  const allowlistRaw = process.env.ALLOWED_AI_EMAILS;
  const allowlist = parseAllowedAiEmails(allowlistRaw);

  if (allowlist.size === 0) {
    return {
      allowed: false,
      response: NextResponse.json(
        { error: "AI features are currently disabled on this instance." },
        { status: 403 }
      ),
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      allowed: false,
      response: NextResponse.json(
        { error: "Sign in to use AI features." },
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
        { error: "Please sign in (Settings) to use AI tutor and essay grading." },
        { status: 401 }
      ),
    };
  }

  if (!isEmailAllowedForAi(user.email, allowlistRaw)) {
    return {
      allowed: false,
      response: NextResponse.json(
        { error: "AI features are currently invite-only on this instance." },
        { status: 403 }
      ),
    };
  }

  return { allowed: true, email: user.email, userId: user.id };
}
