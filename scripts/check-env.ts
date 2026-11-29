/**
 * Verify `.env.local` configuration for Supabase, OpenRouter, and Google Docs sync.
 * Run via: pnpm env:check
 */
import fs from "node:fs";
import path from "node:path";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return false;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
  return true;
}

async function main() {
  const hasFile = loadEnvLocal();
  console.log(hasFile ? "✓ Found .env.local" : "ℹ No .env.local found (reading process.env)");

  const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supaAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const supaService = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const openrouterKey = process.env.OPENROUTER_API_KEY;

  if (!supaUrl || supaUrl.includes("your-project-ref") || !supaAnon) {
    console.log("✗ Supabase: NOT configured (running in Local Mode)");
  } else {
    try {
      const res = await fetch(`${supaUrl}/rest/v1/curriculum_units?select=id&limit=1`, {
        headers: {
          apikey: supaAnon,
          Authorization: `Bearer ${supaAnon}`,
        },
      });
      if (res.ok) {
        console.log("✓ Supabase: Connected & `curriculum_units` table reachable");
      } else {
        const text = await res.text();
        console.log(`⚠ Supabase reachable, but query returned ${res.status}: ${text.slice(0, 140)}`);
      }
    } catch (err) {
      console.log(`✗ Supabase connection failed: ${err instanceof Error ? err.message : String(err)}`);
    }
    console.log(
      supaService && !supaService.includes("your-service")
        ? "✓ Supabase Service Role Key: set (ready for pnpm seed:db)"
        : "ℹ Supabase Service Role Key: not set (needed only for pnpm seed:db)"
    );
  }

  if (!openrouterKey || openrouterKey.includes("your-key")) {
    console.log("✗ OpenRouter: NOT configured (using deterministic local AI fallbacks)");
  } else {
    try {
      const res = await fetch("https://openrouter.ai/api/v1/auth/key", {
        headers: { Authorization: `Bearer ${openrouterKey}` },
      });
      if (res.ok) {
        console.log("✓ OpenRouter: API key verified");
      } else {
        console.log(`✗ OpenRouter key check failed (HTTP ${res.status})`);
      }
    } catch (err) {
      console.log(`✗ OpenRouter request failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  const docs = [
    "GOOGLE_DOC_FR_TEACHER_ID",
    "GOOGLE_DOC_JP_TEACHER_ACTIVE_ID",
    "GOOGLE_DOC_JP_PERSONAL_ID",
    "GOOGLE_DOC_FR_PERSONAL_ID",
  ].filter((k) => Boolean(process.env[k]));
  console.log(`ℹ Google Docs configured: ${docs.length}/4`);
}

main();
