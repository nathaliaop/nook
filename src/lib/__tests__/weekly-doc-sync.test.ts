import { createVerify, generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  createServiceAccountJwt,
  GOOGLE_DOCS_READONLY_SCOPE,
  isGoogleServiceAccountConfigured,
  parseServiceAccountCredentials,
} from "@/lib/google-service-account";
import {
  findWeeklyDocSyncTargetForEmail,
  resolveWeeklyDocSyncTargets,
} from "@/lib/doc-sync-runner";

describe("Google Service Account & weekly Docs sync config", () => {
  it("parses Service Account credentials from raw JSON, base64 JSON, or split email + PEM key", () => {
    const fakeKey = "-----BEGIN PRIVATE KEY-----\\nABC\\n-----END PRIVATE KEY-----";
    const jsonPayload = JSON.stringify({
      client_email: "nook-sync@my-project.iam.gserviceaccount.com",
      private_key: fakeKey,
    });

    const fromRaw = parseServiceAccountCredentials({ GOOGLE_SERVICE_ACCOUNT_JSON: jsonPayload });
    expect(fromRaw?.clientEmail).toBe("nook-sync@my-project.iam.gserviceaccount.com");
    expect(fromRaw?.privateKey).toContain("\nABC\n");

    const fromB64 = parseServiceAccountCredentials({
      GOOGLE_SERVICE_ACCOUNT_JSON: Buffer.from(jsonPayload, "utf8").toString("base64"),
    });
    expect(fromB64?.clientEmail).toBe("nook-sync@my-project.iam.gserviceaccount.com");

    const fromSplit = parseServiceAccountCredentials({
      GOOGLE_SERVICE_ACCOUNT_EMAIL: "nook-sync@my-project.iam.gserviceaccount.com",
      GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: fakeKey,
    });
    expect(fromSplit?.clientEmail).toBe("nook-sync@my-project.iam.gserviceaccount.com");
    expect(fromSplit?.privateKey).toContain("\nABC\n");

    expect(isGoogleServiceAccountConfigured({})).toBe(false);
    expect(isGoogleServiceAccountConfigured({ GOOGLE_SERVICE_ACCOUNT_JSON: "{}" })).toBe(false);
  });

  it("signs a cryptographically valid RS256 JWT assertion with the Service Account private key", () => {
    const { privateKey, publicKey } = generateKeyPairSync("rsa", {
      modulusLength: 2048,
      publicKeyEncoding: { type: "spki", format: "pem" },
      privateKeyEncoding: { type: "pkcs8", format: "pem" },
    });

    const nowSec = 1_764_500_000;
    const jwt = createServiceAccountJwt(
      { clientEmail: "nook-sync@test.iam.gserviceaccount.com", privateKey },
      GOOGLE_DOCS_READONLY_SCOPE,
      nowSec
    );

    const parts = jwt.split(".");
    expect(parts).toHaveLength(3);
    const [headerB64, payloadB64, sigB64] = parts;

    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      iss: string;
      scope: string;
      aud: string;
      iat: number;
      exp: number;
    };
    expect(payload.iss).toBe("nook-sync@test.iam.gserviceaccount.com");
    expect(payload.scope).toBe(GOOGLE_DOCS_READONLY_SCOPE);
    expect(payload.iat).toBe(nowSec);
    expect(payload.exp).toBe(nowSec + 3600);

    const verifier = createVerify("RSA-SHA256");
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();
    expect(verifier.verify(publicKey, Buffer.from(sigB64, "base64url"))).toBe(true);
  });

  it("enforces fail-closed ALLOWED_AI_EMAILS and supports per-user Doc overrides in WEEKLY_DOC_SYNC_CONFIG", () => {
    const baseEnv = {
      ALLOWED_AI_EMAILS: "owner@example.com, friend@example.com",
      GOOGLE_DOC_FR_TEACHER_ID: "doc-fr-owner",
      GOOGLE_DOC_JP_TEACHER_ACTIVE_ID: "doc-jp-owner",
    };

    // 1) Owner-only setup via WEEKLY_DOC_SYNC_EMAILS
    const ownerOnly = resolveWeeklyDocSyncTargets({
      ...baseEnv,
      WEEKLY_DOC_SYNC_EMAILS: "owner@example.com, intruder@example.com",
    });
    expect(ownerOnly).toHaveLength(1);
    expect(ownerOnly[0].email).toBe("owner@example.com");
    expect(ownerOnly[0].docIds).toEqual({
      fr_teacher: "doc-fr-owner",
      jp_teacher: "doc-jp-owner",
    });

    // 2) Adding an allowlisted friend later with their own Doc IDs via WEEKLY_DOC_SYNC_CONFIG
    const multiUser = resolveWeeklyDocSyncTargets({
      ...baseEnv,
      WEEKLY_DOC_SYNC_EMAILS: "owner@example.com",
      WEEKLY_DOC_SYNC_CONFIG: JSON.stringify([
        { email: "friend@example.com", docs: { jp_teacher: "doc-jp-friend" } },
        { email: "not-allowed@example.com", docs: { jp_teacher: "doc-jp-denied" } },
      ]),
    });
    expect(multiUser).toHaveLength(2);
    expect(findWeeklyDocSyncTargetForEmail("FRIEND@example.com", {
      ...baseEnv,
      WEEKLY_DOC_SYNC_CONFIG: JSON.stringify([
        { email: "friend@example.com", docs: { jp_teacher: "doc-jp-friend" } },
      ]),
    })?.docIds).toEqual({ jp_teacher: "doc-jp-friend" });

    // 3) Blank ALLOWED_AI_EMAILS always fails closed
    expect(
      resolveWeeklyDocSyncTargets({
        ALLOWED_AI_EMAILS: "",
        GOOGLE_DOC_FR_TEACHER_ID: "doc-fr-owner",
        WEEKLY_DOC_SYNC_EMAILS: "owner@example.com",
      })
    ).toEqual([]);
  });

  it("evaluates customizable weekly auto-sync day & hour in Brasília time without double-syncing", async () => {
    const {
      DEFAULT_WEEKLY_DOC_SYNC_SCHEDULE,
      getBrasiliaDayOfWeek,
      sanitizeWeeklyDocSyncSchedule,
      shouldRunWeeklyDocSyncNow,
    } = await import("@/lib/doc-sync-schedule");

    // 2026-12-02 is Wednesday; 12:00 BRT === 15:00 UTC
    const wedNoonBrt = new Date("2026-12-02T15:00:00Z");
    const wedEveningBrt = new Date("2026-12-02T21:00:00Z"); // 18:00 BRT
    const thuNoonBrt = new Date("2026-12-03T15:00:00Z");

    expect(getBrasiliaDayOfWeek(wedNoonBrt)).toBe(3); // Wednesday
    expect(DEFAULT_WEEKLY_DOC_SYNC_SCHEDULE).toEqual({ enabled: true, dayOfWeek: 3, hourBrt: 12 });

    // Default schedule triggers Wednesday 12:00 BRT, not Wednesday 18:00 BRT, not Thursday
    expect(shouldRunWeeklyDocSyncNow(undefined, wedNoonBrt)).toBe(true);
    expect(shouldRunWeeklyDocSyncNow(undefined, wedEveningBrt)).toBe(false);
    expect(shouldRunWeeklyDocSyncNow(undefined, thuNoonBrt)).toBe(false);

    // Custom schedule (Wed 18:00 BRT) matches hourly at 18:00 BRT and skips if already synced today
    const custom = sanitizeWeeklyDocSyncSchedule({ enabled: true, dayOfWeek: 3, hourBrt: 18 });
    expect(shouldRunWeeklyDocSyncNow(custom, wedEveningBrt)).toBe(true);
    expect(
      shouldRunWeeklyDocSyncNow(custom, wedEveningBrt, {
        lastSyncedAt: "2026-12-02T15:05:00Z", // earlier same BRT day
      })
    ).toBe(false);

    // Daily Vercel Hobby fallback matches day-of-week regardless of hour
    expect(shouldRunWeeklyDocSyncNow(custom, wedNoonBrt, { matchHour: false })).toBe(true);

    // Disabled schedule never runs
    expect(
      shouldRunWeeklyDocSyncNow({ enabled: false, dayOfWeek: 3, hourBrt: 12 }, wedNoonBrt)
    ).toBe(false);
  });
});
