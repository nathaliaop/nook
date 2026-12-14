/**
 * Picks the first prompt index, starting at `startIdx` and moving forward,
 * whose prompt text has not already been completed. Indices grow unbounded
 * (the caller takes them modulo the prompt count), so the returned index is
 * always >= startIdx. When every prompt is completed it returns `startIdx`
 * unchanged so the composer still has something to show.
 */
export function pickUncompletedPromptIdx(
  startIdx: number,
  promptTexts: readonly string[],
  completedPrompts: ReadonlySet<string>
): number {
  const count = promptTexts.length;
  if (count === 0) return startIdx;
  const base = Number.isFinite(startIdx) && startIdx >= 0 ? Math.floor(startIdx) : 0;
  for (let offset = 0; offset < count; offset += 1) {
    const idx = base + offset;
    const text = promptTexts[idx % count]?.trim() ?? "";
    if (!completedPrompts.has(text)) return idx;
  }
  return base;
}

/** Builds the set of trimmed prompt texts already used by saved compositions. */
export function completedPromptSet(
  compositions: readonly { prompt: string; language: string }[],
  language: string
): Set<string> {
  const out = new Set<string>();
  for (const c of compositions) {
    if (c.language !== language) continue;
    const text = c.prompt.trim();
    if (text) out.add(text);
  }
  return out;
}
