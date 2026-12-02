/**
 * Offline Curriculum Seed Extractor (Track A)
 *
 * Renders targeted textbook PDF pages (Minna no Nihongo I & II Translation & Notes,
 * Basic Kanji Book Vol. 1, Défi 1 & 2 Livre) via `pdftoppm`, sends crisp page PNGs to
 * OpenRouter Vision (`OPENROUTER_FAST_MODEL`) for structured JSON extraction, and writes
 * verified curriculum JSON to `data/private/extracted/`.
 *
 * Usage:
 *   OPENROUTER_API_KEY=... pnpm seed:extract -- --pdf ./data/raw/mnn2_trans.pdf --track mnn --pages 14-67
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

interface CliArgs {
  pdf: string;
  track: "mnn" | "bkb" | "defi";
  fromPage: number;
  toPage: number;
}

function parseArgs(): CliArgs {
  const args = process.argv.slice(2);
  const get = (flag: string) => {
    const idx = args.indexOf(flag);
    return idx >= 0 ? args[idx + 1] : undefined;
  };
  const pdf = get("--pdf");
  const track = (get("--track") ?? "mnn") as CliArgs["track"];
  const range = get("--pages") ?? "1-5";
  const [f, t] = range.split("-").map((n) => Number.parseInt(n, 10));

  if (!pdf || Number.isNaN(f) || Number.isNaN(t)) {
    console.error("Usage: pnpm seed:extract -- --pdf <path.pdf> --track <mnn|bkb|defi> --pages <start-end>");
    process.exit(1);
  }
  return { pdf, track, fromPage: f, toPage: t };
}

async function extractPageWithVision(pngPath: string, track: CliArgs["track"]) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("Set OPENROUTER_API_KEY in .env.local before running vision extraction.");
  }
  const base64 = fs.readFileSync(pngPath).toString("base64");
  const model = process.env.OPENROUTER_FAST_MODEL ?? "google/gemini-2.5-flash";

  const promptByTrack: Record<CliArgs["track"], string> = {
    mnn: "Extract the new Vocabulary table at the start of this Minna no Nihongo lesson (word in kanji/kana, hiragana reading, English meaning, verb group) and any Grammatical Notes as strict JSON: { lesson: number, vocab: [{ word, reading, meaning }], grammar: [{ pattern, explanation }] }.",
    bkb: "Extract each Basic Kanji Book kanji entry and its real compound words (never isolated single-kanji cards) as strict JSON: { lesson: number, kanji: [{ char, strokeCount, compounds: [{ word, reading, meaning }] }] }.",
    defi: "Extract the Défi Unité lexique words/expressions and grammar points with concise English glosses as strict JSON: { unit: string, vocab: [{ word, meaning }], grammar: [{ pattern, explanation }] }.",
  };

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: promptByTrack[track] },
            { type: "image_url", image_url: { url: `data:image/png;base64,${base64}` } },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenRouter Vision failed (${res.status}): ${await res.text()}`);
  }
  const json = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return JSON.parse(json.choices?.[0]?.message?.content ?? "{}");
}

async function main() {
  const { pdf, track, fromPage, toPage } = parseArgs();
  const cacheDir = path.resolve("scripts/seed/.cache", track);
  const outDir = path.resolve("data/private/extracted");
  fs.mkdirSync(cacheDir, { recursive: true });
  fs.mkdirSync(outDir, { recursive: true });

  console.log(`Rendering ${pdf} pages ${fromPage}-${toPage} via pdftoppm...`);
  execFileSync("pdftoppm", [
    "-png",
    "-r",
    "130",
    "-f",
    String(fromPage),
    "-l",
    String(toPage),
    pdf,
    path.join(cacheDir, "page"),
  ]);

  const pngs = fs
    .readdirSync(cacheDir)
    .filter((f) => f.endsWith(".png"))
    .sort();

  const results = [];
  for (const file of pngs) {
    console.log(`Extracting ${file}...`);
    const data = await extractPageWithVision(path.join(cacheDir, file), track);
    results.push({ page: file, data });
  }

  const outPath = path.join(outDir, `${track}_${fromPage}_${toPage}.json`);
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
  console.log(`Saved ${results.length} extracted pages to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
