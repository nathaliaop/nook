import { createSign } from "node:crypto";

export const GOOGLE_DOCS_READONLY_SCOPE = "https://www.googleapis.com/auth/documents.readonly";
export const GOOGLE_CLOUD_PLATFORM_SCOPE = "https://www.googleapis.com/auth/cloud-platform";
const GOOGLE_OAUTH_TOKEN_URL = "https://oauth2.googleapis.com/token";

export interface GoogleServiceAccountCredentials {
  clientEmail: string;
  privateKey: string;
}

function normalizePrivateKey(raw: string): string {
  return raw.replace(/\\n/g, "\n").trim();
}

function tryParseServiceAccountJson(raw: string): GoogleServiceAccountCredentials | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const candidates = [trimmed];
  if (!trimmed.startsWith("{")) {
    try {
      const decoded = Buffer.from(trimmed, "base64").toString("utf8").trim();
      if (decoded.startsWith("{")) candidates.push(decoded);
    } catch {
      // Not valid base64
    }
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as {
        client_email?: unknown;
        private_key?: unknown;
      };
      if (
        typeof parsed.client_email === "string" &&
        parsed.client_email.includes("@") &&
        typeof parsed.private_key === "string" &&
        parsed.private_key.includes("PRIVATE KEY")
      ) {
        return {
          clientEmail: parsed.client_email.trim(),
          privateKey: normalizePrivateKey(parsed.private_key),
        };
      }
    } catch {
      // Ignore malformed JSON candidate
    }
  }
  return null;
}

/**
 * Load Google Service Account credentials from env vars.
 * Supports either:
 * - GOOGLE_SERVICE_ACCOUNT_JSON (raw JSON string or base64-encoded key JSON), or
 * - GOOGLE_SERVICE_ACCOUNT_EMAIL + GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY.
 */
export function parseServiceAccountCredentials(
  env: Record<string, string | undefined> = process.env
): GoogleServiceAccountCredentials | null {
  if (env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    const fromJson = tryParseServiceAccountJson(env.GOOGLE_SERVICE_ACCOUNT_JSON);
    if (fromJson) return fromJson;
  }

  const email = env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const key = env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
    ? normalizePrivateKey(env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY)
    : "";

  if (email && email.includes("@") && key.includes("PRIVATE KEY")) {
    return { clientEmail: email, privateKey: key };
  }
  return null;
}

export function isGoogleServiceAccountConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  return parseServiceAccountCredentials(env) !== null;
}

function toBase64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

/**
 * Create a signed RS256 JWT assertion for Google OAuth2 Service Account token exchange.
 */
export function createServiceAccountJwt(
  creds: GoogleServiceAccountCredentials,
  scope: string = GOOGLE_DOCS_READONLY_SCOPE,
  nowSec: number = Math.floor(Date.now() / 1000)
): string {
  const header = toBase64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = toBase64Url(
    JSON.stringify({
      iss: creds.clientEmail,
      scope,
      aud: GOOGLE_OAUTH_TOKEN_URL,
      iat: nowSec,
      exp: nowSec + 3600,
    })
  );
  const signingInput = `${header}.${payload}`;
  const signer = createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  const signature = toBase64Url(signer.sign(creds.privateKey));
  return `${signingInput}.${signature}`;
}

/**
 * Exchange a Service Account JWT for a short-lived Google OAuth2 access token.
 */
export async function fetchGoogleServiceAccountAccessToken(
  scope: string = GOOGLE_DOCS_READONLY_SCOPE,
  env: Record<string, string | undefined> = process.env
): Promise<string> {
  const creds = parseServiceAccountCredentials(env);
  if (!creds) {
    throw new Error("Google Service Account credentials are not configured.");
  }

  const assertion = createServiceAccountJwt(creds, scope);
  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion,
  });

  const res = await fetch(GOOGLE_OAUTH_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    throw new Error(`Google Service Account token request failed (${res.status}).`);
  }

  const json = (await res.json()) as { access_token?: unknown };
  if (typeof json.access_token !== "string" || !json.access_token) {
    throw new Error("Google Service Account token response missing access_token.");
  }

  return json.access_token;
}
