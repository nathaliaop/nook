import crypto from "node:crypto";
import { toHiragana, isRomaji } from "wanakana";

export interface DocBlock {
  hash: string;
  sectionLabel?: string; // e.g. DD/MM for FR teacher doc
  text: string;
}

/**
 * Deterministic SHA-256 block hash for incremental diffing across sparse-date Docs
 * (like the Japanese teacher & personal notes).
 */
export function hashBlock(text: string): string {
  return crypto
    .createHash("sha256")
    .update(text.trim().replace(/\s+/g, " "))
    .digest("hex")
    .slice(0, 16);
}

/**
 * Split a French teacher doc by DD/MM session date markers and return only new/changed blocks.
 */
export function diffFrenchDateBlocks(
  rawText: string,
  previouslySyncedHashes: Set<string>
): DocBlock[] {
  const lines = rawText.split(/\r?\n/);
  const blocks: DocBlock[] = [];
  let currentDate = "undated";
  let buffer: string[] = [];

  const flush = () => {
    const joined = buffer.join("\n").trim();
    if (joined.length > 0) {
      const hash = hashBlock(`${currentDate}:${joined}`);
      if (!previouslySyncedHashes.has(hash)) {
        blocks.push({ hash, sectionLabel: currentDate, text: joined });
      }
    }
    buffer = [];
  };

  for (const line of lines) {
    const trimmed = line.trim().replace(/^\*\*|\*\*$/g, "");
    if (/^\d{2}\/\d{2}(?:\/\d{2,4})?$/.test(trimmed)) {
      flush();
      currentDate = trimmed;
    } else {
      buffer.push(line);
    }
  }
  flush();
  return blocks;
}

/**
 * Split sparse-date Japanese teacher or personal notes into logical paragraph chunks
 * and return only blocks whose hash hasn't been synced yet.
 */
export function diffParagraphBlocks(
  rawText: string,
  previouslySyncedHashes: Set<string>
): DocBlock[] {
  const chunks = rawText
    .split(/(?:\r?\n\s*){2,}/)
    .map((c) => c.trim())
    .filter((c) => c.length >= 4);

  const unseen: DocBlock[] = [];
  for (const chunk of chunks) {
    const hash = hashBlock(chunk);
    if (!previouslySyncedHashes.has(hash)) {
      unseen.push({ hash, text: chunk });
    }
  }
  return unseen;
}

export interface NormalizedPersonalLine {
  original: string;
  readingKana: string;
  rawGloss: string;
}

/**
 * Parse shorthand personal notes like `mimau - visitar doente` into hiragana reading + raw gloss
 * ready for LLM enrichment (kanji + English gloss + example sentence).
 */
export function normalizePersonalJpLine(line: string): NormalizedPersonalLine | null {
  const match = line.trim().match(/^([a-zA-Z\s'-]+?)(?:\s+-\s+|\s*[–—:=]\s*)(.+)$/);
  if (!match) return null;
  const term = match[1].trim();
  const gloss = match[2].trim();
  if (!isRomaji(term.replace(/\s+/g, ""))) return null;
  return {
    original: line.trim(),
    readingKana: toHiragana(term),
    rawGloss: gloss,
  };
}
