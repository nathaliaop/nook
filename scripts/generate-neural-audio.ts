/**
 * One-command generator and Supabase Storage uploader for nook's cached neural .mp3 audio.
 *
 * Generates static .mp3 clips via Edge TTS (`pip install edge-tts`, 100% free) for:
 *   1. All curated Listening cards (listening/<lang>/<itemId>-v<idx>.mp3)
 *   2. All curated Graded Reading chapters (reading/<lang>/<readingId>/ch-<idx>.mp3)
 *
 * Usage examples:
 *   npx tsx scripts/generate-neural-audio.ts --dry-run
 *   npx tsx scripts/generate-neural-audio.ts --only listening --upload
 *   npx tsx scripts/generate-neural-audio.ts --lang jp --upload
 *
 * Env vars:
 *   - For --upload: NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
 */

import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { createClient } from "@supabase/supabase-js";
import { SEED_STUDY_ITEMS } from "../src/data/curriculum-seed";
import { GRADED_READINGS } from "../src/data/graded-reading";
import { stripInlineRuby } from "../src/data/seed-helpers";
import type { Language, ListenPayload } from "../src/types/nook";

const execFileAsync = promisify(execFile);
const BUCKET = "nook-audio";

const EDGE_TTS_VOICE_JP = "ja-JP-NanamiNeural";
const EDGE_TTS_VOICE_FR = "fr-FR-DeniseNeural";

interface AudioJob {
  kind: "listening" | "reading";
  language: Language;
  objectKey: string;
  text: string;
}

function getListeningKey(language: Language, itemId: string, variantIndex: number): string {
  const safeId = itemId.replace(/[^a-zA-Z0-9_-]/g, "_");
  return `listening/${language.toLowerCase()}/${safeId}-v${variantIndex}.mp3`;
}

function getReadingKey(language: Language, readingId: string, chapterIndex: number): string {
  const safeId = readingId.replace(/[^a-zA-Z0-9_-]/g, "_");
  return `reading/${language.toLowerCase()}/${safeId}/ch-${chapterIndex}.mp3`;
}

function collectJobs(opts: {
  only?: "listening" | "reading";
  lang?: Language;
  limit?: number;
}): AudioJob[] {
  const jobs: AudioJob[] = [];

  if (!opts.only || opts.only === "listening") {
    for (const item of SEED_STUDY_ITEMS) {
      if (item.exerciseType !== "listen") continue;
      if (opts.lang && item.language !== opts.lang) continue;
      const payload = item.payload as ListenPayload;
      for (let vIdx = 0; vIdx < payload.variants.length; vIdx++) {
        const variant = payload.variants[vIdx];
        const cleanText =
          item.language === "JP" ? stripInlineRuby(variant.audioText) : variant.audioText.trim();
        if (!cleanText) continue;
        jobs.push({
          kind: "listening",
          language: item.language,
          objectKey: getListeningKey(item.language, item.id, vIdx),
          text: cleanText,
        });
      }
    }
  }

  if (!opts.only || opts.only === "reading") {
    for (const reading of GRADED_READINGS) {
      if (reading.origin === "custom") continue;
      if (opts.lang && reading.language !== opts.lang) continue;
      for (let chIdx = 0; chIdx < reading.chapters.length; chIdx++) {
        const ch = reading.chapters[chIdx];
        const paragraphs = ch.paragraphs
          .map((p) => (reading.language === "JP" ? stripInlineRuby(p.text) : p.text.trim()))
          .filter(Boolean);
        if (paragraphs.length === 0) continue;
        // Double newline creates a gentle narrative breath between paragraphs
        const joined = paragraphs.join("\n\n");
        jobs.push({
          kind: "reading",
          language: reading.language,
          objectKey: getReadingKey(reading.language, reading.id, chIdx),
          text: joined,
        });
      }
    }
  }

  return typeof opts.limit === "number" && opts.limit > 0 ? jobs.slice(0, opts.limit) : jobs;
}

async function synthesizeEdge(job: AudioJob, outPath: string): Promise<void> {
  const voice = job.language === "JP" ? EDGE_TTS_VOICE_JP : EDGE_TTS_VOICE_FR;
  const rate = job.language === "JP" ? "-6%" : "-4%";

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await execFileAsync("edge-tts", [
    "--voice",
    voice,
    "--rate",
    rate,
    "--text",
    job.text,
    "--write-media",
    outPath,
  ]);
}

function parseArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx === -1) return undefined;
  return process.argv[idx + 1];
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const upload = process.argv.includes("--upload");
  const force = process.argv.includes("--force");
  const onlyRaw = parseArg("--only");
  const only =
    onlyRaw === "listening" || onlyRaw === "reading" ? onlyRaw : undefined;
  const langRaw = parseArg("--lang")?.toUpperCase();
  const lang = langRaw === "JP" || langRaw === "FR" ? (langRaw as Language) : undefined;
  const limitRaw = parseArg("--limit");
  const limit = limitRaw ? Number(limitRaw) : undefined;
  const outDir = path.resolve(parseArg("--out") ?? ".cache/nook-audio");

  const jobs = collectJobs({ only, lang, limit });
  const listeningCount = jobs.filter((j) => j.kind === "listening").length;
  const readingCount = jobs.filter((j) => j.kind === "reading").length;
  const totalChars = jobs.reduce((acc, j) => acc + j.text.length, 0);

  console.log(
    `[nook-audio] ${jobs.length} clips (${listeningCount} listening variants, ${readingCount} reading chapters), ~${totalChars.toLocaleString()} chars, provider=edge`
  );

  if (dryRun) {
    for (const sample of jobs.slice(0, 8)) {
      console.log(`  - ${sample.objectKey} (${sample.text.length} chars)`);
    }
    if (jobs.length > 8) console.log(`  ... and ${jobs.length - 8} more`);
    return;
  }

  let supabase: ReturnType<typeof createClient> | null = null;
  if (upload) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceKey) {
      throw new Error(
        "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for --upload"
      );
    }
    supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
  }

  let generated = 0;
  let uploaded = 0;
  let skipped = 0;

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    const localPath = path.join(outDir, job.objectKey);

    if (!force && fs.existsSync(localPath) && fs.statSync(localPath).size > 0) {
      skipped += 1;
    } else {
      await synthesizeEdge(job, localPath);
      generated += 1;
    }

    if (supabase) {
      const fileBuf = fs.readFileSync(localPath);
      const { error } = await supabase.storage.from(BUCKET).upload(job.objectKey, fileBuf, {
        contentType: "audio/mpeg",
        cacheControl: "31536000",
        upsert: force,
      });
      if (error && !/already exists|duplicate/i.test(error.message)) {
        throw new Error(`Upload failed for ${job.objectKey}: ${error.message}`);
      }
      if (!error) uploaded += 1;
    }

    if ((i + 1) % 10 === 0 || i + 1 === jobs.length) {
      console.log(
        `[nook-audio] progress ${i + 1}/${jobs.length} (generated=${generated}, skipped=${skipped}, uploaded=${uploaded})`
      );
    }
  }
}

main().catch((err) => {
  console.error("[nook-audio] error:", err);
  process.exit(1);
});
