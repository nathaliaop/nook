import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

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

describe("Typography style guard: avoid em dashes and user-facing ampersands", () => {
  const files = collectSourceFiles(SRC_ROOT);

  it("contains zero em dashes in user-facing source strings", () => {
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
        if (!line.includes("—")) return;
        // Allow regex character classes that parse incoming user-pasted text
        if (allowedRegexFiles.has(rel) && /\/.*—.*\//.test(line)) return;
        violations.push(`${rel}:${idx + 1} ${trimmed.slice(0, 120)}`);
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
});
