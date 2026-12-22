import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildPastedReadingItem } from "@/lib/custom-readings";
import { normalizeCardDefinition } from "@/lib/typography";

const SRC_ROOT = path.resolve(process.cwd(), "src");

function collectSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "__tests__") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx|json)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

/**
 * Check whether every em dash or Japanese double-dash in a story text string is
 * strictly a dialogue marker (French leading dialogue turn `— ...` or Japanese
 * interrupted speech inside dialogue quotes `「...――」` / `『...――』`).
 */
function hasOnlyDialogueDashesInStoryLine(rel: string, line: string): boolean {
  const isStoryDataFile = /^src\/data\/graded-readings.*\.(ts|json)$/.test(rel);
  if (!isStoryDataFile) return false;

  const strRe = /"((?:\\.|[^"\\])*)"/g;
  let match: RegExpExecArray | null;
  let sawDash = false;
  while ((match = strRe.exec(line)) !== null) {
    const val = match[1];
    if (!val.includes("—") && !val.includes("――")) continue;
    sawDash = true;

    // Strip allowed Japanese dialogue double-dashes inside 「...」 or 『...』
    let remaining = val.replace(/[「『][^」』]*[」』]/g, (quote) =>
      quote.replaceAll("――", "")
    );
    // Strip allowed French dialogue-turn em dashes at start of string or after \n / «
    remaining = remaining.replace(/(^|\\n|«\s*)—(?=\s)/g, "$1");

    if (remaining.includes("—") || remaining.includes("――")) {
      return false;
    }
  }
  return sawDash;
}

