import type { GradedReadingItem, ReadingSourceKind } from "@/data/graded-reading-types";
import type { UiLocale } from "@/types/nook";

export function isValidReadingSourceKind(v: unknown): v is ReadingSourceKind {
  return v === "original" || v === "adapted" || v === "ai" || v === "user";
}

/**
 * Resolve the honest source provenance badge for any Desk -> Read item:
 * - "original": untouched human-written text (Vikidia, Aozora Bunko, Wikisource, or pasted text)
 * - "adapted": public-domain classics rewritten by AI at N4/N3 or A2/B1 ("AI-rewritten")
 * - "ai": AI-authored built-in graded stories and custom "Write for my level" stories ("AI-authored")
 */
export function getReadingSourceKind(
  item: Pick<GradedReadingItem, "id" | "origin" | "sourceKind">
): ReadingSourceKind {
  if (isValidReadingSourceKind(item.sourceKind)) {
    return item.sourceKind === "user" ? "original" : item.sourceKind;
  }
  if (item.origin === "classic") {
    return "adapted";
  }
  if (item.origin === "custom") {
    return item.id.startsWith("custom-ai-") ? "ai" : "original";
  }
  return "ai";
}

export function getReadingSourceLabel(
  kind: ReadingSourceKind,
  locale: UiLocale
): string {
  const normalized: Exclude<ReadingSourceKind, "user"> =
    kind === "user" ? "original" : kind;
  if (locale === "pt") {
    switch (normalized) {
      case "original":
        return "Original";
      case "adapted":
        return "Reescrito por IA";
      case "ai":
        return "Escrito por IA";
    }
  }
  switch (normalized) {
    case "original":
      return "Original";
    case "adapted":
      return "AI-rewritten";
    case "ai":
      return "AI-authored";
  }
}

export function getReadingSourceBadgeClass(kind: ReadingSourceKind): string {
  const normalized: Exclude<ReadingSourceKind, "user"> =
    kind === "user" ? "original" : kind;
  switch (normalized) {
    case "original":
      return "border-[var(--nook-accent-border)] bg-[var(--nook-accent-soft)] text-[var(--nook-accent)]";
    case "adapted":
      return "border-[var(--nook-border-strong)] bg-[var(--nook-bg)] text-[var(--nook-ink)]";
    case "ai":
      return "border-[var(--nook-border)] bg-[var(--nook-bg)] text-[var(--nook-ink-muted)]";
  }
}
