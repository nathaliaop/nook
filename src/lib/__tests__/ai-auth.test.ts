import { describe, expect, it } from "vitest";
import {
  isEmailAdmin,
  isEmailAllowedForAi,
  parseAdminEmails,
  parseAllowedAiEmails,
} from "@/lib/supabase/ai-auth";

describe("Strict fail-closed ALLOWED_AI_EMAILS allowlist", () => {
  it("denies everyone when ALLOWED_AI_EMAILS is undefined or blank", () => {
    expect(parseAllowedAiEmails(undefined).size).toBe(0);
    expect(parseAllowedAiEmails("").size).toBe(0);
    expect(parseAllowedAiEmails("   , ;  ").size).toBe(0);

    expect(isEmailAllowedForAi("alice@example.com", undefined)).toBe(false);
    expect(isEmailAllowedForAi("alice@example.com", "")).toBe(false);
    expect(isEmailAllowedForAi("alice@example.com", "   ")).toBe(false);
  });

  it("allows only explicitly listed emails (case-insensitive, trimmed)", () => {
    const env = " Alice@Example.com, bob@test.org ; charlie@school.edu ";
    expect(isEmailAllowedForAi("alice@example.com", env)).toBe(true);
    expect(isEmailAllowedForAi("BOB@TEST.ORG", env)).toBe(true);
    expect(isEmailAllowedForAi("charlie@school.edu", env)).toBe(true);

    expect(isEmailAllowedForAi("stranger@example.com", env)).toBe(false);
    expect(isEmailAllowedForAi(null, env)).toBe(false);
    expect(isEmailAllowedForAi("", env)).toBe(false);
  });

  it("enforces fail-closed ADMIN_EMAILS parsing", () => {
    expect(parseAdminEmails(undefined).size).toBe(0);
    expect(isEmailAdmin("owner@example.com", undefined)).toBe(false);
    expect(isEmailAdmin("owner@example.com", "")).toBe(false);
    expect(isEmailAdmin("Owner@Example.com", "owner@example.com")).toBe(true);
    expect(isEmailAdmin("friend@example.com", "owner@example.com")).toBe(false);
  });
});
