/**
 * Normalize card definitions / glosses so meanings are always separated by commas
 * rather than semicolons (e.g. "prohibition; ban" -> "prohibition, ban").
 */
export function normalizeCardDefinition(text: string): string {
  if (!text) return text;
  // Replace ASCII and fullwidth semicolons separating glosses with ", " without leaving dangling commas
  if (!/[;；]/.test(text)) return text.trim();
  return text
    .split(/[;；]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}
