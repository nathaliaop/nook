/**
 * Private Supabase Storage MNN Kaiwa Audio Uploader
 *
 * Uploads local Minna no Nihongo Kaiwa MP3 files into the private Supabase Storage
 * bucket (`mnn-audio`) under canonical keys `kaiwa/mnn-01.mp3` .. `kaiwa/mnn-50.mp3`.
 *
 * Never commit copyrighted MP3s into Git — keep source audio files in a gitignored
 * folder such as `data/raw/audios/` and pass it via `--dir` or default path.
 *
 * Usage:
 *   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... pnpm audio:upload
 *   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... pnpm audio:upload -- --dir ./data/raw/audios
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const BUCKET_NAME = "mnn-audio";

function parseLessonNumberFromFilename(filename: string): number | null {
  // Supports explicit `mnn-33.mp3` / `kaiwa-33.mp3` / `L33.mp3`
  const explicit = filename.match(/(?:mnn[-_]?|kaiwa[-_]?|lesson[-_]?|l)(\d{1,2})\.mp3$/i);
  if (explicit) {
    const n = Number(explicit[1]);
    if (n >= 1 && n <= 50) return n;
  }

  // Supports Minna no Nihongo Shokyu II sequential 3-track layout where track 2 per lesson is Kaiwa:
  // e.g. minna_shokyu_2_002.mp3 -> L26, 005 -> L27, ..., 023 -> L33
  const shokyu2 = filename.match(/shokyu[_-]?2[_-](\d{3})\.mp3$/i);
  if (shokyu2) {
    const track = Number(shokyu2[1]);
    if (track >= 2 && (track - 2) % 3 === 0) {
      const lesson = 26 + (track - 2) / 3;
      if (lesson >= 26 && lesson <= 50) return lesson;
    }
  }

  return null;
}

function collectMp3Files(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectMp3Files(full));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".mp3")) {
      results.push(full);
    }
  }
  return results.sort();
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.");
    process.exit(1);
  }

  const dirFlagIdx = process.argv.indexOf("--dir");
  const audioDir =
    dirFlagIdx !== -1 && process.argv[dirFlagIdx + 1]
      ? path.resolve(process.argv[dirFlagIdx + 1])
      : path.resolve("data/raw/audios");

  const files = collectMp3Files(audioDir);
  if (files.length === 0) {
    console.error(`No .mp3 files found under ${audioDir}. Place MNN Kaiwa MP3s there or pass --dir <path>.`);
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey);

  // Ensure private bucket exists
  const { data: buckets } = await supabase.storage.listBuckets();
  const exists = buckets?.some((b) => b.id === BUCKET_NAME);
  if (!exists) {
    const { error: createErr } = await supabase.storage.createBucket(BUCKET_NAME, {
      public: false,
      allowedMimeTypes: ["audio/mpeg", "audio/mp3", "audio/mp4"],
      fileSizeLimit: 10 * 1024 * 1024,
    });
    if (createErr) throw createErr;
    console.log(`Created private Storage bucket "${BUCKET_NAME}".`);
  }

  let uploaded = 0;
  let skipped = 0;

  for (const filePath of files) {
    const base = path.basename(filePath);
    const lessonNum = parseLessonNumberFromFilename(base);
    if (!lessonNum) {
      skipped += 1;
      continue;
    }

    const storageKey = `kaiwa/mnn-${String(lessonNum).padStart(2, "0")}.mp3`;
    const buffer = fs.readFileSync(filePath);

    const { error } = await supabase.storage.from(BUCKET_NAME).upload(storageKey, buffer, {
      contentType: "audio/mpeg",
      upsert: true,
    });
    if (error) {
      console.error(`Failed uploading ${base} -> ${storageKey}:`, error.message);
      continue;
    }
    uploaded += 1;
    console.log(`Uploaded ${base} -> ${BUCKET_NAME}/${storageKey}`);
  }

  console.log(`Done. Uploaded ${uploaded} Kaiwa tracks (skipped ${skipped} non-Kaiwa MP3s).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