describe("Typography style guard: avoid em dashes, semicolons, middle dots, and user-facing ampersands", () => {
  const files = collectSourceFiles(SRC_ROOT);

  it("contains zero prose em dashes or Japanese double-dashes (allowing genuine story dialogue dashes)", () => {
    const allowedRegexFiles = new Set([
      "src/lib/doc-sync.ts",
      "src/lib/reading-helpers.ts",
    ]);
    const violations: string[] = [];

    for (const file of files) {
      const rel = path.relative(process.cwd(), file);
      const lines = fs.readFileSync(file, "utf-8").split("\n");
      lines.forEach((line, idx) => {
        const trimmed = line.trim();
        if (
          trimmed.startsWith("//") ||
          trimmed.startsWith("*") ||
          trimmed.startsWith("/*") ||
          trimmed.startsWith("{/*")
        ) {
          return;
        }
        if (!line.includes("—") && !line.includes("――")) return;
        // Allow regex character classes that parse incoming user-pasted text
        if (allowedRegexFiles.has(rel) && /\/.*—.*\//.test(line)) return;
        // Allow genuine spoken dialogue dashes inside reading story files
        if (hasOnlyDialogueDashesInStoryLine(rel, line)) return;
        violations.push(`${rel}:${idx + 1} ${trimmed.slice(0, 120)}`);
      });
    }

    expect(violations).toEqual([]);
  });

  it("allows genuine dialogue dashes in story files while still rejecting prose or UI em dashes", () => {
    // Allowed: French dialogue turn and Japanese interrupted speech inside quotes
    expect(
      hasOnlyDialogueDashesInStoryLine(
        "src/data/graded-readings-fr.ts",
        'text: "— Bonjour, dit-elle doucement.",'
      )
    ).toBe(true);
    expect(
      hasOnlyDialogueDashesInStoryLine(
        "src/data/graded-readings-jp.ts",
        'text: "「待って――まだ行かないで」と彼は言った。",'
      )
    ).toBe(true);

    // Rejected: mid-sentence prose em dash in a story, or any em dash in UI files
    expect(
      hasOnlyDialogueDashesInStoryLine(
        "src/data/graded-readings-fr.ts",
        'text: "Il hésita — puis ouvrit la porte.",'
      )
    ).toBe(false);
    expect(
      hasOnlyDialogueDashesInStoryLine(
        "src/i18n/en.ts",
        'label: "— Bonjour",'
      )
    ).toBe(false);
  });

  it("keeps external user-pasted texts in Desk Read completely untouched", () => {
    const externalText =
      "— Bonjour ; c'est un texte externe & authentique · intact.\n\n「待って――」と彼女は言った。";
    const item = buildPastedReadingItem({
      language: "FR",
      title: "Extrait original",
      rawText: externalText,
    });
    expect(item.chapters[0].paragraphs[0].text).toBe(
      "— Bonjour ; c'est un texte externe & authentique · intact."
    );
    expect(item.chapters[0].paragraphs[1].text).toBe("「待って――」と彼女は言った。");
  });

  it("contains zero user-facing semicolons inside prose string literals", () => {
    const allowedRegexFiles = new Set(["src/lib/formation-drill.ts"]);
    const technicalTokens = [
      "charset=",
      "text/",
      "audio/",
      "application/",
      "data:",
      "&#",
      "&amp;",
      "&nbsp;",
      "base64;",
      "max-age=",
      "s-maxage=",
      "font-size",
      "color:",
      "display:",
      "width:",
      "height:",
      "http://",
      "https://",
    ];
    const strRe = /"((?:\\.|[^"\\])*)"/g;
    const violations: string[] = [];

    for (const file of files) {
      const rel = path.relative(process.cwd(), file);
      if (allowedRegexFiles.has(rel)) continue;
      const lines = fs.readFileSync(file, "utf-8").split("\n");
      lines.forEach((line, idx) => {
        const trimmed = line.trim();
        if (
          trimmed.startsWith("//") ||
          trimmed.startsWith("*") ||
          trimmed.startsWith("/*") ||
          trimmed.startsWith("{/*")
        ) {
          return;
        }
        if (!line.includes(";") || !line.includes('"')) return;
        strRe.lastIndex = 0;
        let match: RegExpExecArray | null;
        while ((match = strRe.exec(line)) !== null) {
          const val = match[1];
          if (!val.includes(";")) continue;
          if (technicalTokens.some((tok) => val.includes(tok))) continue;
          violations.push(`${rel}:${idx + 1} ${val.slice(0, 120)}`);
        }
      });
    }

    expect(violations).toEqual([]);
  });

  it("contains zero user-facing ampersands in strings", () => {
    const violations: string[] = [];

    for (const file of files) {
      const rel = path.relative(process.cwd(), file);
      const lines = fs.readFileSync(file, "utf-8").split("\n");
      lines.forEach((line, idx) => {
        const trimmed = line.trim();
        if (
          trimmed.startsWith("//") ||
          trimmed.startsWith("*") ||
          trimmed.startsWith("/*") ||
          trimmed.startsWith("{/*")
        ) {
          return;
        }
        if (!line.includes("&")) return;

        // Strip code operators, bitwise ops, HTML entities, TS intersections, and URL query strings
        const cleaned = line
          .replaceAll("&&", "")
          .replace(/&\s*0x[0-9a-fA-F]+/g, "")
          .replace(/&(?:amp|lt|gt|nbsp|quot);/g, "");

        if (/(?:as |interface |type |:\s*[A-Za-z0-9_<>\[\]|\s]+\s*&\s*[{A-Z])/.test(cleaned)) {
          return;
        }
        if (/(?:mailto:|https?:\/\/|searchParams|\?[^"'`]*&)/.test(cleaned)) {
          return;
        }
        if (cleaned.includes("&")) {
          violations.push(`${rel}:${idx + 1} ${trimmed.slice(0, 120)}`);
        }
      });
    }

    expect(violations).toEqual([]);
  });

  it("contains zero middle dots in user-facing source strings", () => {
    const violations: string[] = [];

    for (const file of files) {
      const rel = path.relative(process.cwd(), file);
      const lines = fs.readFileSync(file, "utf-8").split("\n");
      lines.forEach((line, idx) => {
        const trimmed = line.trim();
        if (
          trimmed.startsWith("//") ||
          trimmed.startsWith("*") ||
          trimmed.startsWith("/*") ||
          trimmed.startsWith("{/*")
        ) {
          return;
        }
        if (!line.includes("\u00b7")) return;
        violations.push(`${rel}:${idx + 1} ${trimmed.slice(0, 120)}`);
      });
    }

    expect(violations).toEqual([]);
  });

  it("normalizes semicolon-separated card definitions to commas while preserving line breaks", () => {
    expect(normalizeCardDefinition("prohibition; ban")).toBe("prohibition, ban");
    expect(normalizeCardDefinition("to forbid ; to prohibit；to ban")).toBe(
      "to forbid, to prohibit, to ban"
    );
    expect(normalizeCardDefinition("already, clean")).toBe("already, clean");
    expect(
      normalizeCardDefinition("to grow old; to age\n(literally, to take years and make them yours)")
    ).toBe("to grow old, to age\n(literally, to take years and make them yours)");
  });
});
