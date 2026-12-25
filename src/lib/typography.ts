/**
 * Normalize card definitions / glosses so meanings are always separated by commas
 * rather than semicolons (e.g. "prohibition; ban" -> "prohibition, ban").
 */
export function normalizeCardDefinition(text: string): string {
  if (!text) return text;
  const normalizedLines = text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => {
      if (!/[;；]/.test(line)) return line.trim();
      return line
        .split(/[;；]+/)
        .map((part) => part.trim())
        .filter(Boolean)
        .join(", ");
    });
  // Trim leading/trailing empty lines while preserving intentional internal line breaks
  while (normalizedLines.length > 0 && normalizedLines[0] === "") {
    normalizedLines.shift();
  }
  while (normalizedLines.length > 0 && normalizedLines[normalizedLines.length - 1] === "") {
    normalizedLines.pop();
  }
  return normalizedLines.join("\n");
}

/**
 * Strips stray single asterisks emitted mid-word by LLM tokenizers (e.g.
 * "relaç*ão", "diferenç*a") while preserving bold ("**word**"), ungrammatical
 * markers ("*si j'aurais"), standard markdown italics ("*word*"), and balanced
 * intraword emphasis ("re*la*ção", "parl*ons*", "*re*faire", "**parl*ons***").
 */
export function stripStrayIntrawordAsterisks(text: string): string {
  if (!text || !text.includes("*")) return text;
  return text.replace(
    /(?:(?<!\*)\*(?!\*)|(?<!\*)\*{3}(?!\*))?\p{Script=Latin}+(?:(?<!\*)\*(?!\*)\p{Script=Latin}+)+(?:(?<!\*)\*(?!\*)|(?<!\*)\*{3}(?!\*))?/gu,
    (token) => {
      if (token.startsWith("*") || token.endsWith("*")) return token;
      const singleStarCount = (token.match(/\*/g) ?? []).length;
      return singleStarCount === 1 ? token.replace("*", "") : token;
    }
  );
}

